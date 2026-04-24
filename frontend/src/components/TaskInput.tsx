import React from "react";
import { TaskStatus, TaskPriority } from "../types";
import "./TaskInput.scss";

const STATUSES: TaskStatus[] = ["Backlog", "In Progress", "Done"];
const PRIORITIES: TaskPriority[] = ["Low", "Medium", "High"];

interface TaskInputProps {
  text: string;
  status: TaskStatus;
  priority: TaskPriority;
  onTextChange: React.ChangeEventHandler<HTMLInputElement>;
  onStatusChange: React.ChangeEventHandler<HTMLSelectElement>;
  onPriorityChange: React.ChangeEventHandler<HTMLSelectElement>;
  onAdd: () => void;
}

const priClass = (p: TaskPriority) =>
  p === "Low" ? "formSelect--pri-low" : p === "Medium" ? "formSelect--pri-med" : "formSelect--pri-high";

export default function TaskInput({
  text,
  status,
  priority,
  onTextChange,
  onStatusChange,
  onPriorityChange,
  onAdd,
}: TaskInputProps) {
  return (
    <div className="taskInput">
      <input value={text} onChange={onTextChange} placeholder="New task title" />
      <select className="formSelect" value={status} onChange={onStatusChange}>
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
      <select
        className={`formSelect ${priClass(priority)}`}
        value={priority}
        onChange={onPriorityChange}
      >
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
