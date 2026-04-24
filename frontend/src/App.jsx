import React, { useState } from 'react';
import SearchInput from './components/SearchInput';
import TaskInput from './components/TaskInput';
import TaskList from './components/TaskList';
import './App.scss';
import { useTasks } from "./hooks/useTasks";

function App() {
  const [text, setText] = useState("");
  const { tasks, setSearch, error, setError, addTask } = useTasks(
    import.meta.env.VITE_API_BASE_URL,
  );

  const onAdd = async () => {
    const ok = await addTask(text);
    if (ok) setText("");
  };

  return (
    <div className="app">
      <h1>Task Manager</h1>
      
      <SearchInput onChange={(e) => setSearch(e.target.value)} />

      <TaskInput
        text={text}
        onTextChange={(e) => setText(e.target.value)}
        onAdd={onAdd}
      />

      {error ? (
        <div className="error" role="alert">
          {error}
          <button className="error__btn" onClick={() => setError("")}>
            OK
          </button>
        </div>
      ) : null}

      <TaskList tasks={tasks} />
    </div>
  );
}

export default App;