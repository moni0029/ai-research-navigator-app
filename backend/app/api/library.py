import json

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.database import get_db
from app.models.saved_paper import SavedPaper, PaperCollection

from app.schemas.saved_paper import (
    SavedPaperCreate,
    SavedPaperResponse,
    CollectionCreate,
    CollectionUpdate,
    CollectionResponse,
    CollectionPaperResponse,
    AssignCollectionRequest,
)

from app.api.auth import get_current_user

from app.services.gemini_service import (
    summarize_text,
    find_research_gap,
    extract_research_keywords,
    extract_research_methodology,
    analyze_research_contributions,
    generate_future_scope,
    extract_datasets_and_models,
    generate_literature_review,
)


router = APIRouter(
    prefix="/library",
    tags=["Personal Research Library"],
)


# ---------------------------------------------------------
# LITERATURE REVIEW REQUEST
# ---------------------------------------------------------

class LiteratureReviewRequest(BaseModel):
    paper_ids: list[int] = Field(
        min_length=2,
        max_length=20
    )


# ---------------------------------------------------------
# HELPER FUNCTIONS
# ---------------------------------------------------------

def format_paper(paper):

    try:
        authors = (
            json.loads(paper.authors)
            if paper.authors
            else []
        )

    except (json.JSONDecodeError, TypeError):
        authors = []

    return {
        "id": paper.id,
        "user_id": paper.user_id,
        "title": paper.title,
        "authors": authors,
        "published": paper.published,
        "summary": paper.summary,
        "pdf_url": paper.pdf_url,
        "collection_id": paper.collection_id,
        "created_at": paper.created_at,
    }


def format_collection(collection, db):

    paper_count = db.query(SavedPaper).filter(
        SavedPaper.collection_id == collection.id,
        SavedPaper.user_id == collection.user_id,
    ).count()

    return {
        "id": collection.id,
        "user_id": collection.user_id,
        "name": collection.name,
        "description": collection.description,
        "created_at": collection.created_at,
        "paper_count": paper_count,
    }


def get_user_collection(collection_id, user_id, db):

    collection = db.query(PaperCollection).filter(
        PaperCollection.id == collection_id,
        PaperCollection.user_id == user_id,
    ).first()

    if not collection:
        raise HTTPException(
            status_code=404,
            detail="Collection not found.",
        )

    return collection


def get_owned_paper_or_404(paper_id, current_user, db):

    paper = db.query(SavedPaper).filter(
        SavedPaper.id == paper_id,
        SavedPaper.user_id == current_user.id,
    ).first()

    if not paper:
        raise HTTPException(
            status_code=404,
            detail="Paper not found in your library.",
        )

    if not paper.summary or not paper.summary.strip():
        raise HTTPException(
            status_code=400,
            detail="No abstract is available for this paper.",
        )

    authors = paper.authors or "Not specified"

    try:
        parsed_authors = (
            json.loads(authors)
            if isinstance(authors, str)
            else authors
        )

        if isinstance(parsed_authors, list):
            authors = ", ".join(
                str(author) for author in parsed_authors
            )
        else:
            authors = str(parsed_authors)

    except (json.JSONDecodeError, TypeError):
        pass

    paper_text = f"""
Title: {paper.title}

Authors: {authors}

Publication date: {paper.published or "Not specified"}

Abstract:
{paper.summary}
"""

    return paper, paper_text


# =========================================================
# SAVED PAPER ENDPOINTS
# =========================================================

# 1. SAVE PAPER

@router.post(
    "/papers",
    response_model=SavedPaperResponse,
    status_code=201,
)
def save_paper(
    paper_data: SavedPaperCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):

    if paper_data.pdf_url:

        existing = db.query(SavedPaper).filter(
            SavedPaper.user_id == current_user.id,
            SavedPaper.pdf_url == paper_data.pdf_url,
        ).first()

    else:

        existing = db.query(SavedPaper).filter(
            SavedPaper.user_id == current_user.id,
            SavedPaper.title == paper_data.title,
            SavedPaper.pdf_url.is_(None),
        ).first()

    if existing:
        raise HTTPException(
            status_code=409,
            detail="This paper is already saved in your library.",
        )

    new_paper = SavedPaper(
        user_id=current_user.id,
        title=paper_data.title,
        authors=json.dumps(paper_data.authors),
        published=paper_data.published,
        summary=paper_data.summary,
        pdf_url=paper_data.pdf_url,
    )

    db.add(new_paper)
    db.commit()
    db.refresh(new_paper)

    return format_paper(new_paper)


