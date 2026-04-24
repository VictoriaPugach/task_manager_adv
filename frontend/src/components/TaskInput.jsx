import React from "react";

export default function TaskInput({ text, onTextChange, onAdd }) {
  return (
    <div style={{ marginBottom: "20px" }}>
      <input value={text} onChange={onTextChange} placeholder="New task title" />
      <button onClick={onAdd}>Add Task</button>
    </div>
  );
}

