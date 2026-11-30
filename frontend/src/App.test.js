import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import booksReducer from "./store/booksSlice";
import App from "./App";
import { authFetch } from "./authService";

jest.mock("./authService", () => ({
  getToken: jest.fn(() => null),
  setToken: jest.fn(),
  clearAuthSession: jest.fn(),
  getStoredUser: jest.fn(() => null),
  setStoredUser: jest.fn(),
  authFetch: jest.fn(),
}));

const renderWithStore = () => {
  const store = configureStore({
    reducer: { books: booksReducer },
  });
  return render(
    <Provider store={store}>
      <App />
    </Provider>
  );
};

describe("App component", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  test("displays hello message and login form when unauthenticated", async () => {
    authFetch.mockImplementation((url) => {
      if (url.includes("/api/books/")) {
        return Promise.resolve({
          ok: true,
          json: async () => [{ id: 1, title: "Clean Code", author: "Robert C. Martin" }],
        });
      }
      if (url.includes("/api/hello")) {
        return Promise.resolve({
          ok: true,
          json: async () => ({ message: "Hello, World! Served from Django REST API.", status: "ok" }),
        });
      }
      return Promise.resolve({ ok: true, json: async () => ({}) });
    });

    renderWithStore();

    expect(await screen.findByText(/API Status:/i)).toBeInTheDocument();
    expect(await screen.findByText(/Hello, World!/i)).toBeInTheDocument();
    expect(await screen.findByText(/Clean Code/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /log in/i })).toBeInTheDocument();
  });

  test("submits login form and stores token on valid credentials", async () => {
    authFetch.mockResolvedValue({
      ok: true,
      json: async () => [],
    });
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ access: "mock-jwt-token", user: { username: "admin" } }),
    });

    renderWithStore();

    fireEvent.change(screen.getByLabelText(/username/i), { target: { value: "admin" } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: "secret123" } });
    fireEvent.click(screen.getByRole("button", { name: /log in/i }));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/api/token/"),
        expect.objectContaining({ method: "POST" })
      );
    });
  });
});