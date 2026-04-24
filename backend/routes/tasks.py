from fastapi import APIRouter, HTTPException, Request

from db import get_db_connection

router = APIRouter()


@router.get("/tasks")
def get_tasks(search: str = None):
    conn = None
    cursor = None

    try:
        if isinstance(search, str):
            search = search.strip()
            if not search:
                search = None
            elif len(search) > 100:
                search = search[:100]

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
        title = data.get("title", "")
        user_id = data.get("user_id", 1)

        if not isinstance(title, str):
            raise HTTPException(status_code=400, detail="title must be a string")
        title = title.strip()
        if not title:
            raise HTTPException(status_code=400, detail="title is required")
        if len(title) > 255:
            title = title[:255]

        try:
            user_id = int(user_id)
        except Exception:
            raise HTTPException(status_code=400, detail="user_id must be an integer")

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

