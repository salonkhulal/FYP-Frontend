import {
  GET_ALL_MATCHES,
  DELETE_SINGLE_MATCH,
} from "@/routes/backend_endpoints";
import { axiosInstance } from "@/services/axiosService";
import { toast } from "sonner";

export const createMatchSlice = (set, get) => ({
  matches: [],
  matchLoading: false,

  fetchAllMatches: async () => {
    set({ matchLoading: true });
    try {
      const response = await axiosInstance.get(GET_ALL_MATCHES, {
        withCredentials: true,
      });

      if (response.status === 200) {
        set({
          matches: response?.data?.data || [],
          matchLoading: false,
        });
      }
    } catch (error) {
      console.error("Failed to fetch matches:", error);
    } finally {
      set({ matchLoading: false });
    }
  },

  deleteSingleMatch: async (matchId) => {
    set({ matchLoading: true });
    try {
      const response = await axiosInstance.delete(
        `${DELETE_SINGLE_MATCH}/${matchId}`,
        { withCredentials: true }
      );

      if (response.status === 200) {
        const updatedMatches = get().matches.filter(
          (match) => match._id !== matchId
        );

        set({
          matches: updatedMatches,
          matchLoading: false,
        });
        toast.success(
          response?.data?.message || "Match deleted successfully"
        );
      }
    } catch (error) {
      console.error("Failed to delete match:", error);
      toast.error(
        error?.response?.data?.message || "Failed to delete match"
      );
    } finally {
      set({ matchLoading: false });
    }
  },
});
