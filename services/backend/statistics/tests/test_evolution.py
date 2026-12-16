"""Tests for the evolution endpoint (no database needed)."""

from typing import cast

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.ext.asyncio import AsyncSession

from maxspeed_api_statistics.db import get_session
from maxspeed_api_statistics.main import create_app
from maxspeed_api_statistics.routers import statistics
from maxspeed_api_statistics.schemas import EvolutionPoint

POINTS = [
    EvolutionPoint(timestamp=1765843200000, highways=10, maxspeed=3),
    EvolutionPoint(timestamp=1765929600000, highways=12, maxspeed=5),
]
FAKE_SESSION = cast(AsyncSession, object())


def test_evolution_returns_points_in_frontend_format(monkeypatch: pytest.MonkeyPatch) -> None:
    """The route returns the list of ``{timestamp, highways, maxspeed}`` from the query."""

    async def fake_fetch_evolution(session: AsyncSession) -> list[EvolutionPoint]:
        assert session is FAKE_SESSION
        return POINTS

    monkeypatch.setattr(statistics, "fetch_evolution", fake_fetch_evolution)
    app = create_app()
    app.dependency_overrides[get_session] = lambda: FAKE_SESSION

    response = TestClient(app).get("/evolution")

    assert response.status_code == 200
    assert response.json() == [
        {"timestamp": 1765843200000, "highways": 10, "maxspeed": 3},
        {"timestamp": 1765929600000, "highways": 12, "maxspeed": 5},
    ]
