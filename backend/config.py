"""Application configuration from environment variables."""

import os
from functools import lru_cache
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

SAMPLE_DOCS_DIR = BASE_DIR.parent / "sample-documents"
UPLOAD_DIR = BASE_DIR / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)


class Settings:
    # Neo4j
    neo4j_uri: str = os.getenv("NEO4J_URI", "bolt://localhost:7687")
    neo4j_user: str = os.getenv("NEO4J_USER", "neo4j")
    neo4j_password: str = os.getenv("NEO4J_PASSWORD", "plantmind123")

    # LLM — openai | ollama | mock
    llm_provider: str = os.getenv("LLM_PROVIDER", "mock").lower()
    openai_api_key: str = os.getenv("OPENAI_API_KEY", "")
    openai_model: str = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
    ollama_base_url: str = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
    ollama_model: str = os.getenv("OLLAMA_MODEL", "llama3.2")

    # Persistence and security
    database_path: str = os.getenv("DATABASE_PATH", str(BASE_DIR / "plantmind.db"))
    secret_key: str = os.getenv("SECRET_KEY", "change-me-to-a-secure-random-value")
    kaggle_data_dir: str = os.getenv("KAGGLE_DATA_DIR", "")
    frontend_origin: str = os.getenv("FRONTEND_ORIGIN", "http://localhost:3000")

    # Feature flags
    use_neo4j: bool = os.getenv("USE_NEO4J", "true").lower() == "true"


@lru_cache
def get_settings() -> Settings:
    return Settings()
