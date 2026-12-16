"""Integration test of the evolution query, against the database of ``DATABASE_URL``.

Skipped when the database is not reachable (start it with ``docker compose up -d``
in ``routine/``; fill it with ``scripts/seed_fake_data.py`` for meaningful data).
"""

import asyncio
from collections import defaultdict
from datetime import UTC, date, datetime, time, timedelta

import pytest
from sqlalchemy import select, text
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine

from maxspeed_api_statistics.config import get_settings
from maxspeed_api_statistics.models import Contribution, ContributionFragment, Way
from maxspeed_api_statistics.queries import fetch_evolution
from maxspeed_api_statistics.schemas import EvolutionPoint


async def expected_evolution(session: AsyncSession) -> dict[int, tuple[int, int]]:
    """Recompute the statistic in Python, by replaying each way's history.

    Returns:
        ``{timestamp_ms: (highways, maxspeed)}`` for each day having events.
    """
    ways = (await session.execute(select(Way).where(Way.created_at.is_not(None)))).scalars()
    fragments = (
        await session.execute(
            select(ContributionFragment, Contribution.created_at)
            .join(Contribution)
            .order_by(Contribution.created_at, ContributionFragment.id)
        )
    ).all()
    history: dict[int, list[tuple[datetime, int | None, int | None]]] = defaultdict(list)
    for fragment, created_at in fragments:
        history[fragment.way_id].append((created_at, fragment.oldmaxspeed, fragment.newmaxspeed))

    delta_ways: dict[date, int] = defaultdict(int)
    delta_maxspeed: dict[date, int] = defaultdict(int)
    for way in ways:
        assert way.created_at is not None
        events = history.get(way.idosm, [])
        initial = events[0][1] if events else way.maxspeed
        delta_ways[way.created_at.astimezone(UTC).date()] += 1
        if initial is not None:
            delta_maxspeed[way.created_at.astimezone(UTC).date()] += 1
        for created_at, old, new in events:
            if (old is None) != (new is None):
                delta_maxspeed[created_at.astimezone(UTC).date()] += 1 if old is None else -1

    result: dict[int, tuple[int, int]] = {}
    day, end = min(delta_ways), datetime.now(UTC).date()
    highways = maxspeed = 0
    while day <= end:
        highways += delta_ways.get(day, 0)
        maxspeed += delta_maxspeed.get(day, 0)
        timestamp = int(datetime.combine(day, time(), tzinfo=UTC).timestamp() * 1000)
        result[timestamp] = (highways, maxspeed)
        day += timedelta(days=1)
    return result


def test_evolution_query_matches_python_replay() -> None:
    """The SQL result equals a straightforward Python recomputation, day by day."""

    async def scenario() -> tuple[list[EvolutionPoint], dict[int, tuple[int, int]], int]:
        engine = create_async_engine(get_settings().database_url)
        try:
            async with AsyncSession(engine) as session:
                await session.execute(text("SELECT 1"))
                ways_count = len((await session.execute(select(Way.idosm))).all())
                if ways_count == 0:
                    return [], {}, 0
                return (
                    await fetch_evolution(session),
                    await expected_evolution(session),
                    ways_count,
                )
        finally:
            await engine.dispose()

    try:
        points, expected, ways_count = asyncio.run(scenario())
    except OSError as error:
        pytest.skip(f"database not reachable: {error}")
    if ways_count == 0:
        pytest.skip("database is empty")

    assert {p.timestamp: (p.highways, p.maxspeed) for p in points} == expected
    assert [p.timestamp for p in points] == sorted(expected)
    assert all(0 <= p.maxspeed <= p.highways for p in points)
