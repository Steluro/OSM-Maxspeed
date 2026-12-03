FROM ghcr.io/astral-sh/uv:python3.14-bookworm-slim

WORKDIR /app

COPY pyproject.toml uv.lock README.md ./
RUN uv sync --locked --no-dev --no-install-project

COPY src ./src
RUN uv sync --locked --no-dev

ENV PATH="/app/.venv/bin:$PATH"

RUN useradd --create-home app
USER app

EXPOSE 8000

CMD ["uvicorn", "maxspeed_api_statistics.main:app", "--host", "0.0.0.0", "--port", "8000"]
