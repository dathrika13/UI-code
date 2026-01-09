import axios, { AxiosError } from "axios";
import { getAuth, removeAuth } from "../modules/auth";

const baseInstance = axios.create();

baseInstance.interceptors.request.use((request) => {
  const auth = getAuth();
  if (!!auth?.token) {
    request.headers.Authorization = `Bearer ${auth.token}`;
  }

  return request;
});

baseInstance.interceptors.response.use(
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

export { baseInstance };
