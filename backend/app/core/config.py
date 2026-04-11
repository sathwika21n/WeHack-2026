from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_name: str = "Endometriosis Analyser API"
    jwt_secret_key: str = "change-me-in-production-use-openssl-rand"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 60 * 24 * 7

    database_url: str | None = None
    google_places_api_key: str | None = None
    ml_data_path: str | None = None
    ml_models_dir: str | None = None

    # When false, Apple id_token is not verified (dev only).
    verify_apple_tokens: bool = False

    @property
    def resolved_ml_data_path(self) -> Path:
        if self.ml_data_path:
            return Path(self.ml_data_path).expanduser()
        return Path(__file__).resolve().parents[2] / "data" / "structured_endometriosis_data.csv"

    @property
    def resolved_ml_models_dir(self) -> Path:
        if self.ml_models_dir:
            return Path(self.ml_models_dir).expanduser()
        return Path(__file__).resolve().parents[2] / "models"


@lru_cache
def get_settings() -> Settings:
    return Settings()
