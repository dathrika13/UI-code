import { InternalAxiosRequestConfig, AxiosResponse, AxiosError } from "axios";
import { getAuth, removeAuth } from "../modules/auth";
import { parseJwt } from "./jwt";
import dayjs from "dayjs";

const requestInterceptor: (
  value: InternalAxiosRequestConfig,
) => InternalAxiosRequestConfig | Promise<InternalAxiosRequestConfig> = (
  request,
) => {
  const auth = getAuth();
  if (!!auth?.token) {
    request.headers.Authorization = `Bearer ${auth.token}`;
  }

  return request;
};

const saveAndReload = () => {
  const currentUrl = window.location.href;
  localStorage.setItem("redirectUrl", String(encodeURIComponent(currentUrl)));
  removeAuth();
  window.location.reload();
};

const refetchToken = async (token: string, refreshToken: string) => {
  return;
};

const responseSuccessInterceptor: (
  value: AxiosResponse,
) => AxiosResponse | Promise<AxiosResponse> = async (value) => {
  const auth = getAuth();

  const token = auth?.token;
  const refreshToken = auth?.refreshToken;

  if (!token || !refreshToken) {
    return value;
  }

  const parsedToken = parseJwt(token) as { exp: number };
  const parsedRefresh = parseJwt(refreshToken) as { exp: number };

  const expiresAt = dayjs.unix(parsedToken.exp);
  const refreshExpiresAt = dayjs.unix(parsedRefresh.exp);

  const currentTime = dayjs(new Date());

  const tokenDiff = dayjs(currentTime).diff(expiresAt, "minutes");
  const _refreshDiff = dayjs(currentTime).diff(refreshExpiresAt, "minutes");

  if (tokenDiff <= 1 && tokenDiff > 0) {
    await refetchToken(token, refreshToken);
  }

  return value;
};

const responseErrorInterceptor = async (error: AxiosError) => {
  if (error.response?.status === 401) {
    const auth = getAuth();

    const token = auth?.token;
    const refreshToken = auth?.refreshToken;

    if (!token || !refreshToken) {
      saveAndReload();
      Promise.reject(error);
      return;
    }

    await refetchToken(token, refreshToken);
  }
  return Promise.reject(error);
};

export {
  requestInterceptor as request,
  responseSuccessInterceptor as responseSuccess,
  responseErrorInterceptor as responseError,
};
