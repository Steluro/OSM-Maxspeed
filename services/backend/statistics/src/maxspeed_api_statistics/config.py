"""Runtime configuration, read from environment variables (or a local ``.env`` file)."""

from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Settings of the statistics API.

    Attributes:
        database_url: SQLAlchemy URL of the PostgreSQL database filled by the routine.
            Defaults to the routine's local ``docker compose`` database
            (``routine/docker-compose.yml``, exposed on ``127.0.0.1:5433``).
    """

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "postgresql+asyncpg://postgres:postgres@localhost:5433/maxspeed"


@lru_cache
def get_settings() -> Settings:
    """Load the settings once and reuse them.

    Returns:
        The application settings.
    """
    return Settings()
