import { getAuth, removeAuth } from "@/app/modules/auth";
import axios, { AxiosError } from "axios";

const API_BASE_URL = `${import.meta.env.REACT_APP_API_URL}/core`;

// Create axios instance WITHOUT default Authorization header
const lookupService = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Helper function to validate JWT format
const isValidJWT = (token) => {
  if (!token || typeof token !== "string") {
    console.warn("Token is null, undefined, or not a string:", token);
    return false;
  }

  const parts = token.split(".");
  if (parts.length !== 3) {
    console.warn(
      "JWT does not have 3 parts:",
      parts.length,
      token.substring(0, 50) + "...",
    );
    return false;
  }

  return true;
};

// Request interceptor to add token dynamically
lookupService.interceptors.request.use(
  (config) => {
    const auth = getAuth();
    console.log("Auth object:", auth);

    if (auth?.token) {
      console.log("Raw token:", auth.token.substring(0, 50) + "...");

      if (isValidJWT(auth.token)) {
        config.headers.Authorization = `Bearer ${auth.token}`;
        console.log("Authorization header set successfully");
      } else {
        console.error("Invalid JWT format, removing auth");
        removeAuth();
        // Don't set Authorization header for invalid tokens
      }
    } else {
      console.warn("No token found in auth object");
    }

    console.log("Final request headers:", config.headers);
    return config;
  },
  (error) => {
    console.error("Request interceptor error:", error);
    return Promise.reject(error);
  },
);

// Response interceptor for error handling
lookupService.interceptors.response.use(
  (res) => res,
  (err) => {
    console.log("Response error:", err.response?.status, err.response?.data);

    if (err instanceof AxiosError && err.response?.status === 401) {
      console.log("401 Unauthorized - Current auth:", getAuth());

      const currentUrl = window.location.href;
      localStorage.setItem("currentURL", currentUrl);
      removeAuth();
      window.location.reload();
    }
    return Promise.reject(err);
  },
);

export { lookupService };
