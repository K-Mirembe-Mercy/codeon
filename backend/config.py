"""Runtime configuration for the CodeOn API (read from environment variables)."""
import os
import logging
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
log = logging.getLogger("codeon")


def _load_dotenv() -> None:
    """Minimal .env loader so local development needs no extra dependency."""
    env_file = BASE_DIR / ".env"
    if not env_file.exists():
        return
    for line in env_file.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


_load_dotenv()

PRODUCTION_ORIGINS = ["https://codeondigital.com", "https://www.codeondigital.com"]
DEV_ORIGINS = ["http://localhost:3000", "http://127.0.0.1:3000", "http://localhost:5173"]


class Settings:
    def __init__(self) -> None:
        self.database_url_raw = os.getenv("DATABASE_URL", "").strip()
        self.jwt_secret = os.getenv("JWT_SECRET", "").strip() or "dev-only-insecure-secret-change-me"
        self.jwt_expire_minutes = int(os.getenv("JWT_EXPIRE_MINUTES", "720"))
        self.admin_email = os.getenv("ADMIN_EMAIL", "admin@codeondigital.com").strip().lower()
        self.admin_initial_password = os.getenv("ADMIN_INITIAL_PASSWORD", "ChangeMe-CodeOn-2026!")
        self.llm_api_key = os.getenv("LLM_API_KEY", "").strip()
        self.llm_provider = os.getenv("LLM_PROVIDER", "").strip().lower()  # "gemini" | "openai" | ""
        self.llm_base_url = os.getenv("LLM_BASE_URL", "").strip()
        self.llm_model = os.getenv("LLM_MODEL", "").strip()
        self.max_upload_mb = int(os.getenv("MAX_UPLOAD_MB", "8"))
        self.environment = os.getenv("ENVIRONMENT", "development").strip().lower()

        env_origins = [o.strip().rstrip("/") for o in os.getenv("ALLOWED_ORIGINS", "").split(",") if o.strip()]
        base = env_origins or DEV_ORIGINS
        self.allowed_origins = list(dict.fromkeys(base + PRODUCTION_ORIGINS))
        self.allowed_origin_regex = os.getenv("ALLOWED_ORIGIN_REGEX", r"https://([a-z0-9-]+\.)*pages\.dev")

        if self.environment == "production" and self.jwt_secret.startswith("dev-only"):
            log.warning("JWT_SECRET is not set - set a long random value in production!")


settings = Settings()
