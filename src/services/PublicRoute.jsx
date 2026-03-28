import { Navigate, Outlet } from "react-router";
import { useAppStore } from "@/store";
import AppSkeleton from "@/components/Skeleton";


const PublicRoute = () => {
  const { user, loading } = useAppStore();

  if (loading) return <AppSkeleton />;

  if (user?.userRole?.includes("admin")) {
    return <Navigate to="/dashboard" replace />;
  }

  if (user) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export default PublicRoute;
