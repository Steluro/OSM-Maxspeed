"""Fill the routine's database with fake but internally consistent data.

The real data collected by the routine is too small (and has no contribution
history yet) to develop and demo the statistics. This script adds fake ways,
nodes, contributions and contribution fragments to the same tables.

Fake rows are recognisable by their ids, all ``>= FAKE_ID_OFFSET`` (far above
any real OSM id): the script only ever deletes those, so the rows written by
the routine are left untouched. Each run replaces the previous fake data.

Guarantees on the generated data:

* fragments of a way are chained: a fragment's ``oldmaxspeed`` is the previous
  fragment's ``newmaxspeed`` (or the way's maxspeed at creation);
* a way is only modified by contributions dated after its ``created_at``;
* ``ways.maxspeed`` equals the ``newmaxspeed`` of the way's last fragment.

Usage, from ``services/backend/statistics`` with the routine's database running
(``docker compose up -d`` in ``routine/``)::

    uv run python scripts/seed_fake_data.py           # (re)generate fake data
    uv run python scripts/seed_fake_data.py --clean   # only remove fake data
"""

# This file was vibe-coded to ensure we could test the frontend with a graph
# containing enough data; it is here for testing purpose only

import argparse
import asyncio
import bisect
import random
from dataclasses import dataclass, field
from datetime import UTC, datetime, timedelta

from sqlalchemy import delete, insert, or_
from sqlalchemy.ext.asyncio import AsyncSession

from maxspeed_api_statistics.db import get_engine, get_sessionmaker
from maxspeed_api_statistics.models import (
    Contribution,
    ContributionFragment,
    Node,
    Way,
    WayNode,
)

FAKE_ID_OFFSET = 10**12
"""Every fake way, node and contribution id is above this value."""

HIGHWAYS: dict[str, tuple[int, tuple[int, ...]]] = {
    # highway: (relative frequency, plausible maxspeeds in km/h)
    "residential": (40, (30, 50)),
    "service": (14, (20, 30)),
    "unclassified": (15, (50, 70, 80)),
    "tertiary": (12, (50, 70, 80)),
    "secondary": (8, (50, 70, 80, 90)),
    "primary": (5, (50, 70, 80, 90, 110)),
    "living_street": (3, (20,)),
    "trunk": (2, (90, 110)),
    "motorway": (1, (110, 130)),
}

CITIES: tuple[tuple[float, float], ...] = (
    (48.857, 2.352),  # Paris
    (45.764, 4.836),  # Lyon
    (43.296, 5.370),  # Marseille
    (43.605, 1.444),  # Toulouse
    (47.218, -1.554),  # Nantes
    (48.390, -4.486),  # Brest
    (48.117, -1.678),  # Rennes
    (50.629, 3.057),  # Lille
    (48.573, 7.752),  # Strasbourg
    (44.838, -0.579),  # Bordeaux
)

STREET_TYPES = ("Rue", "Avenue", "Boulevard", "Chemin", "Allée", "Route", "Impasse")
STREET_NAMES = (
    "Victor Hugo",
    "Jean Jaurès",
    "de la République",
    "Pasteur",
    "des Lilas",
    "du Moulin",
    "de la Gare",
    "Émile Zola",
    "des Écoles",
    "du Château",
    "Marie Curie",
    "de l'Église",
)
USER_NAMES = (
    "velo_brest",
    "carto29",
    "jdupont",
    "osm_lyon",
    "mapper_42",
    "routes_fr",
    "kmh_hunter",
    "breizh_map",
    "lucie_osm",
    "tagfixer",
)
COMMENTS = (
    "Ajout des limitations de vitesse",
    "Mise à jour maxspeed",
    "Correction vitesse après passage en zone 30",
    "Survey terrain",
    "Ajout maxspeed d'après panneaux",
    None,
)

Row = dict[str, object]


@dataclass
class FakeData:
    """Rows to insert, one list per table."""

    ways: list[Row] = field(default_factory=list)
    nodes: list[Row] = field(default_factory=list)
    way_nodes: list[Row] = field(default_factory=list)
    contributions: list[Row] = field(default_factory=list)
    fragments: list[Row] = field(default_factory=list)


def next_maxspeed(rng: random.Random, highway: str, old: int | None) -> int | None:
    """Pick the maxspeed a contribution sets on a way.

    Args:
        rng: Random generator.
        highway: Highway type of the way.
        old: Current maxspeed of the way.

    Returns:
        The new maxspeed, always different from ``old`` (``None`` for a removal).
    """
    speeds = HIGHWAYS[highway][1]
    if old is None:
        return rng.choice(speeds)
    others = [speed for speed in speeds if speed != old]
    if not others or rng.random() < 0.15:
        return None
    return rng.choice(others)


