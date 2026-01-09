import axios from "axios";

const API_URL = `${import.meta.env.REACT_APP_API_URL}/core`;
export const LOGIN_URL = `${API_URL}/login`;

export const loginUser = async (data: {
  username: string;
  password: string;
}) => {
  return await axios.post<{ message: string; token: string; success: boolean }>(
    LOGIN_URL,
    data,
  );
};

export const getUser = async ({ token }: { token: string }) => {
  return await axios.get("");
};
