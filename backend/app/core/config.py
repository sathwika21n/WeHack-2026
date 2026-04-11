from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_name: str = "Endometriosis Analyser API"
    jwt_secret_key: str = "change-me-in-production-use-openssl-rand"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 60 * 24 * 7

    database_url: str | None = None
    google_places_api_key: str | None = None

    # When false, Apple id_token is not verified (dev only).
    verify_apple_tokens: bool = False


@lru_cache
def get_settings() -> Settings:
    return Settings()
