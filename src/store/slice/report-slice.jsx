import { toast } from "sonner";
import { axiosInstance } from "@/services/axiosService";
import {
  GET_ALL_REPORTS,
  DELETE_REPORT,
} from "@/routes/backend_endpoints";

export const createReportSlice = (set, get) => ({
  reports: [],
  reportLoading: false,

  fetchAllReports: async () => {
    set({ reportLoading: true });
    try {
      const response = await axiosInstance.get(GET_ALL_REPORTS, {
        withCredentials: true,
      });

      if (response.status === 200) {
        set({
          reports: response?.data?.reports || [],
          reportLoading: false,
        });
      }
    } catch (error) {
      console.log(error);
      set({ reportLoading: false });
      toast.error(
        error?.response?.data?.message || "Failed to fetch reports"
      );
    } finally {
      set({ reportLoading: false });
    }
  },

  removeReportById: async (reportId) => {
    set({ reportLoading: true });
    try {
      const response = await axiosInstance.delete(
        `${DELETE_REPORT}/${reportId}`,
        { withCredentials: true }
      );

      if (response.status === 200) {
        const updatedReports = get().reports.filter(
          (report) => report._id !== reportId
        );

        set({
          reports: updatedReports,
          reportLoading: false,
        });

        toast.success(
          response?.data?.message || "Report removed successfully"
        );
      }
    } catch (error) {
      console.log(error);
      set({ reportLoading: false });
      toast.error(
        error?.response?.data?.message || "Failed to remove report"
      );
    } finally {
      set({ reportLoading: false });
    }
  },
});
