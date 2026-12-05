import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import booksReducer from "./store/booksSlice";
import App from "./App";
import { authFetch, getToken, setToken } from "./authService";

jest.mock(
  "react-router-dom",
  () => {
    const React = require("react");
    const RouterContext = React.createContext({
      pathname: "/",
      navigate: jest.fn(),
    });

    const BrowserRouter = ({ children }) => {
      const [pathname, setPathname] = React.useState(
        typeof window !== "undefined" ? window.location.pathname || "/" : "/"
      );

      React.useEffect(() => {
        const onPopState = () => setPathname(window.location.pathname || "/");
        window.addEventListener("popstate", onPopState);
        return () => window.removeEventListener("popstate", onPopState);
      }, []);

      const navigate = React.useCallback((to, { replace = false } = {}) => {
        if (typeof window !== "undefined" && window.history) {
          if (replace) {
            window.history.replaceState({}, "", to);
          } else {
            window.history.pushState({}, "", to);
          }
          window.dispatchEvent(new PopStateEvent("popstate"));
        }
        setPathname(to);
      }, []);

      return (
        <RouterContext.Provider value={{ pathname, navigate }}>
          {children}
        </RouterContext.Provider>
      );
    };

    const Routes = ({ children }) => {
      const { pathname } = React.useContext(RouterContext);
      const childArray = React.Children.toArray(children);
      let matched = null;
      let fallback = null;

      for (const child of childArray) {
        if (!React.isValidElement(child)) continue;
        const { path, element } = child.props;
        if (path === "*") {
          fallback = element;
        } else if (path === pathname) {
          matched = element;
          break;
        }
      }

      return matched || fallback || null;
    };

    const Route = () => null;

    const Navigate = ({ to, replace = false }) => {
      const { navigate } = React.useContext(RouterContext);
      React.useEffect(() => {
        navigate(to, { replace });
      }, [to, replace, navigate]);
      return null;
    };

    const Link = ({ to, children, ...rest }) => {
      const { navigate } = React.useContext(RouterContext);
      return (
        <a
          href={to}
          onClick={(e) => {
            e.preventDefault();
            navigate(to);
          }}
          {...rest}
        >
          {children}
        </a>
      );
    };

    const useNavigate = () => {
      const { navigate } = React.useContext(RouterContext);
      return navigate;
    };

    const useLocation = () => {
      const { pathname } = React.useContext(RouterContext);
      return { pathname };
    };

    return {
      BrowserRouter,
      Routes,
      Route,
      Navigate,
      Link,
      useNavigate,
      useLocation,
    };
  },
  { virtual: true }
);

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

describe("App component with AuthContext, React Router, and PrivateRoute", () => {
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
    window.history.pushState({}, "", "/login");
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