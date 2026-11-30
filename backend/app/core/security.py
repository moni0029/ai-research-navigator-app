import os
from pathlib import Path
from datetime import datetime, timedelta, timezone

import jwt

from pwdlib import PasswordHash
from dotenv import load_dotenv


# =====================================
# LOAD ENVIRONMENT VARIABLES
# =====================================

BACKEND_DIR = Path(__file__).resolve().parents[2]

load_dotenv(BACKEND_DIR / ".env")


# =====================================
# JWT CONFIGURATION
# =====================================

SECRET_KEY = os.getenv("AUTH_SECRET_KEY")

ALGORITHM = "HS256"

ACCESS_TOKEN_EXPIRE_MINUTES = int(
    os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "30")
)

PASSWORD_RESET_EXPIRE_MINUTES = int(
    os.getenv("PASSWORD_RESET_EXPIRE_MINUTES", "15")
)


def get_secret_key():
    if not SECRET_KEY:
        raise RuntimeError(
            "AUTH_SECRET_KEY is missing from backend/.env"
        )

    return SECRET_KEY


# =====================================
# PASSWORD HASHING
# =====================================

password_hash = PasswordHash.recommended()


def hash_password(password: str) -> str:
    return password_hash.hash(password)


# =====================================
# PASSWORD VERIFICATION
# =====================================

def verify_password(
    plain_password: str,
    hashed_password: str
) -> bool:
    return password_hash.verify(
        plain_password,
        hashed_password
    )


# =====================================
# JWT ACCESS TOKEN GENERATION
# =====================================

def create_access_token(
    data: dict,
    expires_delta: timedelta | None = None
):
    to_encode = data.copy()

    expire = datetime.now(timezone.utc) + (
        expires_delta
        or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    )

    to_encode.update({
        "exp": expire,
        "iat": datetime.now(timezone.utc),
        "type": "access",
    })

    return jwt.encode(
        to_encode,
        get_secret_key(),
        algorithm=ALGORITHM
    )


# =====================================
# JWT TOKEN VERIFICATION
# =====================================

def decode_access_token(token: str):
    try:
        payload = jwt.decode(
            token,
            get_secret_key(),
            algorithms=[ALGORITHM]
        )

        # Reject password-reset tokens as access tokens.
        if payload.get("type") != "access":
            return None

        return payload

    except jwt.InvalidTokenError:
        return None


# =====================================
# PASSWORD RESET TOKEN GENERATION
# =====================================

def create_password_reset_token(user_id: int):
    now = datetime.now(timezone.utc)

    payload = {
        "sub": str(user_id),
        "type": "password_reset",
        "iat": now,
        "exp": now + timedelta(
            minutes=PASSWORD_RESET_EXPIRE_MINUTES
        ),
    }

    return jwt.encode(
        payload,
        get_secret_key(),
        algorithm=ALGORITHM
    )


# =====================================
# PASSWORD RESET TOKEN VERIFICATION
# =====================================

def decode_password_reset_token(token: str):
    try:
        payload = jwt.decode(
            token,
            get_secret_key(),
            algorithms=[ALGORITHM]
        )

        if payload.get("type") != "password_reset":
            return None

        if not payload.get("sub"):
            return None

        return payload

    except jwt.InvalidTokenError:
        return None
