export type TaskStatus = "Backlog" | "In Progress" | "Done";
export type TaskPriority = "Low" | "Medium" | "High";

export interface Task {
  id: number;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  user_name: string;
  user_id: number;
  created_at: string;
}

export interface TaskStatusChangeEntry {
  old_value: string | null;
  new_value: string;
  changed_at: string;
  changed_by_name: string;
}

export interface TaskDetailsResponse {
  created_at: string | null;
  created_by_name: string;
  status_changes: TaskStatusChangeEntry[];
}

export interface User {
  id: number;
  name: string;
}

export interface SelectOption {
  value: string;
  label: string;
}
