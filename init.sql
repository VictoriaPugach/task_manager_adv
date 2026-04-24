CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL
);

CREATE TABLE tasks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'Backlog',
    priority VARCHAR(16) NOT NULL DEFAULT 'Medium',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    user_id INT,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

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
);

INSERT INTO users (name) VALUES ('Admin'), ('Developer'), ('Manager');
INSERT INTO tasks (title, status, priority, user_id) VALUES
('Fix bugs', 'Backlog', 'Medium', 1),
('Write tests', 'In Progress', 'High', 2),
('Deploy app', 'Done', 'Low', 1);