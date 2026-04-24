import React, { useState } from "react";
import TaskSearch from "../components/TaskSearch";
import TaskInput from "../components/TaskInput";
import TaskList from "../components/TaskList";
import Spinner from "../components/Spinner";
import UserSelect from "../components/UserSelect";
import { useTasks } from "../hooks/useTasks";
import { useUsers } from "../hooks/useUsers";
import { TaskStatus, TaskPriority } from "../types";
import "./MainPage.scss";

export default function MainPage() {
  const [text, setText] = useState<string>("");
  const [status, setStatus] = useState<TaskStatus>("Backlog");
  const [priority, setPriority] = useState<TaskPriority>("Medium");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [currentUserId, setCurrentUserId] = useState<number>(1);

  const {
    tasks,
    setSearch,
    isLoading,
    addTask,
    updateTaskStatus,
    updateTaskPriority,
    deleteTask,
  } = useTasks(import.meta.env.VITE_API_BASE_URL);

  const { users } = useUsers(import.meta.env.VITE_API_BASE_URL);

  const onAdd = async () => {
    const ok = await addTask(text, status, priority, currentUserId);
    if (ok) setText("");
  };

  const filteredTasks = tasks.filter((t) => {
    if (statusFilter !== "all" && t.status !== statusFilter) return false;
    if (priorityFilter !== "all" && t.priority !== priorityFilter) return false;
    return true;
  });

  return (
    <div className="mainPage">
      <div className="mainPage__column">
        <UserSelect
          users={users}
          currentUserId={currentUserId}
          onChange={(e) => setCurrentUserId(Number(e.target.value))}
        />

        <div className="mainPage__searchWrap">
          <TaskSearch
            onSearchChange={(e) => setSearch(e.target.value)}
            statusFilter={statusFilter}
            onStatusFilterChange={(e) => setStatusFilter(e.target.value)}
            priorityFilter={priorityFilter}
            onPriorityFilterChange={(e) => setPriorityFilter(e.target.value)}
          />
        </div>

        <p className="mainPage__addLead">Новая задача</p>
        <TaskInput
          text={text}
          status={status}
          priority={priority}
          onTextChange={(e) => setText(e.target.value)}
          onStatusChange={(e) => setStatus(e.target.value as TaskStatus)}
          onPriorityChange={(e) => setPriority(e.target.value as TaskPriority)}
          onAdd={onAdd}
        />

        {isLoading ? (
          <div className="mainPage__spinner">
            <Spinner />
          </div>
        ) : null}

        {!isLoading && filteredTasks.length === 0 ? (
          <p className="mainPage__empty">Список задач пуст.</p>
        ) : !isLoading ? (
          <TaskList
            tasks={filteredTasks}
            apiBaseUrl={import.meta.env.VITE_API_BASE_URL}
            onStatusChange={(taskId: number, nextStatus: TaskStatus) =>
              updateTaskStatus(taskId, nextStatus, currentUserId)
            }
            onPriorityChange={(taskId: number, nextPriority: TaskPriority) =>
              updateTaskPriority(taskId, nextPriority, currentUserId)
            }
            onDelete={deleteTask}
          />
        ) : null}
      </div>
    </div>
  );
}
