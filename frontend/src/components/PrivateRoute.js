import { Navigate, useLocation } from "react-router-dom";
import useAuth from "../hooks/useAuth";

const PrivateRoute = ({ children }) => {
  const { token, getToken } = useAuth();
  const location = useLocation();
  const activeToken = token || (typeof getToken === "function" ? getToken() : null);

  if (!activeToken) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

export default PrivateRoute;