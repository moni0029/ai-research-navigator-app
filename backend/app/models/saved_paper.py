from datetime import datetime, timezone

from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    DateTime,
    ForeignKey,
    UniqueConstraint,
)

from app.database import Base


class SavedPaper(Base):
    __tablename__ = "saved_papers"

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "pdf_url",
            name="uq_user_saved_paper_url",
        ),
    )

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    title = Column(String(1000), nullable=False)
    authors = Column(Text, nullable=True)
    published = Column(String(50), nullable=True)
    summary = Column(Text, nullable=True)
    pdf_url = Column(String(2000), nullable=True)

    # NEW: Collection relationship
    collection_id = Column(
        Integer,
        ForeignKey(
            "paper_collections.id",
            ondelete="SET NULL",
        ),
        nullable=True,
        index=True,
    )

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )


class PaperCollection(Base):
    __tablename__ = "paper_collections"

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "name",
            name="uq_user_collection_name",
        ),
    )

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    name = Column(String(150), nullable=False)

    description = Column(Text, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )