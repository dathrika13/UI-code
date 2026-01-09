import axios, { AxiosResponse } from "axios";
import { AuthModel } from "./_models";

const API_URL = `${import.meta.env.REACT_APP_API_URL}/core`;

export const GET_USER_BY_ACCESSTOKEN_URL = `${API_URL}/verify_token`;
export const LOGIN_URL = `${API_URL}/login`;
export const REGISTER_URL = `${API_URL}/register`;
export const REQUEST_PASSWORD_URL = `${API_URL}/forgot_password`;
const API_URL_componet = `${import.meta.env.REACT_APP_API_URL}/components`;

// Server should return AuthModel
export function addNew(payload) {
  return axios.put<AuthModel>(
    `${API_URL_componet}/api/add/industry-sector`,
    payload,
  );
}

// Server should return AuthModel
export function login(username: string, password: string) {
  return axios.post<AuthModel>(LOGIN_URL, {
    username,
    password,
  });
}

export const fetchcompanyList = (query: string) => {
  return axios
    .get(`${API_URL_componet}/api/tenant/search?name=${query}`)
    .then((d: AxiosResponse<any>) => d.data);
};

export const fetchIndustrySector = (query: string) => {
  return axios
    .get(`${API_URL_componet}/api/tenant/distinct/type/${query}`)
    .then((d: AxiosResponse<any>) => d.data);
};

export const fetchCountryList = (query: string) => {
  return axios
    .get(`${API_URL}/lookup?category=${query}`)
    .then((d: AxiosResponse<any>) => d.data);
};

export function SignUpApi(data: any) {
  return axios.post<any>(`${API_URL_componet}/api/tenant`, data);
}

// Server should return AuthModel
export function register(
  email: string,
  firstname: string,
  lastname: string,
  password: string,
  password_confirmation: string,
) {
  return axios.post(REGISTER_URL, {
    email,
    first_name: firstname,
    last_name: lastname,
    password,
    password_confirmation,
  });
}

// Server should return object => { result: boolean } (Is Email in DB)
export function requestPassword(email: string) {
  return axios.post<{ result: boolean }>(REQUEST_PASSWORD_URL, {
    email,
  });
}

export function verifyToken(token: string) {
  return axios.post<{ active: boolean }>(`${API_URL}/validateToken`, { token });
}
