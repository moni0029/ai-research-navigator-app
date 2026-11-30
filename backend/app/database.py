import os
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker


# =====================================
# LOAD ENVIRONMENT VARIABLES
# =====================================

APP_DIR = Path(__file__).resolve().parent
BACKEND_DIR = APP_DIR.parent

load_dotenv(BACKEND_DIR / ".env")

from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parent.parent / ".env")
# =====================================
# DATABASE CONFIGURATION
# =====================================

DATA_DIR = BACKEND_DIR / "data"
DATA_DIR.mkdir(parents=True, exist_ok=True)

DATABASE_URL = os.getenv("DATABASE_URL")

# Preserve SQLite as a fallback.
if not DATABASE_URL:
    DATABASE_URL = f"sqlite:///{DATA_DIR / 'research_navigator.db'}"


# =====================================
# DATABASE ENGINE
# =====================================

connect_args = {}

if DATABASE_URL.startswith("sqlite"):
    connect_args = {"check_same_thread": False}

engine = create_engine(
    DATABASE_URL,
    connect_args=connect_args,
    pool_pre_ping=True,
)


# =====================================
# DATABASE SESSION
# =====================================

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
)


# =====================================
# BASE MODEL
# =====================================

Base = declarative_base()


# =====================================
# DATABASE DEPENDENCY
# =====================================

def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()