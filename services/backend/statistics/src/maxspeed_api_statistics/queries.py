"""Statistics queries on the routine's database."""

from datetime import UTC, date, datetime, time

from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from maxspeed_api_statistics.schemas import EvolutionPoint

# One row per day (UTC), from the first way's creation day to today.
#
# highways: running total of ways created up to that day.
# maxspeed: running total of these events:
#   +1 when a way is created with a maxspeed, i.e. its first fragment's
#      oldmaxspeed is set, or it has no fragment and ways.maxspeed is set;
#   +1 for a fragment adding a maxspeed (old NULL, new set);
#   -1 for a fragment removing one (old set, new NULL).
# A fragment replacing a value by another (e.g. 50 -> 30) changes nothing.
# Fragments are dated by their contribution.
EVOLUTION_QUERY = text(
    """
    WITH first_fragment AS (
        SELECT DISTINCT ON (f.way_id) f.way_id, f.oldmaxspeed
        FROM contribution_fragments f
        JOIN contributions c ON c.idosm = f.contribution_id
        ORDER BY f.way_id, c.created_at, f.id
    ),
    way_days AS (
        SELECT (w.created_at AT TIME ZONE 'UTC')::date AS day,
               COUNT(*) AS created,
               COUNT(*) FILTER (
                   WHERE CASE WHEN ff.way_id IS NULL THEN w.maxspeed IS NOT NULL
                              ELSE ff.oldmaxspeed IS NOT NULL END
               ) AS created_with_maxspeed
        FROM ways w
        LEFT JOIN first_fragment ff ON ff.way_id = w.idosm
        WHERE w.created_at IS NOT NULL
        GROUP BY 1
    ),
    fragment_days AS (
        SELECT (c.created_at AT TIME ZONE 'UTC')::date AS day,
               SUM(CASE WHEN f.oldmaxspeed IS NULL THEN 1 ELSE -1 END) AS delta
        FROM contribution_fragments f
        JOIN contributions c ON c.idosm = f.contribution_id
        WHERE c.created_at IS NOT NULL
          AND (f.oldmaxspeed IS NULL) <> (f.newmaxspeed IS NULL)
        GROUP BY 1
    ),
    days AS (
        SELECT generate_series(
                   (SELECT MIN(day) FROM way_days),
                   (now() AT TIME ZONE 'UTC')::date,
                   interval '1 day'
               )::date AS day
    )
    SELECT d.day,
           SUM(COALESCE(wd.created, 0)) OVER running AS highways,
           SUM(COALESCE(wd.created_with_maxspeed, 0) + COALESCE(fd.delta, 0)) OVER running
               AS maxspeed
    FROM days d
    LEFT JOIN way_days wd ON wd.day = d.day
    LEFT JOIN fragment_days fd ON fd.day = d.day
    WINDOW running AS (ORDER BY d.day)
    ORDER BY d.day
    """
)


def _day_to_timestamp_ms(day: date) -> int:
    """Convert a day to its UTC midnight, in milliseconds since the epoch."""
    return int(datetime.combine(day, time(), tzinfo=UTC).timestamp() * 1000)


async def fetch_evolution(session: AsyncSession) -> list[EvolutionPoint]:
    """Compute, for every day, the number of ways and of ways with a maxspeed.

    Args:
        session: Database session.

    Returns:
        One point per day, oldest first; empty if there is no way.
    """
    result = await session.execute(EVOLUTION_QUERY)
    return [
        EvolutionPoint(
            timestamp=_day_to_timestamp_ms(day),
            highways=int(highways),
            maxspeed=int(maxspeed),
        )
        for day, highways, maxspeed in result
    ]
