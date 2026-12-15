import React, { useCallback, useEffect, useState } from "react";
import TodoForm from "../components/TodoForm";
import TodoList from "../components/TodoList";
import {
  createTodo,
  deleteTodo,
  getTodos,
  updateTodo,
} from "../services/todoService";

export default function TodosPage() {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadTodos = useCallback(async () => {
    try {
      setError("");
      const res = await getTodos();
      const items = Array.isArray(res.data) ? res.data : res.data.results || [];
      setTodos(items);
    } catch (err) {
      setError("Failed to load todos from the API.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTodos();
  }, [loadTodos]);

  const handleAdd = async (payload) => {
    const res = await createTodo(payload);
    setTodos((prev) => [res.data, ...prev]);
  };

  const handleToggle = async (todo) => {
    const res = await updateTodo(todo.id, { completed: !todo.completed });
    setTodos((prev) => prev.map((item) => (item.id === todo.id ? res.data : item)));
  };

  const handleUpdate = async (id, payload) => {
    const res = await updateTodo(id, payload);
    setTodos((prev) => prev.map((item) => (item.id === id ? res.data : item)));
  };

  const handleDelete = async (id) => {
    await deleteTodo(id);
    setTodos((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <main className="max-w-xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Todo CRUD</h1>
      {error && <p className="text-red-600 mb-3">{error}</p>}
      <TodoForm onAdd={handleAdd} />
      {loading ? (
        <p>Loading todos...</p>
      ) : (
        <TodoList
          todos={todos}
          onToggle={handleToggle}
          onUpdate={handleUpdate}
          onDelete={handleDelete}
        />
      )}
    </main>
  );
}