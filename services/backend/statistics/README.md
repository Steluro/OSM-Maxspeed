# maxspeed-api-statistics

Statistics API for the evolution of `maxspeed` tags in France (package `maxspeed_api_statistics`).

Standalone [uv](https://docs.astral.sh/uv/) project: its own `pyproject.toml`, `uv.lock`,
`.python-version` and dev tooling config, so it can be built and deployed on its own.

## Setup

From this directory:

```bash
uv sync
```

## Run

```bash
uv run uvicorn maxspeed_api_statistics.main:app --reload
```

Then open <http://127.0.0.1:8000/> (healthcheck) or <http://127.0.0.1:8000/docs> (API docs).

## Endpoints

Behind nginx, every path below is served under `/api/statistics/` (nginx strips that prefix).

| Route            | Response                                                                |
|------------------|-------------------------------------------------------------------------|
| `GET /evolution` | `[{timestamp, highways, maxspeed}]`: one point per day (UTC), oldest first; `timestamp` in ms. |

## Database

The API reads the PostgreSQL database filled by the routine (`routine/` at the repository root).
The schema is owned by the routine (Hibernate creates the tables); `models.py` only mirrors it.

The connection URL comes from `DATABASE_URL` (environment or a local `.env` file) and defaults to
the routine's local database: `postgresql+asyncpg://postgres:postgres@localhost:5433/maxspeed`.

```bash
cd ../../../routine && docker compose up -d   # start the routine and its database
```

### Fake data

The routine does not collect enough data (nor any contribution history) yet. To fill the database
with fake but consistent ways, nodes, contributions and fragments:

```bash
uv run python scripts/seed_fake_data.py           # (re)generate; see --help for sizes
uv run python scripts/seed_fake_data.py --clean   # remove the fake data only
```

Fake rows have ids `>= 10^12`; the script never touches the routine's real rows.

## Managing dependencies

```bash
uv add <package>          # runtime dependency
uv add --dev <package>    # development tool
uv remove <package>
uv lock --upgrade         # bump locked versions within the constraints
```

## Quality checks

```bash
uv run ruff check .
uv run ruff format --check .
uv run mypy src
uv run pytest
```
