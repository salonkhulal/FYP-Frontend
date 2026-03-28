import { axiosInstance } from "@/services/axiosService.jsx";
import AuthForm from "../components/AuthForm.jsx"
import { LOGIN_ENDPOINT } from "@/routes/backend_endpoints/index.js";
import { useNavigate, useSearchParams } from "react-router";
import { useAppStore } from "@/store/index.jsx";
import { toast } from "sonner";
import { useEffect } from "react";

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const reason = searchParams.get("reason");
  const navigate = useNavigate();
  const {setUser}=useAppStore();
  const loginFields = [
    { name: "email", label: "Email Address", type: "email", placeholder: "Enter your email" },
    { name: "password", label: "Password", type: "password", placeholder: "Enter your password", showToggleIcon: true }
  ]

  useEffect(() => {
    if (reason === "suspended") {
      toast.error("Your account has been suspended. Please contact support.");
    }
  }, [reason]);

  const handleLogin = async  (data, setLoading) => {
  try{
    setLoading(true);
    const response= await axiosInstance.post(LOGIN_ENDPOINT, data, { withCredentials: true });
     console.log("Login successful:", response.data);
    if(response.status===200){
      setUser(response?.data?.user);
      if(response?.data?.user?.userRole?.includes("admin")){
        navigate("/dashboard");
      }
      else{

        navigate("/");
      }
      toast.success(response?.data?.message || "Login successful!");
    }

  }
  catch(err){
    console.error("Login failed:", err);
    toast.error(err?.response?.data?.message || "An error occurred during login. Please try again.");
  }
  finally{
    setLoading(false);
  }
}

  return (
    <AuthForm
      fields={loginFields}
      submitText="Sign In"
      onSubmit={handleLogin}
      pageType="login"
    />
  )
}
