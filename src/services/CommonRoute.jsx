import { Navigate, Outlet } from "react-router";
import { useAppStore } from "@/store";

const CommonRoute = () => {
  const { user, authLoading } = useAppStore();

  if (authLoading) return null;

  if (user?.userRole?.includes("admin")) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

export default CommonRoute;
