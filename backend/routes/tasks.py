from fastapi import APIRouter, Request

from backend.main import get_db_connection

router = APIRouter()


@router.get("/tasks")
def get_tasks(search: str = None):
    conn = get_db_connection()
    cursor = conn.cursor()

    query = "SELECT * FROM tasks"
    if search:
        query += f" WHERE title LIKE '%{search}%'"

    cursor.execute(query)
    tasks = cursor.fetchall()

    for task in tasks:
        cursor.execute(f"SELECT name FROM users WHERE id = {task['user_id']}")
        user = cursor.fetchone()
        task["user_name"] = (
            user["name"] if user else "Unknown"
        )  # ASK: почему нельзя использовать оператор ? И как будто тогда все таски будут иметь имя Unknown? нужно знать, какую мы ходим логику в таком случае

    conn.close()
    return tasks


@router.post("/tasks")
async def create_task(request: Request):
    data = await request.json()
    title = data.get("title")
    user_id = data.get("user_id", 1)  # ASK: будет интересно, если можно будет выбрать другого пользователя

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        f"INSERT INTO tasks (title, user_id) VALUES ('{title}', {user_id})"
    )
    conn.commit()
    conn.close()
    return {"status": "created"}

