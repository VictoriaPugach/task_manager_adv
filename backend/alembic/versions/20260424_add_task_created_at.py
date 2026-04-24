from alembic import op

revision = "20260424_add_task_created_at"
down_revision = "20260424_add_task_change_log"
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
          AND COLUMN_NAME = 'created_at'
        """
    ).scalar()

    if not exists:
        conn.exec_driver_sql(
            "ALTER TABLE tasks ADD COLUMN created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP"
        )

    # For seeded/old tasks: treat \"start\" as \"now\" while task isn't Done.
    conn.exec_driver_sql("UPDATE tasks SET created_at = NOW() WHERE status <> 'Done'")


def downgrade() -> None:
    conn = op.get_bind()
    exists = conn.exec_driver_sql(
        """
        SELECT COUNT(*)
        FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE()
          AND TABLE_NAME = 'tasks'
          AND COLUMN_NAME = 'created_at'
        """
    ).scalar()
    if exists:
        conn.exec_driver_sql("ALTER TABLE tasks DROP COLUMN created_at")

