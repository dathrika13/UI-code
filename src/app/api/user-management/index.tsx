import { getAuth, removeAuth } from "@/app/modules/auth";
import axios, { AxiosError } from "axios";

const userManagementService = axios.create({
  baseURL: `${import.meta.env.REACT_APP_API_URL}`,
  headers: { Authorization: `${getAuth()?.token}` },
});

userManagementService.interceptors.request.use((config) => {
  const token = getAuth()?.token;
  if (!!token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

userManagementService.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err instanceof AxiosError && err.response?.status === 401) {
      const currentUrl = window.location.href;
      localStorage.setItem(
        "redirectUrl",
        String(encodeURIComponent(currentUrl)),
      );
      removeAuth();
      window.location.reload();
    }
    return Promise.reject(err);
  },
);

// axios.defaults.baseURL = `http://18.119.126.247:8093/api`;

// axios.defaults.baseURL = "http://localhost:8098/api";

export { userManagementService };
