from datetime import datetime, timezone

from sqlalchemy import (
    Column,
    Integer,
    String,
    DateTime,
    Text,
    Boolean,
)

from app.database import Base


class User(Base):

    __tablename__ = "users"

    # =====================================
    # USER ID
    # =====================================

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    # =====================================
    # PERSONAL INFORMATION
    # =====================================

    full_name = Column(
        String(150),
        nullable=False
    )

    email = Column(
        String(255),
        unique=True,
        index=True,
        nullable=False
    )

    # =====================================
    # AUTHENTICATION
    # =====================================

    hashed_password = Column(
        String(255),
        nullable=False
    )
        # =====================================
    # PASSWORD RESET INFORMATION
    # =====================================

    reset_token_hash = Column(
        String(255),
        nullable=True
    )

    reset_token_expires_at = Column(
        DateTime(timezone=True),
        nullable=True
    )
        # =====================================
    # PASSWORD RESET INFORMATION
    # =====================================

    reset_token_hash = Column(
        String(255),
        nullable=True
    )

    reset_token_expires_at = Column(
        DateTime(timezone=True),
        nullable=True
    )

    # =====================================
    # RESEARCH INFORMATION
    # =====================================

    university = Column(
        String(200),
        nullable=True
    )

    research_interests = Column(
        Text,
        nullable=True
    )

    # =====================================
    # ACCOUNT STATUS
    # =====================================

    is_active = Column(
        Boolean,
        default=True,
        nullable=False
    )

    # =====================================
    # ACCOUNT CREATION DATE
    # =====================================

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )