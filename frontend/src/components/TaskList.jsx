import React from "react";

export default function TaskList({ tasks }) {
  return (
    <ul>
      {tasks.map((t) => (
        <li key={t.id}>
          <strong>{t.title}</strong> — <small>Author: {t.user_name}</small>
        </li>
      ))}
    </ul>
  );
}