# 2. GET SAVED PAPERS

@router.get(
    "/papers",
    response_model=list[SavedPaperResponse],
)
def get_saved_papers(
    q: str | None = Query(default=None),
    collection_id: int | None = Query(default=None),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):

    query = db.query(SavedPaper).filter(
        SavedPaper.user_id == current_user.id
    )

    if q:

        search_term = f"%{q}%"

        query = query.filter(
            (SavedPaper.title.ilike(search_term))
            | (SavedPaper.authors.ilike(search_term))
            | (SavedPaper.summary.ilike(search_term))
        )

    if collection_id is not None:

        get_user_collection(
            collection_id,
            current_user.id,
            db,
        )

        query = query.filter(
            SavedPaper.collection_id == collection_id
        )

    papers = query.order_by(
        SavedPaper.created_at.desc()
    ).all()

    return [
        format_paper(paper)
        for paper in papers
    ]


# 3. GET ONE SAVED PAPER

@router.get(
    "/papers/{paper_id}",
    response_model=SavedPaperResponse,
)
def get_saved_paper(
    paper_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):

    paper = db.query(SavedPaper).filter(
        SavedPaper.id == paper_id,
        SavedPaper.user_id == current_user.id,
    ).first()

    if not paper:
        raise HTTPException(
            status_code=404,
            detail="Paper not found in your library.",
        )

    return format_paper(paper)


# 4. DELETE SAVED PAPER

@router.delete("/papers/{paper_id}")
def delete_saved_paper(
    paper_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):

    paper = db.query(SavedPaper).filter(
        SavedPaper.id == paper_id,
        SavedPaper.user_id == current_user.id,
    ).first()

    if not paper:
        raise HTTPException(
            status_code=404,
            detail="Paper not found in your library.",
        )

    db.delete(paper)
    db.commit()

    return {
        "message": "Paper deleted successfully."
    }


# =========================================================
# COLLECTION ENDPOINTS
# =========================================================

# 5. CREATE COLLECTION

@router.post(
    "/collections",
    response_model=CollectionResponse,
    status_code=201,
)
def create_collection(
    collection_data: CollectionCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):

    name = collection_data.name.strip()

    if not name:
        raise HTTPException(
            status_code=400,
            detail="Collection name cannot be empty.",
        )

    existing = db.query(PaperCollection).filter(
        PaperCollection.user_id == current_user.id,
        PaperCollection.name.ilike(name),
    ).first()

    if existing:
        raise HTTPException(
            status_code=409,
            detail="A collection with this name already exists.",
        )

    collection = PaperCollection(
        user_id=current_user.id,
        name=name,
        description=collection_data.description,
    )

    db.add(collection)

    try:

        db.commit()
        db.refresh(collection)

    except IntegrityError:

        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="A collection with this name already exists.",
        )

    return format_collection(collection, db)


# 6. GET ALL COLLECTIONS

@router.get(
    "/collections",
    response_model=list[CollectionResponse],
)
def get_collections(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):

    collections = db.query(PaperCollection).filter(
        PaperCollection.user_id == current_user.id
    ).order_by(
        PaperCollection.created_at.desc()
    ).all()

    return [
        format_collection(collection, db)
        for collection in collections
    ]


# 7. GET COLLECTION DETAILS

@router.get(
    "/collections/{collection_id}",
    response_model=CollectionPaperResponse,
)
def get_collection_details(
    collection_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):

    collection = get_user_collection(
        collection_id,
        current_user.id,
        db,
    )

    papers = db.query(SavedPaper).filter(
        SavedPaper.collection_id == collection.id,
        SavedPaper.user_id == current_user.id,
    ).order_by(
        SavedPaper.created_at.desc()
    ).all()

    return {
        "id": collection.id,
        "name": collection.name,
        "description": collection.description,
        "papers": [
            format_paper(paper)
            for paper in papers
        ],
    }


# 8. UPDATE COLLECTION

