import React, { useState, useEffect } from 'react';
import SearchInput from './components/SearchInput';
import TaskInput from './components/TaskInput';
import TaskList from './components/TaskList';

function App() {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";
  const [tasks, setTasks] = useState([]);
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch(`${API_BASE_URL}/tasks?search=${search}`)
      .then(res => res.json())
      .then(data => setTasks(data));
  }, [search]); 

  const addTask = async () => {
    await fetch(`${API_BASE_URL}/tasks`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({ title: text, user_id: 1 })
    });
    setText(""); 
    const res = await fetch(`${API_BASE_URL}/tasks`);
    const data = await res.json();
    setTasks(data);
  };

  return (
    <div style={{ padding: '40px', fontFamily: 'sans-serif' }}>
      <h1>Task Manager</h1>
      
      <SearchInput onChange={(e) => setSearch(e.target.value)} />

      <TaskInput
        text={text}
        onTextChange={(e) => setText(e.target.value)}
        onAdd={addTask}
      />

      <TaskList tasks={tasks} />
    </div>
  );
}

export default App;