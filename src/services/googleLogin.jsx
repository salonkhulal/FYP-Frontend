import { GOOGLEAUTH_ROUTE } from "@/routes/backend_endpoints";

const Backend_Url=import.meta.env.VITE_BACKEND_URL;



export const handleGoogle=()=>{
    window.location.href=GOOGLEAUTH_ROUTE;
}