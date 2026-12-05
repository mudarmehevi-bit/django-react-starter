import { useEffect } from "react";
import useAuth from "../hooks/useAuth";

const PrivateRoute = ({ children, onRedirectToLogin }) => {
  const { token, getToken } = useAuth();
  const activeToken = token || (typeof getToken === "function" ? getToken() : null);

  useEffect(() => {
    if (!activeToken) {
      if (typeof window !== "undefined" && window.history?.pushState) {
        window.history.pushState({}, "", "/login");
        window.dispatchEvent(new PopStateEvent("popstate"));
      }
      if (typeof onRedirectToLogin === "function") {
        onRedirectToLogin();
      }
    }
  }, [activeToken, onRedirectToLogin]);

  if (!activeToken) {
    return null;
  }

  return children;
};

export default PrivateRoute;