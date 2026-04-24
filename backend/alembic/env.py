import os

from alembic import context
from sqlalchemy import create_engine, pool

config = context.config


def _db_url():
    host = os.getenv("DB_HOST", "db")
    user = os.getenv("DB_USER", "root")
    password = os.getenv("DB_PASSWORD", "password")
    db = os.getenv("DB_NAME", "test_db")
    return f"mysql+pymysql://{user}:{password}@{host}/{db}"


def run_migrations_online():
    connectable = create_engine(_db_url(), poolclass=pool.NullPool)

    with connectable.connect() as connection:
        context.configure(connection=connection)

        with context.begin_transaction():
            context.run_migrations()


run_migrations_online()

