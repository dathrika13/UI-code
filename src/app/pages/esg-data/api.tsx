import axios, { AxiosResponse } from "axios";
import { useMutation } from "@tanstack/react-query";

const API_BASE_URL = `${import.meta.env.REACT_APP_API_URL}/app`;

export const useCreateWaterManagementApi = () => {
  return useMutation({
    mutationKey: ["create-water-management-api"],
    mutationFn: async (data: any[]) => {
      return await axios.put(`${API_BASE_URL}/saveWaterData`, data);
    },
  });
};
