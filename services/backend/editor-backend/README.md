# maxspeed-editor

Editing API to speed up completion of `maxspeed` tags and flag inconsistencies (package `maxspeed_editor`).

Standalone [uv](https://docs.astral.sh/uv/) project: its own `pyproject.toml`, `uv.lock`,
`.python-version` and dev tooling config, so it can be built and deployed on its own.

## Setup

From this directory:

```bash
uv sync
```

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
uv run pytest   # once tests/ exists
```
