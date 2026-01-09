import axios, { AxiosResponse } from "axios";
import { FormProps } from "./types";
import { Response } from "../../../_metronic/helpers";
import { useQuery } from "@tanstack/react-query";

const API_BASE_URL = `${import.meta.env.REACT_APP_API_URL}/supplier/api`;
// const API_BASE_URL = "http://localhost:8089/api";

export const fetchFormJsonList = async (
  id: undefined | string,
): Promise<FormProps[]> => {
  return axios
    .get(`${API_BASE_URL}/suppliers/formDesigner/retrieveProcessData/${id}`)
    .then((d: AxiosResponse<FormProps[]>) => d.data);
};

export const deleteFormDesigner = async (
  formID: string | number,
): Promise<string> => {
  return axios
    .delete(
      `${API_BASE_URL}/suppliers/formDesigner/deleteProcessData/${formID}`,
    )
    .then((d: AxiosResponse<string>) => d.data);
};

export const fetchEditFormJsonData = (
  jsonData: any,
): Promise<any | undefined> => {
  const func = jsonData["isEditMode"] ? axios.put : axios.post;
  const endpoint = jsonData["isEditMode"]
    ? `updateProcessData/${jsonData["formId"]}`
    : "processDesignData";

  // const formId = jsonData["formId"];
  delete jsonData["isEditMode"];
  delete jsonData["formId"];
  return func(`${API_BASE_URL}/suppliers/formDesigner/${endpoint}`, jsonData)
    .then((response: AxiosResponse<Response<any>>) => response.data)
    .then((response: Response<any>) => response.data);
};

export const useGetFormByCategory = (category: string) => {
  return useQuery({
    queryKey: ["form-category", category],
    queryFn: async () => {
      return axios
        .get<
          BaseResponse<FormProps>
        >(`${API_BASE_URL}/suppliers/formDesigner/retrieveProcessDataByCategory/${category}`)
        .then((d) => d.data);
    },
    refetchOnWindowFocus: false,
  });
};

export const useGetAllFormDesign = (id: number | undefined) => {
  return useQuery({
    queryKey: ["get-form-category-all", id],
    queryFn: async () => {
      return axios
        .get<
          BaseResponse<FormProps[]>
        >(`${API_BASE_URL}/suppliers/formDesigner/retrieveProcessData/${id}`)
        .then((d) => d.data);
    },
    refetchOnWindowFocus: false,
  });
};
