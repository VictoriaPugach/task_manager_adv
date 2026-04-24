import React, { useState } from 'react';
import TaskSearch from "./components/TaskSearch";
import TaskInput from './components/TaskInput';
import TaskList from './components/TaskList';
import Spinner from "./components/Spinner";
import './App.scss';
import { useTasks } from "./hooks/useTasks";

function App() {
  const [text, setText] = useState("");
  const [status, setStatus] = useState("Backlog");
  const [priority, setPriority] = useState("Medium");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const {
    tasks,
    setSearch,
    isLoading,
    addTask,
    updateTaskStatus,
    updateTaskPriority,
  } = useTasks(
    import.meta.env.VITE_API_BASE_URL,
  );

  const onAdd = async () => {
    const ok = await addTask(text, status, priority);
    if (ok) setText("");
  };

  const filteredTasks = tasks.filter((t) => {
    if (statusFilter !== "all" && t.status !== statusFilter) return false;
    if (priorityFilter !== "all" && t.priority !== priorityFilter) return false;
    return true;
  });

  return (
    <div className="app">
      <h1>Task Manager</h1>
      
      <TaskSearch
        onSearchChange={(e) => setSearch(e.target.value)}
        statusFilter={statusFilter}
        onStatusFilterChange={(e) => setStatusFilter(e.target.value)}
        priorityFilter={priorityFilter}
        onPriorityFilterChange={(e) => setPriorityFilter(e.target.value)}
      />

      <TaskInput
        text={text}
        status={status}
        priority={priority}
        onTextChange={(e) => setText(e.target.value)}
        onStatusChange={(e) => setStatus(e.target.value)}
        onPriorityChange={(e) => setPriority(e.target.value)}
        onAdd={onAdd}
      />

      {isLoading ? (
        <div className="app__spinner">
          <Spinner />
        </div>
      ) : null}

      <TaskList
        tasks={filteredTasks}
        onStatusChange={updateTaskStatus}
        onPriorityChange={updateTaskPriority}
      />
    </div>
  );
}

export default App;