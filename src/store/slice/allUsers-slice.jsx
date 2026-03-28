import {
    GET_ALL_USERS,
} from "@/routes/backend_endpoints";
import { axiosInstance } from "@/services/axiosService";

export const createUserSlice = (set, get) => ({
  users: [],
  userLoading: false,

  fetchAllUsers: async () => {
    set({ userLoading: true });
    try {
      const response = await axiosInstance.get(GET_ALL_USERS, {
        withCredentials: true,
      });
      // console.log("All Users Response:", response);

      if (response.status === 200) {
        set({
          users: response?.data?.users || [],
          userLoading: false,
        });
      }
    } catch (error) {
      console.error(error);
    //   toast.error(
    //     error?.response?.data?.message || "Failed to fetch users"
    //   );
    } finally {
      set({ userLoading: false });
    }
  },
});
