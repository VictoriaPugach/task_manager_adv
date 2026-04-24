from alembic import op

revision = "20260424_add_task_change_log"
down_revision = "20260424_add_task_priority"
branch_labels = None
depends_on = None


def upgrade() -> None:
    conn = op.get_bind()
    exists = conn.exec_driver_sql(
        """
        SELECT COUNT(*)
        FROM INFORMATION_SCHEMA.TABLES
        WHERE TABLE_SCHEMA = DATABASE()
          AND TABLE_NAME = 'task_change_log'
        """
    ).scalar()
    if exists:
        return

    conn.exec_driver_sql(
        """
        CREATE TABLE task_change_log (
            id INT AUTO_INCREMENT PRIMARY KEY,
            task_id INT NOT NULL,
            changed_by_user_id INT NULL,
            changed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            field_name VARCHAR(16) NOT NULL,
            old_value VARCHAR(64) NULL,
            new_value VARCHAR(64) NULL,
            INDEX idx_task_change_log_task_id (task_id),
            INDEX idx_task_change_log_changed_at (changed_at),
            CONSTRAINT fk_task_change_log_task FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
            CONSTRAINT fk_task_change_log_user FOREIGN KEY (changed_by_user_id) REFERENCES users(id) ON DELETE SET NULL
        )
        """
    )


def downgrade() -> None:
    conn = op.get_bind()
    exists = conn.exec_driver_sql(
        """
        SELECT COUNT(*)
        FROM INFORMATION_SCHEMA.TABLES
        WHERE TABLE_SCHEMA = DATABASE()
          AND TABLE_NAME = 'task_change_log'
        """
    ).scalar()
    if exists:
        conn.exec_driver_sql("DROP TABLE task_change_log")

