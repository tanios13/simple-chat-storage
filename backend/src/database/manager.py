import os
import sqlite3
import uuid
from typing import Any, Dict, Optional


class DatabaseManager:
    """Simple SQLite database manager for user authentication"""

    def __init__(self, db_path: str = "./data/auth.db"):
        """
        Initializes the DatabaseManager.

        Args:
            db_path (str): The path to the SQLite database file.
        """
        self.db_path = db_path
        self._ensure_directory()
        self._initialize_database()

    def create_user(self, user_data: Dict[str, Any]) -> bool:
        """
        Create a new user in the database.

        Args:
            user_data (Dict[str, Any]): A dictionary containing user information.

        Returns:
            bool: True if the user was created successfully, False otherwise.
        """
        try:
            with sqlite3.connect(self.db_path) as conn:
                conn.execute(
                    """
                    INSERT INTO users (user_id, email, hashed_password, provider, first_name, last_name)
                    VALUES (?, ?, ?, ?, ?, ?)
                """,
                    (
                        user_data["user_id"],
                        user_data["email"],
                        user_data["hashed_password"],
                        user_data.get("provider", "local"),
                        user_data.get("first_name", None),
                        user_data.get("last_name", None),
                    ),
                )
                conn.commit()
                return True
        except sqlite3.IntegrityError:
            return False

    def get_user_by_email(self, email: str) -> Optional[Dict[str, Any]]:
        """
        Get user by email.

        Args:
            email (str): The email address of the user.

        Returns:
            Optional[Dict[str, Any]]: A dictionary representing the user if found, otherwise None.
        """
        with sqlite3.connect(self.db_path) as conn:
            conn.row_factory = sqlite3.Row
            cursor = conn.execute(
                "SELECT * FROM users WHERE email = ? AND is_active = 1",
                (email.lower(),),
            )
            row = cursor.fetchone()
            return dict(row) if row else None

    def update_last_login(self, user_id: str):
        """
        Update user's last login timestamp.

        Args:
            user_id (str): The ID of the user.
        """
        with sqlite3.connect(self.db_path) as conn:
            conn.execute(
                "UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE user_id = ?",
                (user_id,),
            )
            conn.commit()

    def log_login_attempt(
        self,
        email: str,
        success: bool,
        ip_address: str = None,
        failure_reason: str = None,
    ):
        """
        Log login attempt.

        Args:
            email (str): The email address of the user.
            success (bool): Whether the login attempt was successful.
            ip_address (str, optional): The IP address of the user. Defaults to None.
            failure_reason (str, optional): The reason for the login failure. Defaults to None.
        """
        with sqlite3.connect(self.db_path) as conn:
            conn.execute(
                """
                INSERT INTO login_attempts (attempt_id, email, ip_address, success, failure_reason)
                VALUES (?, ?, ?, ?, ?)
            """,
                (str(uuid.uuid4()), email.lower(), ip_address, success, failure_reason),
            )
            conn.commit()

    def get_failed_login_attempts(self, email: str, minutes: int = 15) -> int:
        """
        Get count of failed login attempts in the last X minutes.

        Args:
            email (str): The email address of the user.
            minutes (int, optional): The time window in minutes. Defaults to 15.

        Returns:
            int: The number of failed login attempts.
        """
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.execute(
                f"""
                SELECT COUNT(*) FROM login_attempts
                WHERE email = ? AND success = 0
                AND attempted_at > datetime('now', '-{minutes} minutes')
            """,
                (email.lower(),),
            )
            return cursor.fetchone()[0]

    # --------------------------------------------------HELPER METHODS------------------------------------------------------

    def _ensure_directory(self):
        """Ensure the database directory exists, creating it if necessary."""
        directory = os.path.dirname(self.db_path)
        if directory and not os.path.exists(directory):
            os.makedirs(directory)

    def _initialize_database(self):
        """Create database tables if they don't exist."""
        with sqlite3.connect(self.db_path) as conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS users (
                    user_id TEXT PRIMARY KEY,
                    email TEXT UNIQUE NOT NULL,
                    hashed_password TEXT NOT NULL,
                    provider TEXT DEFAULT 'local',
                    is_active BOOLEAN DEFAULT 1,
                    is_admin BOOLEAN DEFAULT 0,
                    first_name TEXT,
                    last_name TEXT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    last_login TIMESTAMP
                )
            """
            )

            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS login_attempts (
                    attempt_id TEXT PRIMARY KEY,
                    email TEXT NOT NULL,
                    ip_address TEXT,
                    success BOOLEAN NOT NULL,
                    attempted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    failure_reason TEXT
                )
            """
            )

            conn.commit()

    # ----------------------------------------------USER MANAGEMENT METHODS--------------------------------------
    def get_all_users(self):
        """Get all users"""
        with sqlite3.connect(self.db_path) as conn:
            conn.row_factory = sqlite3.Row
            cursor = conn.execute(
                "SELECT user_id, email, is_active, is_admin, created_at, last_login FROM users ORDER BY created_at DESC"
            )
            return [dict(row) for row in cursor.fetchall()]

    def get_user_by_id(self, user_id: str):
        """Get user by ID"""
        with sqlite3.connect(self.db_path) as conn:
            conn.row_factory = sqlite3.Row
            cursor = conn.execute("SELECT * FROM users WHERE user_id = ?", (user_id,))
            row = cursor.fetchone()
            return dict(row) if row else None

    def update_password(self, user_id: str, hashed_password: str):
        """Update user password"""
        with sqlite3.connect(self.db_path) as conn:
            conn.execute(
                "UPDATE users SET hashed_password = ? WHERE user_id = ?",
                (hashed_password, user_id),
            )
            conn.commit()

    def delete_user(self, user_id: str):
        """Delete user"""
        with sqlite3.connect(self.db_path) as conn:
            conn.execute("DELETE FROM users WHERE user_id = ?", (user_id,))
            conn.commit()
