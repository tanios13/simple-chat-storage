#!/usr/bin/env python3
"""
Quick setup script to create your first admin user
"""

import getpass
import uuid

from passlib.context import CryptContext

from src.database.manager import DatabaseManager


def create_first_admin():
    """Create your first admin user"""
    print("=== Create First Admin User ===")

    email = input("Admin email: ").strip()
    password = getpass.getpass("Admin password: ")
    confirm = getpass.getpass("Confirm password: ")

    if password != confirm:
        print("Passwords don't match!")
        return

    db = DatabaseManager("./data/auth.db")
    pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

    # Check if user exists
    if db.get_user_by_email(email):
        print("User already exists!")
        return

    # Create admin user
    user_data = {
        "user_id": str(uuid.uuid4()),
        "email": email.lower(),
        "hashed_password": pwd_context.hash(password),
        "provider": "local",
        "first_name": None,
        "last_name": None,
    }

    # Create user
    if db.create_user(user_data):
        # Make admin
        import sqlite3

        with sqlite3.connect("./data/auth.db") as conn:
            conn.execute(
                "UPDATE users SET is_admin = 1 WHERE user_id = ?",
                (user_data["user_id"],),
            )
            conn.commit()

        print(f"✅ Admin user created: {email}")
        print("You can now:")
        print("1. Start the server: python main.py")
        print("2. Use admin CLI: python admin_cli.py list")
        print("3. Access admin API at /admin/users")
    else:
        print("❌ Failed to create user")


if __name__ == "__main__":
    create_first_admin()
