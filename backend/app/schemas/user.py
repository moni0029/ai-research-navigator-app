from pydantic import BaseModel, EmailStr, Field, ConfigDict
from typing import Optional


# =====================================
# USER REGISTRATION SCHEMA
# =====================================

class UserRegister(BaseModel):

    full_name: str = Field(
        min_length=2,
        max_length=150
    )

    email: EmailStr

    password: str = Field(
        min_length=8,
        max_length=128
    )

    university: Optional[str] = None

    research_interests: Optional[str] = None


# =====================================
# USER LOGIN SCHEMA
# =====================================

class UserLogin(BaseModel):

    email: EmailStr

    password: str = Field(
        min_length=1,
        max_length=128
    )


# =====================================
# USER RESPONSE SCHEMA
# =====================================

class UserResponse(BaseModel):

    id: int

    full_name: str

    email: EmailStr

    university: Optional[str] = None

    research_interests: Optional[str] = None

    is_active: bool

    model_config = ConfigDict(from_attributes=True)


# =====================================
# TOKEN RESPONSE SCHEMA
# =====================================

class TokenResponse(BaseModel):

    access_token: str

    token_type: str = "bearer"

    user: UserResponse