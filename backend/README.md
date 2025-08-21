# Securin Recipes – Assessment Starter

This repo gives you a working **backend API** (FastAPI + SQLite) and a **React (Vite) frontend** that meets the assessment requirements quickly.

> You can switch DB to PostgreSQL later if needed. The schema includes a `nutrients` JSON field and a derived `calories_int` column so you can filter by calories easily.

## 1) Backend – FastAPI

### Quick start
```bash
cd backend
python -m venv .venv
# Windows
.venv\Scripts\activate
# macOS/Linux
# source .venv/bin/activate

pip install -r requirements.txt

# Load your provided JSON (replace the path)
python parse_load.py ../sample_recipes.json

# Run API
uvicorn app.main:app --reload --port 8000
```

API base: `http://localhost:8000`

### Endpoints
- **GET** `/api/recipes?page=1&limit=10` — paginated, sorted by rating (desc, NULLS LAST).
- **GET** `/api/recipes/search?calories=<=400&title=pie&rating=>=4.5&cuisine=Southern&total_time=<=120&page=1&limit=20` — field-level filters + pagination.

**Notes**
- NaN/invalid numbers are saved as `NULL` (see `utils.sanitize_numeric`).  
- `nutrients` is stored as JSON; **calories** are also extracted into `calories_int` for filtering.

### Database schema (SQLite/SQLAlchemy)
See `app/models.py`. If you need **PostgreSQL JSONB**, use this SQL:

```sql
CREATE TABLE recipes (
  id SERIAL PRIMARY KEY,
  cuisine VARCHAR(255),
  title VARCHAR(255),
  rating REAL,
  prep_time INT,
  cook_time INT,
  total_time INT,
  description TEXT,
  nutrients JSONB,
  serves VARCHAR(64),
  calories_int INT
);
CREATE INDEX idx_recipes_title ON recipes(title);
CREATE INDEX idx_recipes_cuisine ON recipes(cuisine);
CREATE INDEX idx_recipes_rating ON recipes(rating);
CREATE INDEX idx_recipes_total_time ON recipes(total_time);
CREATE INDEX idx_recipes_calories_int ON recipes(calories_int);
```

> Switch to Postgres by setting `DATABASE_URL=postgresql+psycopg://user:pass@host:5432/dbname` and installing `psycopg`.

---

## 2) Frontend – React (Vite)

### Quick start
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` (Vite default). The app expects the API at `http://localhost:8000`.

### Features
- Table columns: **Title** (truncated), **Cuisine**, **Rating** (stars), **Total Time**, **Serves**.
- Click a row → **drawer** with: Title/Cuisine header, Description, Total/Cook/Prep (expand), Nutrition table.
- **Cell-level filters** using `/api/recipes/search`.
- **Pagination** with page size: 15, 20, 30, 40, 50.
- Fallback messages when no results.

---

## 3) Testing quick recipes
A tiny `sample_recipes.json` is included so you can see the UI/API working immediately. Replace it with the official dataset when you receive it.

Good luck!
