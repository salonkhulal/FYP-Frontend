import axios from "axios";
import { BACKEND_URL } from "../routes/backend_endpoints";


export const axiosInstance = axios.create({
  baseURL: BACKEND_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});