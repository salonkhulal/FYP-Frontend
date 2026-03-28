import { createBrowserRouter } from "react-router";

import RootLayout from "../RootLayout";
import Landing from "../pages/Client/Landing";
import Dashboard from "../pages/Admin/Dashboard";

import Home from "../pages/Client/Home";
import Profile from "../pages/Client/Profile";
import HowItWork from "../pages/Client/HowItWork";
import LostItemsPage from "@/pages/Client/LostItem";
import FoundItemsPage from "@/pages/Client/FoundItem";
import ItemReportPage from "@/pages/Client/ItemReport";
import ItemDetailsPage from "@/pages/Client/ItemDetailsPage";
import ChatPage from "@/pages/Client/ChatPage";


import LogIn from "../pages/LogIn";
import SignUp from "../pages/SignUp";
import RegisterTokenVerification from "@/pages/RegisterTokenVerification";
import EmailPage from "@/pages/Email";
import ResetPassword from "@/pages/ResetPassword";

import MainDashboard from "@/pages/Admin/MainDashboard";
import AllUsers from "@/pages/Admin/AllUsers";
import LostReports from "@/pages/Admin/LostReports";
import FoundReports from "@/pages/Admin/FoundReports";

import PublicRoute from "@/services/PublicRoute";
import UserRoute from "@/services/UserRoute";
import AdminRoute from "@/services/AdminRoute";
import CommonRoute from "@/services/CommonRoute";
import NotFoundPage from "@/pages/NotfoundPage";

const router = createBrowserRouter([
  {
    path: "/",
    element: <RootLayout />,
    children: [
      {
        element: <PublicRoute />,
        children: [
          { path: "login", element: <LogIn /> },
          { path: "signup", element: <SignUp /> },
          { path: "verify-register", element: <RegisterTokenVerification /> },
          { path: "reset-email-verify", element: <EmailPage /> },
          { path: "reset-password/:token", element: <ResetPassword /> },
        ],
      },
      {
        element: <Landing />,
        children: [
          {
            element: <CommonRoute />,
            children: [
              { index: true, element: <Home /> },
              { path: "howitworks", element: <HowItWork /> },
            ],
          }
        ],
      },
      {
        element: <Landing />,  
        children: [
          {
            element: <UserRoute />,
            children: [
              { path: "profile", element: <Profile /> },
              { path: "lost", element: <LostItemsPage /> },
              { path: "found", element: <FoundItemsPage /> },
              { path: "report-item/:type", element: <ItemReportPage /> },
              { path: "item-details/:id", element: <ItemDetailsPage /> },
              { path: "chat", element: <ChatPage /> },
            ],
          },
        ],
      },

      {
        path: "dashboard",
        element: <AdminRoute />,
        children: [
          {
            element: <Dashboard />, 
            children: [
              { index: true, element: <MainDashboard /> },
              { path: "users", element: <AllUsers /> },
              { path: "lost-reports", element: <LostReports /> },
              { path: "found-reports", element: <FoundReports /> },
            ],
          },
        ],
      },
    ],
  },
  {
    path: "*",
    element:<NotFoundPage/>
  }
]);

export default router;
