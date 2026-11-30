
import sqlite3
from pathlib import Path
from datetime import datetime, timezone

from sqlalchemy import text

from app.database import engine, Base
from app.models.user import User


# =========================================
# DATABASE PATHS
# =========================================

BASE_DIR = Path(__file__).resolve().parent

SQLITE_DATABASE = (
    BASE_DIR / "data" / "research_navigator.db"
)


# =========================================
# DATETIME CONVERSION
# =========================================

def convert_datetime(value):

    if not value:
        return None

    if isinstance(value, datetime):
        result = value
    else:
        result = datetime.fromisoformat(
            str(value).replace("Z", "+00:00")
        )

    if result.tzinfo is None:
        result = result.replace(tzinfo=timezone.utc)

    return result


# =========================================
# BOOLEAN CONVERSION
# =========================================

def convert_boolean(value):

    if value is None:
        return True

    if isinstance(value, str):
        return value.strip().lower() in (
            "1", "true", "yes", "on"
        )

    return bool(value)


# =========================================
# MIGRATION
# =========================================

def migrate_users():

    if not SQLITE_DATABASE.exists():
        print("SQLite database not found.")
        return

    print("Connecting to SQLite database...")

    sqlite_connection = sqlite3.connect(
        SQLITE_DATABASE
    )

    sqlite_connection.row_factory = sqlite3.Row

    try:

        rows = sqlite_connection.execute(
            "SELECT * FROM users ORDER BY id"
        ).fetchall()

        print(f"Found {len(rows)} users in SQLite.")

        # Create tables in PostgreSQL if necessary.
        Base.metadata.create_all(bind=engine)

        migrated = 0
        skipped = 0

        with engine.begin() as connection:

            for row in rows:

                user_data = dict(row)

                # Check whether the user already exists.
                existing = connection.execute(
                    text("""
                        SELECT id
                        FROM users
                        WHERE id = :id OR email = :email
                    """),
                    {
                        "id": user_data["id"],
                        "email": user_data["email"],
                    }
                ).first()

                if existing:

                    print(
                        f"Skipping existing account: "
                        f"{user_data['email']}"
                    )

                    skipped += 1
                    continue

                # Convert SQLite integer to Python Boolean.
                is_active = convert_boolean(
                    user_data.get("is_active", 1)
                )

                # Convert dates.
                created_at = convert_datetime(
                    user_data.get("created_at")
                )

                reset_token_expires_at = convert_datetime(
                    user_data.get("reset_token_expires_at")
                )

                # Insert user into PostgreSQL.
                connection.execute(
                    text("""
                        INSERT INTO users (
                            id,
                            full_name,
                            email,
                            hashed_password,
                            reset_token_hash,
                            reset_token_expires_at,
                            university,
                            research_interests,
                            is_active,
                            created_at
                        )
                        VALUES (
                            :id,
                            :full_name,
                            :email,
                            :hashed_password,
                            :reset_token_hash,
                            :reset_token_expires_at,
                            :university,
                            :research_interests,
                            :is_active,
                            :created_at
                        )
                    """),
                    {
                        "id": user_data["id"],
                        "full_name": user_data["full_name"],
                        "email": user_data["email"],
                        "hashed_password": user_data["hashed_password"],

                        "reset_token_hash": user_data.get(
                            "reset_token_hash"
                        ),

                        "reset_token_expires_at": reset_token_expires_at,

                        "university": user_data.get("university"),

                        "research_interests": user_data.get(
                            "research_interests"
                        ),

                        "is_active": is_active,

                        "created_at": created_at,
                    }
                )

                migrated += 1

                print(
                    f"Migrated account: {user_data['email']}"
                )

            # Synchronize PostgreSQL auto-increment ID.
            connection.execute(
                text("""
                    SELECT setval(
                        pg_get_serial_sequence('users', 'id'),
                        COALESCE(
                            (SELECT MAX(id) FROM users),
                            1
                        ),
                        EXISTS (SELECT 1 FROM users)
                    )
                """)
            )

        print("\n================================")
        print("MIGRATION COMPLETED")
        print("================================")
        print(f"Successfully migrated: {migrated}")
        print(f"Skipped existing users: {skipped}")

    finally:
        sqlite_connection.close()


# =========================================
# RUN MIGRATION
# =========================================

if __name__ == "__main__":
    migrate_users()