import React, { useState } from "react";

export default function EditTodo({ todo, onSave, onCancel }) {
  const [title, setTitle] = useState(todo.title);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    setSaving(true);
    try {
      await onSave(todo.id, { title: trimmed });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="flex gap-2 flex-1">
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="border rounded px-2 py-1 flex-1 text-black"
        disabled={saving}
      />
      <button
        type="submit"
        disabled={saving}
        className="bg-green-600 text-white px-3 py-1 rounded"
      >
        Save
      </button>
      <button
        type="button"
        onClick={onCancel}
        className="bg-gray-300 text-black px-3 py-1 rounded"
      >
        Cancel
      </button>
    </form>
  );
}