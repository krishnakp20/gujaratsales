from sqlalchemy import create_engine, text
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from .config import settings

engine = create_engine(settings.database_url, pool_pre_ping=True)
SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    """Create missing tables on start.

    There is no Alembic. New tables are made by create_all. A new column on an
    existing table must also be added to ensure_columns() below, or an existing
    database never gets it. The advisory lock stops several uvicorn workers
    from creating tables at the same moment.
    """
    from . import models  # noqa: F401  (registers the tables)

    with engine.begin() as conn:
        conn.execute(text("SELECT pg_advisory_lock(727101)"))
        try:
            Base.metadata.create_all(bind=conn)
            ensure_columns(conn)
        finally:
            conn.execute(text("SELECT pg_advisory_unlock(727101)"))


def ensure_columns(conn):
    """Add columns that were added to models after a table already existed.

    Example:
        conn.execute(text("ALTER TABLE products ADD COLUMN IF NOT EXISTS hsn_code VARCHAR(20)"))
    """
    for sql in (
        "ALTER TABLE orders ADD COLUMN IF NOT EXISTS customer_note TEXT",
        "ALTER TABLE orders ADD COLUMN IF NOT EXISTS view_key VARCHAR(40)",
        "ALTER TABLE orders ADD COLUMN IF NOT EXISTS upi_utr VARCHAR(12)",
        "ALTER TABLE orders ADD COLUMN IF NOT EXISTS upi_proof VARCHAR(80)",
        "ALTER TABLE orders ADD COLUMN IF NOT EXISTS upi_sent_at TIMESTAMPTZ",
        "ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_note VARCHAR(300)",
        # one UTR, one order
        "CREATE UNIQUE INDEX IF NOT EXISTS ux_orders_upi_utr ON orders (upi_utr) WHERE upi_utr IS NOT NULL",
        "CREATE INDEX IF NOT EXISTS ix_orders_payment_status ON orders (payment_status)",
    ):
        conn.execute(text(sql))
