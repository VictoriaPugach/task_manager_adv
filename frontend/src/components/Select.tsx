import React from "react";
import { SelectOption } from "../types";

interface SelectProps {
  value: string;
  onChange: React.ChangeEventHandler<HTMLSelectElement>;
  options: SelectOption[];
}

export default function Select({ value, onChange, options }: SelectProps) {
  return (
    <select value={value} onChange={onChange}>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}
