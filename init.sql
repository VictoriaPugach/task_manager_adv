CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL
);

CREATE TABLE tasks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'Backlog',
    priority VARCHAR(16) NOT NULL DEFAULT 'Medium',
    user_id INT,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

INSERT INTO users (name) VALUES ('Admin'), ('Developer'), ('Manager');
INSERT INTO tasks (title, status, priority, user_id) VALUES
('Fix bugs', 'Backlog', 'Medium', 1),
('Write tests', 'In Progress', 'High', 2),
('Deploy app', 'Done', 'Low', 1);