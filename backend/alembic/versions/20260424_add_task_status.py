from alembic import op

revision = "20260424_add_task_status"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    conn = op.get_bind()
    exists = conn.exec_driver_sql(
        """
        SELECT COUNT(*)
        FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE()
          AND TABLE_NAME = 'tasks'
          AND COLUMN_NAME = 'status'
        """
    ).scalar()
    if not exists:
        conn.exec_driver_sql(
            "ALTER TABLE tasks ADD COLUMN status VARCHAR(32) NOT NULL DEFAULT 'Backlog'"
        )


def downgrade() -> None:
    conn = op.get_bind()
    exists = conn.exec_driver_sql(
        """
        SELECT COUNT(*)
        FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE()
          AND TABLE_NAME = 'tasks'
          AND COLUMN_NAME = 'status'
        """
    ).scalar()
    if exists:
        conn.exec_driver_sql("ALTER TABLE tasks DROP COLUMN status")

