from sqlalchemy import inspect, text

from app.database import engine, Base

# Import models so SQLAlchemy knows about them
from app.models.user import User
from app.models.saved_paper import SavedPaper, PaperCollection


def migrate():

    print("Starting collections migration...")

    # Create the new collections table if missing
    Base.metadata.create_all(bind=engine)

    inspector = inspect(engine)

    columns = [
        column["name"]
        for column in inspector.get_columns("saved_papers")
    ]

    # Add collection_id only if it doesn't exist
    if "collection_id" not in columns:

        with engine.begin() as connection:

            connection.execute(
                text(
                    """
                    ALTER TABLE saved_papers
                    ADD COLUMN collection_id INTEGER
                    REFERENCES paper_collections(id)
                    ON DELETE SET NULL
                    """
                )
            )

            connection.execute(
                text(
                    """
                    CREATE INDEX IF NOT EXISTS
                    ix_saved_papers_collection_id
                    ON saved_papers(collection_id)
                    """
                )
            )

        print("Added collection_id column.")

    else:
        print("collection_id already exists.")

    print("Collections migration completed successfully.")


if __name__ == "__main__":
    migrate()