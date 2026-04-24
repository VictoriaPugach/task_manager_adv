import React from "react";
import "./TaskInput.scss";

const STATUSES = ["Backlog", "In Progress", "Done"];
const PRIORITIES = ["Low", "Medium", "High"];

export default function TaskInput({
  text,
  status,
  priority,
  onTextChange,
  onStatusChange,
  onPriorityChange,
  onAdd,
}) {
  return (
    <div className="taskInput">
      <input value={text} onChange={onTextChange} placeholder="New task title" />
      <select value={status} onChange={onStatusChange}>
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
      <select value={priority} onChange={onPriorityChange}>
        {PRIORITIES.map((p) => (
          <option key={p} value={p}>
            {p}
          </option>
        ))}
      </select>
      <button onClick={onAdd}>Add Task</button>
    </div>
  );
}

