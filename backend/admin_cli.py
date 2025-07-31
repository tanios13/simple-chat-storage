#!/usr/bin/env python3
"""
Simple Admin CLI Tool
Usage: python admin_cli.py [command] [args]
"""

import getpass
import os
import sys

from passlib.context import CryptContext

from src.database.manager import DatabaseManager

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
db = DatabaseManager(os.getenv("USERS_DB_FILE", "./data/auth.db"))


def list_users():
    """List all users"""
    users = db.get_all_users()
    if not users:
        print("No users found.")
        return

    print("\n=== USERS ===")
    for user in users:
        status = "ACTIVE" if user["is_active"] else "INACTIVE"
        admin = "ADMIN" if user.get("is_admin", False) else "USER"
        print(
            f"ID: {user['user_id'][:8]}... | Email: {user['email']} | {status} | {admin}"
        )


def reset_password():
    """Reset user password"""
    email = input("Enter user email: ").strip()
    user = db.get_user_by_email(email)

    if not user:
        print("User not found!")
        return

    new_password = getpass.getpass("Enter new password: ")
    confirm_password = getpass.getpass("Confirm password: ")

    if new_password != confirm_password:
        print("Passwords don't match!")
        return

    hashed_password = pwd_context.hash(new_password)
    db.update_password(user["user_id"], hashed_password)
    print(f"Password reset for {email}")


def delete_user():
    """Delete a user"""
    email = input("Enter user email to DELETE: ").strip()
    user = db.get_user_by_email(email)

    if not user:
        print("User not found!")
        return

    confirm = input(f"Are you sure you want to DELETE {email}? (type 'DELETE'): ")
    if confirm != "DELETE":
        print("Cancelled.")
        return

    db.delete_user(user["user_id"])
    print(f"User {email} deleted!")


def make_admin():
    """Make a user admin"""
    email = input("Enter user email to make admin: ").strip()
    user = db.get_user_by_email(email)

    if not user:
        print("User not found!")
        return

    # Update user to be admin (simple SQL update)
    import sqlite3

    with sqlite3.connect("./data/auth.db") as conn:
        conn.execute(
            "UPDATE users SET is_admin = 1 WHERE user_id = ?", (user["user_id"],)
        )
        conn.commit()

    print(f"{email} is now an admin!")


def main():
    if len(sys.argv) < 2:
        print("Simple Admin Tool")
        print("Commands:")
        print("  list     - List all users")
        print("  reset    - Reset user password")
        print("  delete   - Delete user")
        print("  admin    - Make user admin")
        return

    command = sys.argv[1].lower()

    if command == "list":
        list_users()
    elif command == "reset":
        reset_password()
    elif command == "delete":
        delete_user()
    elif command == "admin":
        make_admin()
    else:
        print(f"Unknown command: {command}")


if __name__ == "__main__":
    main()
