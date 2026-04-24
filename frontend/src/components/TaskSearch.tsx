import React from "react";
import SearchInput from "./SearchInput";
import Select from "./Select";
import { SelectOption } from "../types";
import "./TaskSearch.scss";

function priFilterClass(v: string): string | undefined {
  if (v === "Low") return "formSelect--pri-low";
  if (v === "Medium") return "formSelect--pri-med";
  if (v === "High") return "formSelect--pri-high";
  return undefined;
}

const STATUS_OPTIONS: SelectOption[] = [
  { value: "all", label: "All statuses" },
  { value: "Backlog", label: "Backlog" },
  { value: "In Progress", label: "In Progress" },
  { value: "Done", label: "Done" },
];

const PRIORITY_OPTIONS: SelectOption[] = [
  { value: "all", label: "All priorities" },
  { value: "Low", label: "Low" },
  { value: "Medium", label: "Medium" },
  { value: "High", label: "High" },
];

interface TaskSearchProps {
  onSearchChange: React.ChangeEventHandler<HTMLInputElement>;
  statusFilter: string;
  onStatusFilterChange: React.ChangeEventHandler<HTMLSelectElement>;
  priorityFilter: string;
  onPriorityFilterChange: React.ChangeEventHandler<HTMLSelectElement>;
}

export default function TaskSearch({
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  priorityFilter,
  onPriorityFilterChange,
}: TaskSearchProps) {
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
          className={priFilterClass(priorityFilter)}
        />
      </div>
    </div>
  );
}
