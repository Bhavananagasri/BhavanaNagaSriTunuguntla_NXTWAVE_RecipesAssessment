from sqlalchemy import Column, Integer, String, Float, Text
from sqlalchemy.types import JSON
from .database import Base

class Recipe(Base):
    __tablename__ = "recipes"
    id = Column(Integer, primary_key=True, index=True)
    cuisine = Column(String(255), index=True)
    title = Column(String(255), index=True)
    rating = Column(Float, nullable=True, index=True)
    prep_time = Column(Integer, nullable=True)
    cook_time = Column(Integer, nullable=True)
    total_time = Column(Integer, nullable=True, index=True)
    description = Column(Text, nullable=True)
    nutrients = Column(JSON, nullable=True)  # Stored as JSON/TEXT in SQLite; JSONB in Postgres
    serves = Column(String(64), nullable=True)
    calories_int = Column(Integer, nullable=True, index=True)  # derived from nutrients.calories
