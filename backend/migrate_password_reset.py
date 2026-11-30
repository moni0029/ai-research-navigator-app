from sqlalchemy import inspect, text

from app.database import engine


def migrate_database():
    inspector = inspect(engine)

    if "users" not in inspector.get_table_names():
        raise RuntimeError("Users table not found.")

    existing_columns = {
        column["name"]
        for column in inspector.get_columns("users")
    }

    migrations = {
        "reset_token_hash": (
            "ALTER TABLE users "
            "ADD COLUMN reset_token_hash VARCHAR(255)"
        ),
        "reset_token_expires_at": (
            "ALTER TABLE users "
            "ADD COLUMN reset_token_expires_at DATETIME"
        ),
    }

    with engine.begin() as connection:
        for column_name, sql in migrations.items():
            if column_name not in existing_columns:
                connection.execute(text(sql))
                print(f"Added column: {column_name}")
            else:
                print(f"Already exists: {column_name}")

    print("\nDatabase migration completed successfully!")


if __name__ == "__main__":
    migrate_database()