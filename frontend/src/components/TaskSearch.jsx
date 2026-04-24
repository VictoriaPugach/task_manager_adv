import React from "react";
import SearchInput from "./SearchInput";
import Select from "./Select";
import "./TaskSearch.scss";

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "Backlog", label: "Backlog" },
  { value: "In Progress", label: "In Progress" },
  { value: "Done", label: "Done" },
];

const PRIORITY_OPTIONS = [
  { value: "all", label: "All priorities" },
  { value: "Low", label: "Low" },
  { value: "Medium", label: "Medium" },
  { value: "High", label: "High" },
];

export default function TaskSearch({
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  priorityFilter,
  onPriorityFilterChange,
}) {
  return (
    <div className="taskSearch">
      <div className="taskSearch__title">Поиск по задачам</div>
      <div className="taskSearch__row">
        <SearchInput onChange={onSearchChange} />
        <Select
          value={statusFilter}
          onChange={onStatusFilterChange}
          options={STATUS_OPTIONS}
        />
        <Select
          value={priorityFilter}
          onChange={onPriorityFilterChange}
          options={PRIORITY_OPTIONS}
        />
      </div>
    </div>
  );
}

