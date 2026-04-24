import React from "react";
import "./SearchInput.scss";

interface SearchInputProps {
  onChange: React.ChangeEventHandler<HTMLInputElement>;
}

export default function SearchInput({ onChange }: SearchInputProps) {
  return (
    <div className="searchInput">
      <input placeholder="Search tasks..." onChange={onChange} />
    </div>
  );
}
