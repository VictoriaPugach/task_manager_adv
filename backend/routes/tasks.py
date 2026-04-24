from fastapi import APIRouter, HTTPException, Request

from db import get_db_connection

router = APIRouter()
ALLOWED_STATUSES = {"Backlog", "In Progress", "Done"}
ALLOWED_PRIORITIES = {"Low", "Medium", "High"}


@router.get("/users")
def get_users():
    conn = None
    cursor = None

    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT id, name FROM users ORDER BY id")
        return cursor.fetchall()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        try:
            if cursor:
                cursor.close()
        finally:
            if conn:
                conn.close()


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
        status = data.get("status", "Backlog")
        priority = data.get("priority", "Medium")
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

        if not isinstance(status, str):
            raise HTTPException(status_code=400, detail="status must be a string")
        status = status.strip()
        if status not in ALLOWED_STATUSES:
            status = "Backlog"

        if not isinstance(priority, str):
            raise HTTPException(status_code=400, detail="priority must be a string")
        priority = priority.strip()
        if priority not in ALLOWED_PRIORITIES:
            priority = "Medium"

        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO tasks (title, status, priority, user_id) VALUES (%s, %s, %s, %s)",
            (title, status, priority, user_id),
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


@router.patch("/tasks/{task_id}/status")
async def update_task_status(task_id: int, request: Request):
    conn = None
    cursor = None

    try:
        data = await request.json()
        status = data.get("status", "")
        changed_by_user_id = data.get("user_id", 1)

        if not isinstance(status, str):
            raise HTTPException(status_code=400, detail="status must be a string")
        status = status.strip()
        if status not in ALLOWED_STATUSES:
            raise HTTPException(status_code=400, detail="invalid status")

        try:
            changed_by_user_id = int(changed_by_user_id)
        except Exception:
            changed_by_user_id = 1

        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT status FROM tasks WHERE id = %s", (task_id,))
        row = cursor.fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="task not found")
        old_status = row.get("status")

        cursor.execute("UPDATE tasks SET status = %s WHERE id = %s", (status, task_id))
        if old_status != status:
            cursor.execute(
                """
                INSERT INTO task_change_log (task_id, changed_by_user_id, field_name, old_value, new_value)
                VALUES (%s, %s, 'status', %s, %s)
                """,
                (task_id, changed_by_user_id, old_status, status),
            )
        conn.commit()
        return {"status": "updated"}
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


@router.patch("/tasks/{task_id}/priority")
async def update_task_priority(task_id: int, request: Request):
    conn = None
    cursor = None

    try:
        data = await request.json()
        priority = data.get("priority", "")
        changed_by_user_id = data.get("user_id", 1)

        if not isinstance(priority, str):
            raise HTTPException(status_code=400, detail="priority must be a string")
        priority = priority.strip()
        if priority not in ALLOWED_PRIORITIES:
            raise HTTPException(status_code=400, detail="invalid priority")

        try:
            changed_by_user_id = int(changed_by_user_id)
        except Exception:
            changed_by_user_id = 1

        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT priority FROM tasks WHERE id = %s", (task_id,))
        row = cursor.fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="task not found")
        old_priority = row.get("priority")

        cursor.execute(
            "UPDATE tasks SET priority = %s WHERE id = %s", (priority, task_id)
        )
        if old_priority != priority:
            cursor.execute(
                """
                INSERT INTO task_change_log (task_id, changed_by_user_id, field_name, old_value, new_value)
                VALUES (%s, %s, 'priority', %s, %s)
                """,
                (task_id, changed_by_user_id, old_priority, priority),
            )
        conn.commit()
        return {"status": "updated"}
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

