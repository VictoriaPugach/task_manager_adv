import React from "react";
import Select from "./Select";
import { User, SelectOption } from "../types";
import "./UserSelect.scss";

const FALLBACK_USERS: SelectOption[] = [
  { value: "1", label: "Admin" },
  { value: "2", label: "Developer" },
  { value: "3", label: "Manager" },
];

interface UserSelectProps {
  users: User[];
  currentUserId: number;
  onChange: React.ChangeEventHandler<HTMLSelectElement>;
}

export default function UserSelect({ users, currentUserId, onChange }: UserSelectProps) {
  const options: SelectOption[] =
    users?.length > 0
      ? users.map((u) => ({ value: String(u.id), label: u.name }))
      : FALLBACK_USERS;

  return (
    <div className="userSelect">
      <div className="userSelect__label">Current user</div>
      <Select value={String(currentUserId)} onChange={onChange} options={options} />
    </div>
  );
}
