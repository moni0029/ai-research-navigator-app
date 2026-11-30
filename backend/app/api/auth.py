import os
import hashlib
import hmac

from datetime import datetime, timedelta, timezone

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status,
)

from fastapi.security import (
    HTTPBearer,
    HTTPAuthorizationCredentials,
)

from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from pydantic import BaseModel

from app.database import get_db
from app.models.user import User

from app.schemas.user import (
    UserRegister,
    UserLogin,
    UserResponse,
    TokenResponse,
)

from app.core.security import (
    hash_password,
    verify_password,
    create_access_token,
    decode_access_token,
    create_password_reset_token,
    decode_password_reset_token,
    PASSWORD_RESET_EXPIRE_MINUTES,
)

from app.services.email_service import send_password_reset_email


# =========================================
# AUTHENTICATION ROUTER
# =========================================

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"],
)


# =========================================
# BEARER TOKEN SECURITY
# =========================================

bearer_scheme = HTTPBearer(auto_error=False)


# =========================================
# PASSWORD RESET REQUEST MODELS
# =========================================

class ForgotPasswordRequest(BaseModel):
    email: str


class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str


# =========================================
# USER REGISTRATION
# =========================================

@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
)
def register_user(
    user_data: UserRegister,
    db: Session = Depends(get_db),
):

    email = str(user_data.email).strip().lower()

    existing_user = (
        db.query(User)
        .filter(User.email == email)
        .first()
    )

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    hashed_password = hash_password(
        user_data.password
    )

    new_user = User(
        full_name=user_data.full_name.strip(),
        email=email,
        hashed_password=hashed_password,
        university=user_data.university,
        research_interests=user_data.research_interests,
    )

    try:
        db.add(new_user)
        db.commit()
        db.refresh(new_user)

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    except Exception:
        db.rollback()
        raise

    return new_user


# =========================================
# USER LOGIN
# =========================================

@router.post(
    "/login",
    response_model=TokenResponse,
)
def login_user(
    user_data: UserLogin,
    db: Session = Depends(get_db),
):

    email = str(user_data.email).strip().lower()

    user = (
        db.query(User)
        .filter(User.email == email)
        .first()
    )

    if (
        not user
        or not verify_password(
            user_data.password,
            user.hashed_password,
        )
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account has been deactivated.",
        )

    access_token = create_access_token(
        data={
            "sub": str(user.id)
        }
    )

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user,
    }


# =========================================
# GET CURRENT LOGGED-IN USER
# =========================================

def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(
        bearer_scheme
    ),
    db: Session = Depends(get_db),
):

    if credentials is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    payload = decode_access_token(
        credentials.credentials
    )

    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired authentication token.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user_id = payload.get("sub")

    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication token.",
        )

    try:
        user_id = int(user_id)

    except (TypeError, ValueError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication token.",
        )

    user = (
        db.query(User)
        .filter(User.id == user_id)
        .first()
    )

    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User account not found or inactive.",
        )

    return user


# =========================================
# GET USER PROFILE
# =========================================

@router.get(
    "/me",
    response_model=UserResponse,
)
def get_my_profile(
    current_user: User = Depends(get_current_user),
):

    return current_user


# =========================================
# FORGOT PASSWORD
# =========================================

@router.post("/forgot-password")
def forgot_password(
    request: ForgotPasswordRequest,
    db: Session = Depends(get_db),
):

    email = request.email.strip().lower()

    if not email or "@" not in email:
        raise HTTPException(
            status_code=400,
            detail="Please enter a valid email address.",
        )

    user = (
        db.query(User)
        .filter(User.email == email)
        .first()
    )

    generic_message = (
        "If an account exists for this email, "
        "a password-reset link will be sent."
    )

    # Do not reveal whether an account exists.
    if not user or not user.is_active:
        return {
            "message": generic_message
        }

    # Generate reset token.
    reset_token = create_password_reset_token(
        user.id
    )

    # Store only the SHA-256 hash.
    token_hash = hashlib.sha256(
        reset_token.encode("utf-8")
    ).hexdigest()

    user.reset_token_hash = token_hash

    user.reset_token_expires_at = (
        datetime.now(timezone.utc)
        + timedelta(
            minutes=PASSWORD_RESET_EXPIRE_MINUTES
        )
    )

    db.commit()

    frontend_url = os.getenv(
        "FRONTEND_URL",
        "http://localhost:5173"
    ).rstrip("/")

    reset_link = (
        f"{frontend_url}/reset-password"
        f"?token={reset_token}"
    )

    try:
        send_password_reset_email(
            user.email,
            reset_link
        )

    except Exception as exc:

        # Invalidate the token if email delivery fails.
        user.reset_token_hash = None
        user.reset_token_expires_at = None

        db.commit()

        print(
            "Password reset email error:",
            type(exc).__name__
        )

        raise HTTPException(
            status_code=503,
            detail=(
                "Unable to send the reset email right now. "
                "Please try again."
            ),
        ) from exc

    return {
        "message": generic_message
    }


# =========================================
# RESET PASSWORD
# =========================================

@router.post("/reset-password")
def reset_password(
    request: ResetPasswordRequest,
    db: Session = Depends(get_db),
):

    if len(request.new_password) < 8:
        raise HTTPException(
            status_code=400,
            detail="Password must contain at least 8 characters.",
        )

    # Verify reset JWT.
    payload = decode_password_reset_token(
        request.token
    )

    if not payload:
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired password-reset link.",
        )

    user_id = payload.get("sub")

    try:
        user_id = int(user_id)

    except (TypeError, ValueError):
        raise HTTPException(
            status_code=400,
            detail="Invalid password-reset link.",
        )

    user = (
        db.query(User)
        .filter(User.id == user_id)
        .first()
    )

    if not user or not user.is_active:
        raise HTTPException(
            status_code=400,
            detail="Invalid password-reset link.",
        )

    # Calculate submitted token hash.
    submitted_hash = hashlib.sha256(
        request.token.encode("utf-8")
    ).hexdigest()

    # Verify the latest stored token.
    if (
        not user.reset_token_hash
        or not hmac.compare_digest(
            user.reset_token_hash,
            submitted_hash
        )
    ):
        raise HTTPException(
            status_code=400,
            detail=(
                "This password-reset link is invalid "
                "or has already been used."
            ),
        )

    expiry = user.reset_token_expires_at

    if expiry is None:
        raise HTTPException(
            status_code=400,
            detail="Password-reset link has expired.",
        )

    # Handle SQLite timezone-naive datetime values.
    if expiry.tzinfo is None:
        expiry = expiry.replace(
            tzinfo=timezone.utc
        )

    if expiry <= datetime.now(timezone.utc):

        user.reset_token_hash = None
        user.reset_token_expires_at = None

        db.commit()

        raise HTTPException(
            status_code=400,
            detail="Password-reset link has expired.",
        )

    # Hash and save new password.
    user.hashed_password = hash_password(
        request.new_password
    )

    # Invalidate reset link after successful use.
    user.reset_token_hash = None
    user.reset_token_expires_at = None

    db.commit()

    return {
        "message": (
            "Password reset successfully. "
            "You can now log in."
        )
    }