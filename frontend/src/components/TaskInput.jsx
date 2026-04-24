import React from "react";
import "./TaskInput.scss";

export default function TaskInput({ text, onTextChange, onAdd }) {
  return (
    <div className="taskInput">
      <input value={text} onChange={onTextChange} placeholder="New task title" />
      <button onClick={onAdd}>Add Task</button>
    </div>
  );
}

