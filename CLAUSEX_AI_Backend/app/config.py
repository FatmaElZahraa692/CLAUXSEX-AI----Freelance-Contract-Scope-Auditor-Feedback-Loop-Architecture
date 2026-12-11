from pydantic_settings import BaseSettings, SettingsConfigDict
from functools import lru_cache

class Settings(BaseSettings):
    database_url: str = "sqlite:///./clausex.db"
    max_feedback_retries: int = 2
    approval_hours: float = 5.0
    approval_amount: float = 500.0
    upload_dir: str = "./storage/uploads"
    max_upload_mb: int = 10
    allowed_extensions: str = ".pdf,.docx,.txt,.md"
    model_config = SettingsConfigDict(env_prefix="CLAUSEX_", env_file=".env", extra="ignore")

    @property
    def allowed_extension_set(self):
        return {x.strip().lower() for x in self.allowed_extensions.split(",") if x.strip()}

@lru_cache
def get_settings():
    return Settings()
