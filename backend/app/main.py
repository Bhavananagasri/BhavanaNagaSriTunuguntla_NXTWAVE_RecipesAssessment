from fastapi import FastAPI, Depends, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import select, desc, case, and_, func, distinct
from typing import List, Optional, Dict, Any

from .database import SessionLocal, engine, Base
from .models import Recipe
from .schemas import RecipeOut
from .utils import parse_comparison


Base.metadata.create_all(bind=engine)

app = FastAPI(title="Securin Recipes API", version="1.0.0")

# CORS for local dev
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.get("/api/healthz")
def healthz():
    return {"ok": True}

@app.get("/api/recipes", response_model=Dict[str, Any])
def get_recipes(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
):
    rating_is_null = case((Recipe.rating.is_(None), 1), else_=0)
    stmt = select(Recipe).order_by(rating_is_null.asc(), desc(Recipe.rating))

    total = db.scalar(select(func.count()).select_from(Recipe))
    items = db.execute(stmt.offset((page - 1) * limit).limit(limit)).scalars().all()

    return {
        "page": page,
        "limit": limit,
        "total": total or 0,
        "data": [RecipeOut.model_validate(i).model_dump() for i in items],
    }

@app.get("/api/recipes/search", response_model=Dict[str, Any])
def search_recipes(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    calories: Optional[str] = None,
    title: Optional[str] = None,
    cuisine: Optional[str] = None,
    total_time: Optional[str] = None,
    rating: Optional[str] = None,
    db: Session = Depends(get_db),
):
    filters = []
    if title:
        filters.append(Recipe.title.ilike(f"%{title}%"))
    if cuisine:
        filters.append(Recipe.cuisine.ilike(f"%{cuisine}%"))

    for field, expr, col in [
        ("calories", calories, Recipe.calories_int),
        ("total_time", total_time, Recipe.total_time),
        ("rating", rating, Recipe.rating),
    ]:
        comp = parse_comparison(expr)
        if comp:
            op, val = comp
            if op == "<=":
                filters.append(col <= val)
            elif op == ">=":
                filters.append(col >= val)
            elif op == "<":
                filters.append(col < val)
            elif op == ">":
                filters.append(col > val)
            elif op == "=":
                filters.append(col == val)

    rating_is_null = case((Recipe.rating.is_(None), 1), else_=0)
    stmt = select(Recipe).where(and_(*filters) if filters else True).order_by(
        rating_is_null.asc(), desc(Recipe.rating)
    )

    # FIXED total count
    total = db.scalar(
        select(func.count())
        .select_from(Recipe)
        .where(and_(*filters) if filters else True)
    )

    items = db.execute(stmt.offset((page - 1) * limit).limit(limit)).scalars().all()

    return {
        "page": page,
        "limit": limit,
        "total": total or 0,
        "data": [RecipeOut.model_validate(i).model_dump() for i in items],
    }


@app.get("/api/cuisines", response_model=List[str])
def get_cuisines(db: Session = Depends(get_db)):
    """
    Returns a list of all unique, non-empty cuisine names.
    """
    stmt = (
        select(distinct(Recipe.cuisine))
        .where(and_(Recipe.cuisine.isnot(None), Recipe.cuisine != '')) # This line is now fixed
        .order_by(Recipe.cuisine)
    )
    cuisines = db.execute(stmt).scalars().all()
    return cuisines