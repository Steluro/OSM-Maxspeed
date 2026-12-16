"""Database engine and session management."""

from collections.abc import AsyncIterator
from functools import lru_cache

from sqlalchemy.ext.asyncio import (
    AsyncEngine,
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)

from maxspeed_api_statistics.config import get_settings


@lru_cache
def get_engine() -> AsyncEngine:
    """Create the async engine once and reuse it.

    Returns:
        The SQLAlchemy async engine bound to ``Settings.database_url``.
    """
    return create_async_engine(get_settings().database_url, pool_pre_ping=True)


@lru_cache
def get_sessionmaker() -> async_sessionmaker[AsyncSession]:
    """Create the session factory once and reuse it.

    Returns:
        A factory producing ``AsyncSession`` objects bound to the engine.
    """
    return async_sessionmaker(get_engine(), expire_on_commit=False)


async def get_session() -> AsyncIterator[AsyncSession]:
    """FastAPI dependency providing a database session for one request.

    Yields:
        An ``AsyncSession``, closed once the request is done.
    """
    async with get_sessionmaker()() as session:
        yield session
