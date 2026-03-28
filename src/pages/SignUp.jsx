import AuthForm from "../components/AuthForm"
import { toast } from "sonner";
import { TEMP_USER_ENDPOINT } from "../routes/backend_endpoints";
import { axiosInstance } from "@/services/axiosService";
import { useNavigate } from "react-router";

export default function SignupPage() {
  const navigate = useNavigate();
  const signupFields = [
    { name: "userName", label: "User Name", type: "text", placeholder: "Enter your user name" },
    { name: "email", label: "Email Address", type: "email", placeholder: "Enter your email" },
    { name: "password", label: "Password", type: "password", placeholder: "Enter your password", showToggleIcon: true },
    { name: "confirmPassword", label: "Confirm Password", type: "password", placeholder: "Confirm your password", showToggleIcon: true }
  ]

  const handleSignup = async (data, setLoading) => {
   try{
      const response = await axiosInstance.post(TEMP_USER_ENDPOINT, data);
      if(response.status===201){
        navigate('/verify-register', {state: {email: response?.data?.tempUser?.email}});
        toast.success(response?.data?.message || "Temporary user created successfully!");

      }
   }
   catch(error){
    console.log(error);
    toast.error(error?.response?.data?.message || "Signup failed. Please try again.");
   }
   finally{
    setLoading(false);
   }
  }

  return (
    <AuthForm
      fields={signupFields}
      submitText="Sign Up"
      onSubmit={handleSignup}
      pageType="signup"
    />
  )
}
