"""Settings loaded from environment variables (the .env file in development)."""
import os

from dotenv import load_dotenv

load_dotenv()  # reads backend/.env if it exists

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./weather.db")
FRONTEND_ORIGIN = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")
YOUTUBE_API_KEY = os.getenv("YOUTUBE_API_KEY", "")
