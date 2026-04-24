import { useEffect, useMemo, useState } from "react";

export function useTasks(apiBaseUrl) {
  const API_BASE_URL = useMemo(
    () => apiBaseUrl ?? "http://localhost:8000",
    [apiBaseUrl],
  );

  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const SEARCH_DEBOUNCE_MS = 300;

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
    const timeoutId = setTimeout(() => {
      (async () => {
        try {
          setError("");
          const data = await fetchJson(
            `${API_BASE_URL}/tasks?search=${encodeURIComponent(search)}`,
          );
          if (!cancelled) setTasks(data);
        } catch (e) {
          if (!cancelled) setError(e?.message || "Something went wrong");
        }
      })();
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      clearTimeout(timeoutId);
      cancelled = true;
    };
  }, [API_BASE_URL, search]);

  const addTask = async (title) => {
    try {
      setError("");
      await fetchJson(`${API_BASE_URL}/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, user_id: 1 }),
      });
      const data = await fetchJson(`${API_BASE_URL}/tasks`);
      setTasks(data);
      return true;
    } catch (e) {
      setError(e?.message || "Something went wrong");
      return false;
    }
  };

  return { tasks, search, setSearch, error, setError, addTask };
}

