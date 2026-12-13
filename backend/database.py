"""Async SQLAlchemy engine. Neon PostgreSQL in production, SQLite locally."""
from typing import AsyncIterator
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit
from uuid import uuid4

from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import DeclarativeBase

from config import settings

SQLITE_FALLBACK = "sqlite+aiosqlite:///./local_dev.db"


def normalize_database_url(raw: str) -> tuple[str, dict]:
    """Accept Neon's postgres:// / postgresql:// URLs and turn them into asyncpg URLs.

    asyncpg does not understand libpq query params such as ``sslmode`` or
    ``channel_binding``, so they are stripped and translated into connect args.
    """
    if not raw:
        return SQLITE_FALLBACK, {}
    url = raw.strip()
    for prefix in ("postgres://", "postgresql://", "postgresql+psycopg2://", "postgresql+psycopg://"):
        if url.startswith(prefix):
            url = "postgresql+asyncpg://" + url[len(prefix):]
            break

    connect_args: dict = {}
    if url.startswith("postgresql+asyncpg://"):
        parts = urlsplit(url)
        query = dict(parse_qsl(parts.query, keep_blank_values=True))
        sslmode = query.pop("sslmode", None)
        ssl_flag = query.pop("ssl", None)
        for unsupported in ("channel_binding", "options", "connect_timeout"):
            query.pop(unsupported, None)
        host = parts.hostname or ""
        if (sslmode and sslmode != "disable") or (ssl_flag and ssl_flag.lower() in ("1", "true", "require")) or host.endswith("neon.tech"):
            connect_args["ssl"] = "require"
        # Safe behind Neon's PgBouncer pooler (transaction mode).
        connect_args["statement_cache_size"] = 0
        connect_args["prepared_statement_name_func"] = lambda: f"__asyncpg_{uuid4()}__"
        url = urlunsplit((parts.scheme, parts.netloc, parts.path, urlencode(query), parts.fragment))
    return url, connect_args


DATABASE_URL, CONNECT_ARGS = normalize_database_url(settings.database_url_raw)
IS_SQLITE = DATABASE_URL.startswith("sqlite")

engine_kwargs: dict = {"connect_args": CONNECT_ARGS}
if not IS_SQLITE:
    engine_kwargs.update(pool_pre_ping=True, pool_size=5, max_overflow=5, pool_recycle=280)

engine = create_async_engine(DATABASE_URL, **engine_kwargs)
SessionLocal = async_sessionmaker(engine, expire_on_commit=False, class_=AsyncSession)


class Base(DeclarativeBase):
    pass


async def get_db() -> AsyncIterator[AsyncSession]:
    async with SessionLocal() as session:
        yield session
