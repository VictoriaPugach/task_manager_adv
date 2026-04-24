import React from "react";
import "./SearchInput.scss";

export default function SearchInput({ onChange }) {
  return (
    <div className="searchInput">
      <input placeholder="Search tasks..." onChange={onChange} />
    </div>
  );
}

