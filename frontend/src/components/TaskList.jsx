import React from "react";

const STATUSES = ["Backlog", "In Progress", "Done"];
const PRIORITIES = ["Low", "Medium", "High"];

export default function TaskList({ tasks, onStatusChange, onPriorityChange }) {
  return (
    <ul>
      {tasks.map((t) => (
        <li key={t.id}>
          <strong>{t.title}</strong>{" "}
          <select
            value={t.status ?? "Backlog"}
            onChange={(e) => onStatusChange?.(t.id, e.target.value)}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>{" "}
          <select
            value={t.priority ?? "Medium"}
            onChange={(e) => onPriorityChange?.(t.id, e.target.value)}
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>{" "}
          — <small>Author: {t.user_name}</small>
        </li>
      ))}
    </ul>
  );
}

