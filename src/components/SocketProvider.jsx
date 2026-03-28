import { useAppStore } from "@/store/index.jsx";
import { createContext, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";

const SocketContext = createContext(null);

export const useSocket = () => useContext(SocketContext);

export default function SocketProvider({ children }) {
  const [socket, setSocket] = useState(null);
  const { user, notifications, setNotifications, setUnreadCount } = useAppStore();
  // console.log(user)

  useEffect(() => {
    if (!user?._id || socket) return;

    const newSocket = io(import.meta.env.VITE_SERVER_URL, {
      withCredentials: true,
      query: { userId: user._id },
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1200,
    });

    setSocket(newSocket);

    newSocket.on("connect", () => {
      console.log("Socket connected:", newSocket.id);
    });

    newSocket.on("notification", (notification) => {
      setNotifications([...notifications, notification]);
      setUnreadCount([...notifications, notification].filter((n) => !n.read).length);
    });

    newSocket.on("disconnect", () => {
      console.log("Socket disconnected");
    });

    newSocket.on("connect_error", (err) => {
      console.error("Socket connection error:", err);
    });

    return () => {
      newSocket.disconnect();
      setSocket(null);
    };
  }, [user?._id]);

  return <SocketContext.Provider value={{ socket }}>{children}</SocketContext.Provider>;
}
