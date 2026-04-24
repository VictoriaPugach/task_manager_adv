import React, { useState } from 'react';
import SearchInput from './components/SearchInput';
import TaskInput from './components/TaskInput';
import TaskList from './components/TaskList';
import Spinner from "./components/Spinner";
import './App.scss';
import { useTasks } from "./hooks/useTasks";

function App() {
  const [text, setText] = useState("");
  const [status, setStatus] = useState("Backlog");
  const [priority, setPriority] = useState("Medium");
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

  return (
    <div className="app">
      <h1>Task Manager</h1>
      
      <SearchInput onChange={(e) => setSearch(e.target.value)} />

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
        <div style={{ marginTop: 12 }}>
          <Spinner />
        </div>
      ) : null}

      <TaskList
        tasks={tasks}
        onStatusChange={updateTaskStatus}
        onPriorityChange={updateTaskPriority}
      />
    </div>
  );
}

export default App;