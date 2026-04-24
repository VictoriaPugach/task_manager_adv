from fastapi import APIRouter, HTTPException, Request

from db import get_db_connection

router = APIRouter()


@router.get("/tasks")
def get_tasks(search: str = None):
    conn = None
    cursor = None

    try:
        conn = get_db_connection()
        cursor = conn.cursor()

        query = "SELECT * FROM tasks"
        params = None
        if search:
            query += " WHERE title LIKE %s"
            params = (f"%{search}%",)

        cursor.execute(query, params)
        tasks = cursor.fetchall()

        for task in tasks:
            cursor.execute("SELECT name FROM users WHERE id = %s", (task["user_id"],))
            user = cursor.fetchone()
            task["user_name"] = user["name"] if user else "Unknown"

        return tasks
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        try:
            if cursor:
                cursor.close()
        finally:
            if conn:
                conn.close()


@router.post("/tasks")
async def create_task(request: Request):
    conn = None
    cursor = None

    try:
        data = await request.json()
        title = data.get("title")
        user_id = data.get("user_id", 1)

        if not title:
            raise HTTPException(status_code=400, detail="title is required")

        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO tasks (title, user_id) VALUES (%s, %s)",
            (title, user_id),
        )
        conn.commit()
        return {"status": "created"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        try:
            if cursor:
                cursor.close()
        finally:
            if conn:
                conn.close()

