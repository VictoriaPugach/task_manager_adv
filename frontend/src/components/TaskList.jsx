import React from "react";
import "./TaskList.scss";

const STATUSES = ["Backlog", "In Progress", "Done"];
const PRIORITIES = ["Low", "Medium", "High"];

export default function TaskList({
  tasks,
  onStatusChange,
  onPriorityChange,
  onDelete,
}) {
  const handleDelete = (t) => {
    const ok = window.confirm(`Удалить задачу «${t.title}»?`);
    if (ok) onDelete?.(t.id);
  };

  return (
    <ul className="taskList">
      {tasks.map((t) => (
        <li key={t.id} className="taskList__item">
          <div className="taskList__main">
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
          </div>
          <button
            type="button"
            className="taskList__delete"
            title="Удалить"
            aria-label="Удалить задачу"
            onClick={() => handleDelete(t)}
          >
            ×
          </button>
        </li>
      ))}
    </ul>
  );
}
