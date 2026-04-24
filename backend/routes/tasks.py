from fastapi import APIRouter, HTTPException, Request

from db import get_db_connection

router = APIRouter()
ALLOWED_STATUSES = {"Backlog", "In Progress", "Done"}
ALLOWED_PRIORITIES = {"Low", "Medium", "High"}
PRIORITY_SCORES = {"High": 3, "Medium": 2, "Low": 1}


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


@router.delete("/tasks/{task_id}")
def delete_task(task_id: int):
    conn = None
    cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("DELETE FROM tasks WHERE id = %s", (task_id,))
        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="task not found")
        conn.commit()
        return {"status": "deleted"}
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


@router.get("/tasks/{task_id}/details")
def get_task_details(task_id: int):
    conn = None
    cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT t.created_at, u.name AS created_by_name
            FROM tasks t
            LEFT JOIN users u ON u.id = t.user_id
            WHERE t.id = %s
            """,
            (task_id,),
        )
        row = cursor.fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="task not found")

        created_at = row.get("created_at")
        created_at_iso = (
            created_at.isoformat() if hasattr(created_at, "isoformat") else created_at
        )

        cursor.execute(
            """
            SELECT l.old_value, l.new_value, l.changed_at,
                   COALESCE(u.name, 'Unknown') AS changed_by_name
            FROM task_change_log l
            LEFT JOIN users u ON u.id = l.changed_by_user_id
            WHERE l.task_id = %s AND l.field_name = 'status'
            ORDER BY l.changed_at ASC
            """,
            (task_id,),
        )
        changes = []
        for r in cursor.fetchall():
            ts = r["changed_at"]
            changes.append(
                {
                    "old_value": r.get("old_value"),
                    "new_value": r.get("new_value"),
                    "changed_at": ts.isoformat() if hasattr(ts, "isoformat") else str(ts),
                    "changed_by_name": r.get("changed_by_name") or "Unknown",
                }
            )

        return {
            "created_at": created_at_iso,
            "created_by_name": row.get("created_by_name") or "Unknown",
            "status_changes": changes,
        }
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


@router.get("/stats")
def get_stats():
    conn = None
    cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute("SELECT status, COUNT(*) AS cnt FROM tasks GROUP BY status")
        status_distribution = [
            {"status": row["status"], "count": row["cnt"]}
            for row in cursor.fetchall()
        ]

        cursor.execute(
            """
            SELECT
                u.name AS user_name,
                ROUND(AVG(TIMESTAMPDIFF(SECOND, ip_start.ip_at, done_log.changed_at))) AS avg_seconds,
                COUNT(*) AS done_count
            FROM task_change_log done_log
            JOIN tasks t ON t.id = done_log.task_id
            JOIN users u ON u.id = done_log.changed_by_user_id
            JOIN (
                SELECT
                    d.task_id,
                    d.changed_at AS done_at,
                    MAX(ip.changed_at) AS ip_at
                FROM task_change_log d
                JOIN task_change_log ip
                  ON ip.task_id = d.task_id
                 AND ip.field_name = 'status'
                 AND ip.new_value = 'In Progress'
                 AND ip.changed_at < d.changed_at
                WHERE d.field_name = 'status'
                  AND d.new_value = 'Done'
                GROUP BY d.task_id, d.changed_at
            ) ip_start
              ON ip_start.task_id = done_log.task_id
             AND ip_start.done_at = done_log.changed_at
            WHERE done_log.field_name = 'status'
              AND done_log.new_value = 'Done'
            GROUP BY u.id, u.name
            ORDER BY avg_seconds ASC
            LIMIT 3
            """
        )
        fastest_users = [
            {
                "user_name": row["user_name"],
                "avg_seconds": int(row["avg_seconds"] or 0),
                "done_count": row["done_count"],
            }
            for row in cursor.fetchall()
        ]

        cursor.execute(
            """
            SELECT
                u.name AS user_name,
                SUM(CASE t.priority
                        WHEN 'High'   THEN 3
                        WHEN 'Medium' THEN 2
                        WHEN 'Low'    THEN 1
                        ELSE 0 END) AS score,
                COUNT(*) AS done_count
            FROM task_change_log tcl
            JOIN tasks t ON t.id = tcl.task_id
            JOIN users u ON u.id = tcl.changed_by_user_id
            WHERE tcl.field_name = 'status'
              AND tcl.new_value = 'Done'
            GROUP BY u.id, u.name
            ORDER BY score DESC
            """
        )
        quality_scores = [
            {
                "user_name": row["user_name"],
                "score": int(row["score"] or 0),
                "done_count": row["done_count"],
            }
            for row in cursor.fetchall()
        ]

        cursor.execute("SELECT id, status, created_at FROM tasks")
        tasks = cursor.fetchall()

        events = []
        for t in tasks:
            events.append(
                {
                    "time": t["created_at"],
                    "kind": "create",
                    "task_id": t["id"],
                    "status": t["status"],
                }
            )

        cursor.execute(
            """
            SELECT task_id, new_value, changed_at
            FROM task_change_log
            WHERE field_name = 'status'
            ORDER BY changed_at ASC
            """
        )
        for row in cursor.fetchall():
            events.append(
                {
                    "time": row["changed_at"],
                    "kind": "status",
                    "task_id": row["task_id"],
                    "status": row["new_value"],
                }
            )

        events.sort(key=lambda e: (e["time"], 0 if e["kind"] == "create" else 1))

        task_status = {}
        non_done_count = 0
        non_done_over_time = []

        def _ts_iso(ts):
            return ts.isoformat() if hasattr(ts, "isoformat") else str(ts)

        i = 0
        n_events = len(events)
        while i < n_events:
            e = events[i]
            if e["kind"] == "create":
                batch_time = e["time"]
                j = i
                while (
                    j < n_events
                    and events[j]["kind"] == "create"
                    and events[j]["time"] == batch_time
                ):
                    j += 1
                for k in range(i, j):
                    ev = events[k]
                    tid = ev["task_id"]
                    next_status = ev["status"]
                    if tid in task_status:
                        continue
                    task_status[tid] = next_status
                    if next_status != "Done":
                        non_done_count += 1
                non_done_over_time.append(
                    {"time": _ts_iso(batch_time), "count": non_done_count}
                )
                i = j
            else:
                tid = e["task_id"]
                next_status = e["status"]
                prev_status = task_status.get(tid)
                if prev_status == next_status:
                    i += 1
                    continue
                if prev_status is not None:
                    if prev_status != "Done" and next_status == "Done":
                        non_done_count -= 1
                    elif prev_status == "Done" and next_status != "Done":
                        non_done_count += 1
                else:
                    if next_status != "Done":
                        non_done_count += 1
                task_status[tid] = next_status

                non_done_over_time.append({"time": _ts_iso(e["time"]), "count": non_done_count})
                i += 1

        current_non_done = sum(1 for t in tasks if t["status"] != "Done")
        if not non_done_over_time or non_done_over_time[-1]["count"] != current_non_done:
            cursor.execute("SELECT NOW() AS now_ts")
            now_ts = cursor.fetchone()["now_ts"]
            non_done_over_time.append(
                {
                    "time": now_ts.isoformat()
                    if hasattr(now_ts, "isoformat")
                    else str(now_ts),
                    "count": current_non_done,
                }
            )

        return {
            "status_distribution": status_distribution,
            "fastest_users": fastest_users,
            "quality_scores": quality_scores,
            "non_done_over_time": non_done_over_time,
        }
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

