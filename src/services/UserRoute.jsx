import { Navigate, Outlet } from "react-router";
import { useAppStore } from "@/store";
import AppSkeleton from "@/components/Skeleton";

const UserRoute = () => {
 const { user, loading } = useAppStore();

  if (loading) return <AppSkeleton />;

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.userRole?.includes("admin")) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

export default UserRoute;
