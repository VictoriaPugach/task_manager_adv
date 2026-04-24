import { useEffect, useMemo, useState } from "react";

export function useTasks(apiBaseUrl) {
  const API_BASE_URL = useMemo(
    () => apiBaseUrl ?? "http://localhost:8000",
    [apiBaseUrl],
  );

  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const SEARCH_DEBOUNCE_MS = 300;
  const STARTUP_RETRY_MS = 800;

  const fetchJson = async (url, options) => {
    const res = await fetch(url, options);
    if (!res.ok) {
      const message = await res.text().catch(() => "");
      throw new Error(message || `Request failed (${res.status})`);
    }
    return res.json();
  };

  useEffect(() => {
    let cancelled = false;
    let retryId = null;

    const run = async () => {
      try {
        const data = await fetchJson(
          `${API_BASE_URL}/tasks?search=${encodeURIComponent(search)}`,
        );
        if (!cancelled) setTasks(data);
        if (!cancelled) setIsLoading(false); 
      } catch (e) {
        console.error(e);
        if (!cancelled && isLoading) {
          retryId = setTimeout(run, STARTUP_RETRY_MS);
        }
      }
    };

    const timeoutId = setTimeout(run, SEARCH_DEBOUNCE_MS);

    return () => {
      clearTimeout(timeoutId);
      if (retryId) clearTimeout(retryId);
      cancelled = true;
    };
  }, [API_BASE_URL, search, isLoading]);

  const addTask = async (
    title,
    status = "Backlog",
    priority = "Medium",
    userId = 1,
  ) => {
    try {
      const normalizedTitle = String(title ?? "").trim().slice(0, 255);
      if (!normalizedTitle) return false;

      await fetchJson(`${API_BASE_URL}/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: normalizedTitle,
          status,
          priority,
          user_id: userId,
        }),
      });
      const data = await fetchJson(`${API_BASE_URL}/tasks`);
      setTasks(data);
      return true;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const updateTaskStatus = async (taskId, status, userId = 1) => {
    try {
      await fetchJson(`${API_BASE_URL}/tasks/${taskId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, user_id: userId }),
      });
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, status } : t)),
      );
      return true;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const updateTaskPriority = async (taskId, priority, userId = 1) => {
    try {
      await fetchJson(`${API_BASE_URL}/tasks/${taskId}/priority`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ priority, user_id: userId }),
      });
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, priority } : t)),
      );
      return true;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const deleteTask = async (taskId) => {
    try {
      await fetchJson(`${API_BASE_URL}/tasks/${taskId}`, {
        method: "DELETE",
      });
      const data = await fetchJson(
        `${API_BASE_URL}/tasks?search=${encodeURIComponent(search)}`,
      );
      setTasks(data);
      return true;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  return {
    tasks,
    search,
    setSearch,
    isLoading,
    addTask,
    updateTaskStatus,
    updateTaskPriority,
    deleteTask,
  };
}

