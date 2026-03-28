import { CHANGE_PASSWORD, GET_AUTHENTICATED_USER, UPDATE_PROFILE, UPLOAD_USER_IMAGE } from "@/routes/backend_endpoints";
import { axiosInstance } from "@/services/axiosService";
import { toast } from "sonner";
import { LOGOUT_USER } from "@/routes/backend_endpoints";

export const createAuthSlice = (set,get) => (
    {
        user: null,
        loading: false,

        setUser: (user) => set({ user }),
        //fetch authenticated user
        fetchUser: async () => {
            set({ loading: true });
            try {
                const response = await axiosInstance.get(GET_AUTHENTICATED_USER,{withCredentials:true});
                if(response.status===200){

                    set({ user: response?.data?.user, loading: false });
                }
            } catch (error) {
                set({ user: null, loading: false });
            }
            finally{
            set({loading:false})
          }
        },

        logout: async (navigate) => {
       set({loading:true});
          try{

              const response = await axiosInstance.delete(LOGOUT_USER,{withCredentials:true});
              if(response.status===200){
                  set({ user: null ,loading:false});
                  toast.success(response?.data?.message || "Logout Successfully.")
                  navigate("/");
              }
          }
          catch(error){
            set({ user: null, loading: false });
            console.log(error);
            toast.error(error?.response?.data?.message || "Error in Logout.")
          }
          finally{
            set({loading:false})
          }
        },
        updateProfilePicture:async (image)=>{
            try{
                const formData = new FormData();
                formData.append("image",image);
                const response = await axiosInstance.post(UPLOAD_USER_IMAGE,formData,{
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                    withCredentials:true
                });
                if(response.status===200){
                   await get().fetchUser();
                    toast.success(response?.data?.message || "Profile Image Updated Successfully.");
                }

            }catch(error){
                console.log(error);
                toast.error(error?.response?.data?.message || "Error in updating profile image.");
            }
        },
        removeProfilePicture:async ()=>{
           try{
            const response = await axiosInstance.delete(UPLOAD_USER_IMAGE,{withCredentials:true});
            if(response.status===200){
                await get().fetchUser();
                toast.success(response?.data?.message || "Profile Image Removed Successfully.");
            }
           }catch(error){
            console.log(error);
            toast.error(error?.response?.data?.message || "Error in removing profile image.");
           }
        },
        updateUserProfile:async (profileData)=>{
            try{
                const response = await axiosInstance.patch(UPDATE_PROFILE,profileData,{withCredentials:true});
                if(response.status===200){
                    await get().fetchUser();
                    toast.success(response?.data?.message || "Profile Updated Successfully.");
                }
            }catch(error){
                console.log(error);
                toast.error(error?.response?.data?.message || "Error in updating profile.");
            }
    },
    changePassword: async (passwordData) => {
  try {
    const response = await axiosInstance.post(CHANGE_PASSWORD, passwordData, { withCredentials: true });
    
    if (response.status === 200) {
        await get().fetchUser();
      toast.success(response?.data?.message || "Password changed successfully.");
    }
   
  } catch (error) {
    console.log(error);
    toast.error(error?.response?.data?.message || "Error in changing password.");
  }
}
}
);