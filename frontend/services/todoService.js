import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL
    ? `${process.env.NEXT_PUBLIC_API_URL}/api/todos/`
    : "http://127.0.0.1:8000/api/todos/",
});

export const getTodos = () => api.get("");
export const createTodo = (data) => api.post("", data);
export const updateTodo = (id, data) => api.patch(`${id}/`, data);
export const deleteTodo = (id) => api.delete(`${id}/`);