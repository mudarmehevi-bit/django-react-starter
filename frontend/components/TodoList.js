import React, { useState } from "react";
import EditTodo from "./EditTodo";

export default function TodoList({ todos, onToggle, onUpdate, onDelete }) {
  const [editingId, setEditingId] = useState(null);

  if (!todos.length) {
    return <p className="text-gray-500">No todos yet. Add one above.</p>;
  }

  return (
    <ul className="space-y-2">
      {todos.map((todo) => (
        <li
          key={todo.id}
          className="flex items-center justify-between border rounded px-3 py-2 gap-2"
        >
          {editingId === todo.id ? (
            <EditTodo
              todo={todo}
              onSave={async (id, payload) => {
                await onUpdate(id, payload);
                setEditingId(null);
              }}
              onCancel={() => setEditingId(null)}
            />
          ) : (
            <>
              <label className="flex items-center gap-2 flex-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(todo.completed)}
                  onChange={() => onToggle(todo)}
                />
                <span className={todo.completed ? "line-through text-gray-400" : ""}>
                  {todo.title}
                </span>
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setEditingId(todo.id)}
                  className="bg-amber-500 text-white px-2.5 py-1 rounded text-sm"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(todo.id)}
                  className="bg-red-600 text-white px-2.5 py-1 rounded text-sm"
                >
                  Delete
                </button>
              </div>
            </>
          )}
        </li>
      ))}
    </ul>
  );
}