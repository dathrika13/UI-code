import { getAuth, removeAuth } from "@/app/modules/auth";
import axios, { AxiosError } from "axios";

const organizationHieraechyManagementService = axios.create({
  baseURL: `${import.meta.env.REACT_APP_API_URL}/components/api`,
  headers: { Authorization: `Bearer ${getAuth()?.token}` },
});
organizationHieraechyManagementService.interceptors.response.use(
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
export { organizationHieraechyManagementService };
