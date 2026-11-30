from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class SavedPaperCreate(BaseModel):
    title: str
    authors: list[str] = Field(default_factory=list)
    published: str | None = None
    summary: str | None = None
    pdf_url: str | None = None


class SavedPaperResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    title: str
    authors: list[str] = Field(default_factory=list)
    published: str | None = None
    summary: str | None = None
    pdf_url: str | None = None
    collection_id: int | None = None
    created_at: datetime


# =========================================
# COLLECTION SCHEMAS
# =========================================

class CollectionCreate(BaseModel):
    name: str = Field(min_length=1, max_length=150)
    description: str | None = None


class CollectionUpdate(BaseModel):
    name: str | None = Field(
        default=None,
        min_length=1,
        max_length=150,
    )
    description: str | None = None


class CollectionResponse(BaseModel):
    id: int
    user_id: int
    name: str
    description: str | None = None
    created_at: datetime
    paper_count: int = 0


class CollectionPaperResponse(BaseModel):
    id: int
    name: str
    description: str | None = None
    papers: list[SavedPaperResponse] = Field(
        default_factory=list
    )


class AssignCollectionRequest(BaseModel):
    collection_id: int | None = None