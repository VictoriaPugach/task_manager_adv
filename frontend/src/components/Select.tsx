import React from "react";
import { SelectOption } from "../types";

type Props = {
  value: string;
  onChange: React.ChangeEventHandler<HTMLSelectElement>;
  options: SelectOption[];
  className?: string;
};

export default function Select({ value, onChange, options, className }: Props) {
  return (
    <select
      className={["formSelect", className].filter(Boolean).join(" ")}
      value={value}
      onChange={onChange}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}
