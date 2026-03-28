import { axiosInstance } from "@/services/axiosService";
import { CLEAR_ALL_NOTIFICATIONS, DELETE_SINGLE_NOTIFICATION, GET_ALL_NOTIFICATIONS, MARK_ALL_NOTIFICATIONS_READ } from "@/routes/backend_endpoints";
import { toast } from "sonner";

export const createNotificationSlice = (set, get) => ({
  notifications: [],
  notificationLoading: false,
  unreadCount: 0,

  fetchAllNotifications: async () => {
    set({ notificationLoading: true });
    try {
      const response = await axiosInstance.get(GET_ALL_NOTIFICATIONS, {
        withCredentials: true,
      });

      if (response.status === 200) {
        const allNotifications = response?.data?.notifications || [];
        set({
          notifications: allNotifications,
          unreadCount: allNotifications.filter((n) => !n.read).length,
          notificationLoading: false,
        });
      }
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
      set({ notificationLoading: false });
    }
  },

  setNotifications: (notifications) => {
    set({
      notifications,
      unreadCount: notifications.filter((n) => !n.read).length,
    });
  },

  setUnreadCount: (count) => {
    set({ unreadCount: count });
  },
  deleteAllNotifications: async () => {
    set({ notificationLoading: true });
    try {
      const response = await axiosInstance.delete(
        CLEAR_ALL_NOTIFICATIONS,
        { withCredentials: true }
      );

      if (response.status === 200) {
        set({
          notifications: [],
          unreadCount: 0,
          notificationLoading: false,
        });
        toast.success(
          response?.data?.message || "All notifications cleared successfully"
        );
      }
    } catch (error) {

      console.error("Failed to clear notifications:", error);
      set({ notificationLoading: false });
      toast.error(
        error?.response?.data?.message || "Failed to clear notifications"
      );
    }
  },

  deleteSingleNotification: async (notificationId) => {
    set({ notificationLoading: true });
    try {
      const response = await axiosInstance.delete(
        `${DELETE_SINGLE_NOTIFICATION}/${notificationId}`,
        { withCredentials: true }
      );

      if (response.status === 200) {
        const updated = get().notifications.filter(
          (n) => n._id !== notificationId
        );

        set({
          notifications: updated,
          unreadCount: updated.filter((n) => !n.read).length,
          notificationLoading: false,
        });
        toast.success(
          response?.data?.message || "Notification deleted successfully"
        );
      }
    } catch (error) {
      console.error("Failed to delete notification:", error);
      set({ notificationLoading: false });
      toast.error(
        error?.response?.data?.message || "Failed to delete notification"
      );
    }
  },
  markAllAsRead: async () => {
    try {
      const response = await axiosInstance.patch(
        MARK_ALL_NOTIFICATIONS_READ,{},
        { withCredentials: true }
      );
      if (response.status === 200) {
        const updated = get().notifications.map((n) => ({
          ...n,
          read: true,
        }));

        set({
          notifications: updated,
          unreadCount: 0,
        });
      }
    } catch (error) {
      console.error("Failed to mark notifications as read:", error);
      toast.error(
        error?.response?.data?.message || "Failed to mark notifications as read"
      );
    }
  },
});
