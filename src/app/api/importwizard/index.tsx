import { getAuth } from "@/app/modules/auth";
import axios from "axios";

// axios.defaults.baseURL = "http://18.119.126.247:8092/api";
const importService = axios.create({
  //baseURL: "https://api.redwoods.life/components/api",
  baseURL: `${import.meta.env.REACT_APP_API_URL}/components/api`,
  headers: {
    Authorization: `Bearer ${getAuth()?.token}`,
  },
});

export { importService };