@router.put(
    "/collections/{collection_id}",
    response_model=CollectionResponse,
)
def update_collection(
    collection_id: int,
    collection_data: CollectionUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):

    collection = get_user_collection(
        collection_id,
        current_user.id,
        db,
    )

    updates = collection_data.model_dump(
        exclude_unset=True
    )

    if "name" in updates:

        new_name = updates["name"]

        if new_name is None or not new_name.strip():
            raise HTTPException(
                status_code=400,
                detail="Collection name cannot be empty.",
            )

        new_name = new_name.strip()

        existing = db.query(PaperCollection).filter(
            PaperCollection.user_id == current_user.id,
            PaperCollection.name.ilike(new_name),
            PaperCollection.id != collection.id,
        ).first()

        if existing:
            raise HTTPException(
                status_code=409,
                detail="A collection with this name already exists.",
            )

        collection.name = new_name

    if "description" in updates:
        collection.description = updates["description"]

    try:

        db.commit()
        db.refresh(collection)

    except IntegrityError:

        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="A collection with this name already exists.",
        )

    return format_collection(collection, db)


# 9. DELETE COLLECTION WITHOUT DELETING PAPERS

@router.delete("/collections/{collection_id}")
def delete_collection(
    collection_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):

    collection = get_user_collection(
        collection_id,
        current_user.id,
        db,
    )

    db.query(SavedPaper).filter(
        SavedPaper.collection_id == collection.id,
        SavedPaper.user_id == current_user.id,
    ).update(
        {SavedPaper.collection_id: None},
        synchronize_session=False,
    )

    db.delete(collection)
    db.commit()

    return {
        "message": (
            "Collection deleted successfully. "
            "Papers were preserved."
        )
    }


# 10. ASSIGN PAPER TO COLLECTION

@router.patch(
    "/papers/{paper_id}/collection",
    response_model=SavedPaperResponse,
)
def assign_paper_to_collection(
    paper_id: int,
    assignment: AssignCollectionRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):

    paper = db.query(SavedPaper).filter(
        SavedPaper.id == paper_id,
        SavedPaper.user_id == current_user.id,
    ).first()

    if not paper:
        raise HTTPException(
            status_code=404,
            detail="Paper not found in your library.",
        )

    if assignment.collection_id is not None:

        collection = get_user_collection(
            assignment.collection_id,
            current_user.id,
            db,
        )

        paper.collection_id = collection.id

    else:

        paper.collection_id = None

    db.commit()
    db.refresh(paper)

    return format_paper(paper)


# =========================================================
# EXISTING AI RESEARCH INTELLIGENCE
# =========================================================

# 11. AI PAPER SUMMARY

@router.post("/papers/{paper_id}/ai-summary")
def generate_paper_summary(
    paper_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):

    paper, paper_text = get_owned_paper_or_404(
        paper_id,
        current_user,
        db,
    )

    try:

        result = summarize_text(paper_text)

        return {
            "paper_id": paper.id,
            "title": paper.title,
            "ai_summary": result,
        }

    except Exception as e:

        raise HTTPException(
            status_code=502,
            detail=f"AI summary generation failed: {str(e)}",
        )


# 12. RESEARCH GAP ANALYSIS

@router.post("/papers/{paper_id}/research-gaps")
def generate_paper_research_gaps(
    paper_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):

    paper, paper_text = get_owned_paper_or_404(
        paper_id,
        current_user,
        db,
    )

    try:

        result = find_research_gap(paper_text)

        return {
            "paper_id": paper.id,
            "title": paper.title,
            "research_gap_analysis": result,
        }

    except Exception as e:

        raise HTTPException(
            status_code=502,
            detail=f"Research gap analysis failed: {str(e)}",
        )


# 13. KEYWORD EXTRACTION

@router.post("/papers/{paper_id}/keywords")
def generate_paper_keywords(
    paper_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):

    paper, paper_text = get_owned_paper_or_404(
        paper_id,
        current_user,
        db,
    )

    try:

        keywords = extract_research_keywords(paper_text)

        return {
            "paper_id": paper.id,
            "title": paper.title,
            "keywords": keywords,
            "keyword_count": len(keywords),
        }

    except Exception as e:

        raise HTTPException(
            status_code=502,
            detail=f"Keyword extraction failed: {str(e)}",
        )


# 14. METHODOLOGY DETECTION

