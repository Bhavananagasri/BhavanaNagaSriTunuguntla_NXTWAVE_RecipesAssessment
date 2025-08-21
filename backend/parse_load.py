import json
import sys
from typing import Any, Dict
from app.database import engine, SessionLocal, Base
from app.models import Recipe
from app.utils import sanitize_numeric, parse_calories

def main(json_path: str):
    Base.metadata.create_all(bind=engine)

    with open(json_path, "r", encoding="utf-8") as f:
        data = json.load(f)

    # ✅ Handle object with numeric keys OR list
    if isinstance(data, dict):
        # If numeric keys, convert to list of values
        items = data.get("recipes") or data.get("data") or list(data.values())
    else:
        items = data

    if not isinstance(items, list):
        raise ValueError("JSON must be a list or dict with numeric keys")

    db = SessionLocal()
    try:
        for obj in items:
            cuisine = obj.get("cuisine")
            title = obj.get("title") or "Untitled"
            rating = sanitize_numeric(obj.get("rating"))
            prep_time = sanitize_numeric(obj.get("prep_time"))
            cook_time = sanitize_numeric(obj.get("cook_time"))
            total_time = sanitize_numeric(obj.get("total_time"))
            description = obj.get("description")
            nutrients = obj.get("nutrients") or {}
            serves = obj.get("serves")
            calories_int = None
            if isinstance(nutrients, dict):
                calories_int = parse_calories(nutrients.get("calories") or nutrients.get("calorieContent") or "")

            rec = Recipe(
                cuisine=cuisine,
                title=title,
                rating=rating if isinstance(rating, (int, float)) else None,
                prep_time=int(prep_time) if isinstance(prep_time, (int, float)) else None,
                cook_time=int(cook_time) if isinstance(cook_time, (int, float)) else None,
                total_time=int(total_time) if isinstance(total_time, (int, float)) else None,
                description=description,
                nutrients=nutrients,
                serves=serves,
                calories_int=calories_int,
            )
            db.add(rec)

        db.commit()
        print(f"Inserted {len(items)} recipes.")
    finally:
        db.close()

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python parse_load.py <path-to-recipes.json>")
        sys.exit(1)
    main(sys.argv[1])
