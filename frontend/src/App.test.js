import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import booksReducer from "./store/booksSlice";
import App from "./App";
import { authFetch, getToken, setToken } from "./authService";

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

describe("App component with AuthContext and PrivateRoute", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    getToken.mockReturnValue(null);
    window.history.pushState({}, "", "/");
    global.fetch = jest.fn();
  });

  test("redirects unauthenticated /books access to /login and hides protected books list", async () => {
    window.history.pushState({}, "", "/books");
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ message: "Hello, World! Served from Django REST API.", status: "ok" }),
    });

    renderWithStore();

    expect(await screen.findByText(/Hello, World!/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /log in/i })).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: /books list/i })).not.toBeInTheDocument();
    expect(window.location.pathname).toBe("/login");
  });

  test("displays books list and Load More button when authenticated", async () => {
    getToken.mockReturnValue("valid-jwt-token");
    authFetch.mockImplementation((url) => {
      if (url.includes("/api/books/")) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            count: 2,
            total_pages: 2,
            current_page: 1,
            next: "http://127.0.0.1:8000/api/books/?page=2",
            results: [{ id: 1, title: "Clean Code", author: "Robert C. Martin" }],
          }),
        });
      }
      return Promise.resolve({ ok: true, json: async () => ({ username: "admin" }) });
    });

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ message: "Hello, World! Served from Django REST API.", status: "ok" }),
    });

    renderWithStore();

    expect(await screen.findByText(/Clean Code/i)).toBeInTheDocument();
    expect(await screen.findByText(/Page 1 of 2/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /load more/i })).toBeInTheDocument();
  });

  test("submits login form and stores token on valid credentials", async () => {
    global.fetch
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ message: "Hello, World! Served from Django REST API.", status: "ok" }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ access: "mock-jwt-token", user: { username: "admin" } }),
      });

    renderWithStore();

    fireEvent.change(screen.getByLabelText(/username/i), { target: { value: "admin" } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: "secret123" } });
    fireEvent.click(screen.getByRole("button", { name: /log in/i }));

    await waitFor(() => {
      expect(setToken).toHaveBeenCalledWith("mock-jwt-token");
    });
  });
});