@router.post("/papers/{paper_id}/methodology")
def generate_paper_methodology(
    paper_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):

    paper, paper_text = get_owned_paper_or_404(
        paper_id,
        current_user,
        db,
    )

    try:

        result = extract_research_methodology(paper_text)

        return {
            "paper_id": paper.id,
            "title": paper.title,
            "methodology_analysis": result,
        }

    except Exception as e:

        raise HTTPException(
            status_code=502,
            detail=f"Methodology detection failed: {str(e)}",
        )


# =========================================================
# NEW AI FEATURE 1: CONTRIBUTION ANALYSIS
# =========================================================

@router.post("/papers/{paper_id}/contributions")
def generate_paper_contributions(
    paper_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):

    paper, paper_text = get_owned_paper_or_404(
        paper_id,
        current_user,
        db,
    )

    try:

        result = analyze_research_contributions(
            paper_text
        )

        return {
            "paper_id": paper.id,
            "title": paper.title,
            "contribution_analysis": result,
        }

    except Exception as e:

        raise HTTPException(
            status_code=502,
            detail=f"Contribution analysis failed: {str(e)}",
        )


# =========================================================
# NEW AI FEATURE 2: FUTURE SCOPE GENERATOR
# =========================================================

@router.post("/papers/{paper_id}/future-scope")
def generate_paper_future_scope(
    paper_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):

    paper, paper_text = get_owned_paper_or_404(
        paper_id,
        current_user,
        db,
    )

    try:

        result = generate_future_scope(
            paper_text
        )

        return {
            "paper_id": paper.id,
            "title": paper.title,
            "future_scope": result,
        }

    except Exception as e:

        raise HTTPException(
            status_code=502,
            detail=f"Future-scope generation failed: {str(e)}",
        )


# =========================================================
# NEW AI FEATURE 3: DATASET AND MODEL EXTRACTION
# =========================================================

@router.post("/papers/{paper_id}/dataset-models")
def generate_paper_dataset_models(
    paper_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):

    paper, paper_text = get_owned_paper_or_404(
        paper_id,
        current_user,
        db,
    )

    try:

        result = extract_datasets_and_models(
            paper_text
        )

        return {
            "paper_id": paper.id,
            "title": paper.title,
            "dataset_model_analysis": result,
        }

    except Exception as e:

        raise HTTPException(
            status_code=502,
            detail=f"Dataset/model extraction failed: {str(e)}",
        )


# =========================================================
# NEW AI FEATURE 4: MULTI-PAPER LITERATURE REVIEW
# =========================================================

@router.post("/literature-review")
def create_literature_review(
    request: LiteratureReviewRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):

    # Remove duplicate IDs while preserving selection order.
    unique_ids = list(
        dict.fromkeys(request.paper_ids)
    )

    if len(unique_ids) < 2:
        raise HTTPException(
            status_code=400,
            detail="Select at least two different saved papers.",
        )

    # Fetch only papers belonging to the logged-in user.
    papers = db.query(SavedPaper).filter(
        SavedPaper.user_id == current_user.id,
        SavedPaper.id.in_(unique_ids),
    ).all()

    # Verify that every requested paper belongs to this user.
    if len(papers) != len(unique_ids):
        raise HTTPException(
            status_code=404,
            detail=(
                "One or more selected papers were not found "
                "in your library."
            ),
        )

    # Preserve the order selected by the user.
    papers.sort(
        key=lambda paper: unique_ids.index(paper.id)
    )

    review_inputs = []

    for paper in papers:

        authors = []

        try:

            authors = (
                json.loads(paper.authors)
                if paper.authors
                else []
            )

        except (json.JSONDecodeError, TypeError):

            authors = (
                [paper.authors]
                if paper.authors
                else []
            )

        review_inputs.append({
            "title": paper.title,
            "authors": authors,
            "published": paper.published,
            "summary": paper.summary or "",
        })

    # At least one abstract must be available.
    if not any(
        paper["summary"].strip()
        for paper in review_inputs
    ):

        raise HTTPException(
            status_code=400,
            detail=(
                "The selected papers do not contain abstracts."
            ),
        )

    try:

        review = generate_literature_review(
            review_inputs
        )

        return {
            "paper_ids": unique_ids,
            "paper_count": len(review_inputs),
            "literature_review": review,
        }

    except Exception as e:

        raise HTTPException(
            status_code=502,
            detail=(
                "Literature review generation failed: "
                f"{str(e)}"
            ),
        )