"""FastAPI application entry point for the statistics API.

Run locally from ``services/`` with::

    uv run uvicorn maxspeed_api_statistics.main:app --reload
"""

from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager

from fastapi import FastAPI

from maxspeed_api_statistics import __version__
from maxspeed_api_statistics.db import get_engine
from maxspeed_api_statistics.routers import health, statistics


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncGenerator[None, None]:
    """Close the database connections when the application stops.

    Yields:
        Control to the running application.
    """
    yield
    if get_engine.cache_info().currsize:  # only if the engine was ever created
        await get_engine().dispose()


def create_app() -> FastAPI:
    """Build and configure the FastAPI application.

    Using a factory keeps app construction side-effect free at import time
    and makes it easy to spin up isolated instances in tests.

    Returns:
        A fully configured FastAPI application.
    """
    application = FastAPI(
        title="OSM-Maxspeed Statistics API",
        description="Statistics on the evolution of maxspeed tags in France.",
        version=__version__,
        lifespan=lifespan,
    )
    application.include_router(health.router)
    application.include_router(statistics.router)
    return application


app = create_app()
