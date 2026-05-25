import axios from "axios";
import { toast } from "react-toastify";
const request = axios.create({
  baseURL: "/",
  timeout: 60000,
});
request.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = "Bearer " + localStorage.getItem("token");
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

request.interceptors.response.use(
  (response) => {
    if (response.config.url?.includes("api/v1") && typeof response.data === "string") {
      return Promise.reject(new Error("Invalid API response. Check that the backend is running and proxied correctly."));
    }

    return response.data;
  },
  (error) => {
    console.log(error);
    if (!error.response) {
      toast.error("Connection failed. Please retry.");
      return Promise.reject(error);
    }
    if (
      error.response.status === 401 &&
      error.response.data.error.code === "TOKEN_VALIDATION_FAILED"
    ) {
      localStorage.setItem("token", "auth-disabled");
    }
    return Promise.reject(error);
  },
);

export { request };
