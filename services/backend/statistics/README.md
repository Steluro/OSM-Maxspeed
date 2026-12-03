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
