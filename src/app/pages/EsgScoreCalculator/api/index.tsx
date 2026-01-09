import axios, { AxiosResponse } from "axios";
import { useMutation } from "@tanstack/react-query";
import { EsgCalculator } from "../../../modules/formDesigner/types";

const API_BASE_URL = `${import.meta.env.REACT_APP_API_URL}/calculator`;

//change the paths here

export const getEsgScoreList = async () => {
  return (await axios.get<EsgCalculator[]>(`${API_BASE_URL}/getEsgScoreList`))
    .data;
};

export const useCreateEsgScore = () => {
  return useMutation({
    mutationKey: ["create-EsgScore"],
    mutationFn: async (data: Omit<EsgCalculator, "id">) => {
      return await axios.post(`${API_BASE_URL}/esgScore/create`, data);
    },
  });
};

export const deleteEsgScore = async (id: any) => {
  return (
    await axios.delete<EsgCalculator[]>(`${API_BASE_URL}/esgScore/delete/${id}`)
  ).data;
};

export const useUpdateEsgScoreUpdate = () => {
  return useMutation({
    mutationKey: ["update-esgScore"],
    mutationFn: async (data: EsgCalculator) => {
      return await axios.post(
        `${API_BASE_URL}/esgScore/update/${data.id}`,
        data,
      );
    },
  });
};
