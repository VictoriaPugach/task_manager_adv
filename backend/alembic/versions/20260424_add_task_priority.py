from alembic import op

revision = "20260424_add_task_priority"
down_revision = "20260424_add_task_status"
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
          AND COLUMN_NAME = 'priority'
        """
    ).scalar()
    if not exists:
        conn.exec_driver_sql(
            "ALTER TABLE tasks ADD COLUMN priority VARCHAR(16) NOT NULL DEFAULT 'Medium'"
        )


def downgrade() -> None:
    conn = op.get_bind()
    exists = conn.exec_driver_sql(
        """
        SELECT COUNT(*)
        FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE()
          AND TABLE_NAME = 'tasks'
          AND COLUMN_NAME = 'priority'
        """
    ).scalar()
    if exists:
        conn.exec_driver_sql("ALTER TABLE tasks DROP COLUMN priority")

