import { axiosInstance } from "@/services/axiosService";
import {
  GET_USER_ROOMS,
  DELETE_SINGLE_ROOM,
} from "@/routes/backend_endpoints";
import { toast } from "sonner";

export const createRoomSlice = (set, get) => ({
  rooms: [],
  roomLoading: false,

  fetchUserRooms: async (userId) => {
    if (!userId) return;

    set({ roomLoading: true });

    try {
      const response = await axiosInstance.get(
        `${GET_USER_ROOMS}/${userId}`,
        { withCredentials: true }
      );

      if (response.status === 200) {
        set({
          rooms: response.data.rooms || [],
          roomLoading: false,
        });
      }
    } catch (error) {
      console.error("Failed to fetch user rooms:", error);
      set({ roomLoading: false });
    }
  },

  deleteSingleRoom: async (roomId) => {
    if (!roomId) return;

    try {
      const response = await axiosInstance.delete(
        `${DELETE_SINGLE_ROOM}/${roomId}`,
        { withCredentials: true }
      );

      if (response.status === 200) {
        const updatedRooms = get().rooms.filter(
          (room) => room._id !== roomId
        );

        set({ rooms: updatedRooms });
        toast.success(
          response?.data?.message || "Room deleted successfully."
        );
      }
    } catch (error) {
      console.error("Failed to delete room:", error);
      toast.error(
        error?.response?.data?.message || "Error deleting room."
      );
    }
  },
  updateRoomLastMessage: (roomId, lastMessage) => {
  set((state) => ({
    rooms: state.rooms.map((room) =>
      room._id === roomId
        ? {
            ...room,
            lastMessage: lastMessage,
            updatedAt: new Date().toISOString()
          }
        : room
    ),
  }));
},

  clearRooms: () => {
    set({ rooms: [] });
  },
});
