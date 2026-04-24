import { useEffect, useMemo, useState } from "react";
import { User } from "../types";

export function useUsers(apiBaseUrl?: string) {
  const API_BASE_URL = useMemo(
    () => apiBaseUrl ?? "http://localhost:8000",
    [apiBaseUrl],
  );

  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/users`);
        if (!res.ok) return;
        const data: User[] = await res.json();
        if (!cancelled) setUsers(data);
      } catch (e) {
        console.error(e);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [API_BASE_URL]);

  return { users };
}
