"""Statistics endpoints (served under ``/api/statistics/`` by nginx, which strips the prefix)."""

from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from maxspeed_api_statistics.db import get_session
from maxspeed_api_statistics.queries import fetch_evolution
from maxspeed_api_statistics.schemas import EvolutionPoint

router = APIRouter(tags=["statistics"])


@router.get("/evolution", summary="Evolution of ways and maxspeed tags")
async def get_evolution(
    session: Annotated[AsyncSession, Depends(get_session)],
) -> list[EvolutionPoint]:
    """Number of ways, and of ways carrying a maxspeed, at the end of each day.

    Returns:
        One point per day (UTC), oldest first.
    """
    return await fetch_evolution(session)