def generate(
    rng: random.Random,
    n_ways: int,
    n_contributions: int,
    n_users: int,
    days: int,
    now: datetime,
) -> FakeData:
    """Generate consistent fake rows for the five tables.

    Args:
        rng: Random generator (seeded, for reproducible data).
        n_ways: Number of ways.
        n_contributions: Number of contributions.
        n_users: Number of distinct contributors.
        days: Length of the generated history, ending at ``now``.
        now: End of the generated history.

    Returns:
        The rows to insert.
    """
    data = FakeData()
    start = now - timedelta(days=days)
    span = (now - start).total_seconds()
    highway_names = list(HIGHWAYS)
    highway_weights = [weight for weight, _ in HIGHWAYS.values()]

    # Ways, sorted by creation date; more of them recently (exponent < 1).
    created = sorted(
        start + timedelta(seconds=round(span * rng.random() ** 0.6)) for _ in range(n_ways)
    )
    highways = rng.choices(highway_names, highway_weights, k=n_ways)
    # Current maxspeed of each way while replaying history; ~30% start with one.
    state: list[int | None] = [
        rng.choice(HIGHWAYS[hw][1]) if rng.random() < 0.3 else None for hw in highways
    ]

    node_id = FAKE_ID_OFFSET
    for index in range(n_ways):
        way_id = FAKE_ID_OFFSET + index
        lat, lon = rng.choice(CITIES)
        lat += rng.uniform(-0.3, 0.3)
        lon += rng.uniform(-0.3, 0.3)
        for position in range(rng.randint(2, 6)):
            data.nodes.append({"idosm": node_id, "lat": round(lat, 7), "lon": round(lon, 7)})
            data.way_nodes.append({"position": position, "node_id": node_id, "way_id": way_id})
            node_id += 1
            lat += rng.uniform(-0.002, 0.002)
            lon += rng.uniform(-0.002, 0.002)

    # Contributions: a few heavy contributors, many occasional ones (Zipf-like).
    users = [
        (str(FAKE_ID_OFFSET + k), USER_NAMES[k % len(USER_NAMES)] + (str(k) if k >= 10 else ""))
        for k in range(n_users)
    ]
    user_weights = [1 / (rank + 1) for rank in range(n_users)]
    first_way = created[0]
    contribution_dates = sorted(
        first_way + timedelta(seconds=round((now - first_way).total_seconds() * rng.random()))
        for _ in range(n_contributions)
    )

    for index, date in enumerate(contribution_dates):
        contribution_id = FAKE_ID_OFFSET + index
        user_id, user_name = rng.choices(users, user_weights)[0]
        data.contributions.append(
            {
                "idosm": contribution_id,
                "comment": rng.choice(COMMENTS),
                "created_at": date,
                "user_id": user_id,
                "user_name": user_name,
            }
        )
        existing = bisect.bisect_right(created, date)  # ways created before this date
        for way_index in rng.sample(range(existing), min(existing, rng.randint(1, 8))):
            old = state[way_index]
            new = next_maxspeed(rng, highways[way_index], old)
            state[way_index] = new
            data.fragments.append(
                {
                    "oldmaxspeed": old,
                    "newmaxspeed": new,
                    "contribution_id": contribution_id,
                    "way_id": FAKE_ID_OFFSET + way_index,
                }
            )

    for index, highway in enumerate(highways):
        has_name = highway not in ("service", "motorway", "trunk")
        data.ways.append(
            {
                "idosm": FAKE_ID_OFFSET + index,
                "created_at": created[index],
                "highway": highway,
                "maxspeed": state[index],  # state after replaying all fragments
                "name": f"{rng.choice(STREET_TYPES)} {rng.choice(STREET_NAMES)}"
                if has_name
                else None,
            }
        )
    return data


async def clear_fake_data(session: AsyncSession) -> None:
    """Delete every fake row, children first to respect foreign keys.

    Args:
        session: Session inside an open transaction.
    """
    await session.execute(
        delete(ContributionFragment).where(
            or_(
                ContributionFragment.contribution_id >= FAKE_ID_OFFSET,
                ContributionFragment.way_id >= FAKE_ID_OFFSET,
            )
        )
    )
    await session.execute(delete(WayNode).where(WayNode.way_id >= FAKE_ID_OFFSET))
    await session.execute(delete(Contribution).where(Contribution.idosm >= FAKE_ID_OFFSET))
    await session.execute(delete(Way).where(Way.idosm >= FAKE_ID_OFFSET))
    await session.execute(delete(Node).where(Node.idosm >= FAKE_ID_OFFSET))


async def insert_fake_data(session: AsyncSession, data: FakeData) -> None:
    """Insert the generated rows, parents first to respect foreign keys.

    Args:
        session: Session inside an open transaction.
        data: Rows to insert.
    """
    for model, rows in (
        (Way, data.ways),
        (Node, data.nodes),
        (WayNode, data.way_nodes),
        (Contribution, data.contributions),
        (ContributionFragment, data.fragments),
    ):
        if rows:
            await session.execute(insert(model), rows)


def parse_args() -> argparse.Namespace:
    """Parse the command line.

    Returns:
        The parsed arguments.
    """
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    parser.add_argument("--clean", action="store_true", help="only remove the fake data")
    parser.add_argument("--ways", type=int, default=2000, help="number of ways (default: 2000)")
    parser.add_argument(
        "--contributions", type=int, default=400, help="number of contributions (default: 400)"
    )
    parser.add_argument("--users", type=int, default=25, help="number of users (default: 25)")
    parser.add_argument("--days", type=int, default=730, help="history length (default: 730)")
    parser.add_argument("--seed", type=int, default=42, help="random seed (default: 42)")
    return parser.parse_args()


async def main() -> None:
    """Replace the fake data in the database (or only remove it with ``--clean``)."""
    args = parse_args()
    try:
        async with get_sessionmaker()() as session, session.begin():
            await clear_fake_data(session)
            if args.clean:
                print("Fake data removed.")
                return
            now = datetime.now(UTC).replace(microsecond=0)
            data = generate(
                random.Random(args.seed), args.ways, args.contributions, args.users, args.days, now
            )
            await insert_fake_data(session, data)
        print(
            f"Inserted {len(data.ways)} ways, {len(data.nodes)} nodes, "
            f"{len(data.contributions)} contributions, {len(data.fragments)} fragments."
        )
    finally:
        await get_engine().dispose()


if __name__ == "__main__":
    asyncio.run(main())
