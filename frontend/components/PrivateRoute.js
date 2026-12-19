import { useEffect } from "react";
import { useRouter } from "next/router";
import { useAuth } from "../context/AuthContext";

export default function PrivateRoute({ children }) {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      const next = encodeURIComponent(router.asPath || "/");
      router.replace(`/login?next=${next}`);
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading) {
    return <div className="p-6 text-sm text-gray-500">Checking session...</div>;
  }

  if (!isAuthenticated) {
    return null;
  }

  return children;
}
