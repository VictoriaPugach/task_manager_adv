import React from "react";

export default function SearchInput({ onChange }) {
  return (
    <div style={{ marginBottom: "20px" }}>
      <input placeholder="Search tasks..." onChange={onChange} />
    </div>
  );
}

