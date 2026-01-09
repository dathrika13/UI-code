import axios, { AxiosResponse } from "axios";
import {
  DocumentsListProps,
  UploadDocPayload,
  UploadDocResponse,
} from "./types";
import { blob } from "stream/consumers";
import { useMutation } from "@tanstack/react-query";

const API_BASE_URL = `${import.meta.env.REACT_APP_API_URL}/document`;
const API_Document_URL = `${import.meta.env.REACT_APP_API_URL}/core`;
// const API_BASE_URL = "http://18.119.126.247:9002";

// const username = "mark.jones";
// const username = "robert.brown";

export const fetchDocumentsList = (
  params: any,
): Promise<DocumentsListProps> => {
  const { username, tenentId, parentFolder } = params;
  return axios
    .get(
      `${API_BASE_URL}/document/files?username=${username}&parentFolderPath=${parentFolder}`,
    )
    .then((d: AxiosResponse<DocumentsListProps>) => d.data);
};

export const CreateFolder = (param: any): Promise<any> => {
  return axios
    .post(
      `${API_Document_URL}/attachments/create-folder?tenantId=${param.tenantId}&folderName=${param.folderName}&parentFolder=${param.parentFolder}&userName=${param.userName}`,
    )
    .then((d: AxiosResponse<UploadDocResponse>) => d.data);
};

export const uploadDocumentsList = (
  data: any,
  parentFolder: any,
): Promise<UploadDocResponse> => {
  console.log(window.location);
  return axios
    .post(`${API_BASE_URL}/document/upload`, data, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    .then((d: AxiosResponse<UploadDocResponse>) => d.data);
};

export const sendEmail = (payload: any): Promise<any> => {
  return axios
    .post(`${API_BASE_URL}/document/share`, payload)
    .then((d: AxiosResponse<any>) => d.data);
};

export const deletefunctionality = (paylod: any): Promise<any> => {
  return axios.delete(`${API_BASE_URL}/document/delete/${paylod.id}`);
};

export const bulkshare = (finalPayload: any): Promise<any> => {
  return axios.post(`${API_BASE_URL}/document/bulkshare`, finalPayload);
};
export const downloadApi = async (data) => {
  try {
    const response = await axios.get(
      `${API_Document_URL}/attachments/download/s3?documentUrl=${data.documentUrl}`,

      {
        headers: { "Content-Type": "application/json" },
        responseType: "blob",
      },
    );
    return response.data; // Return the blob data from the API response
  } catch (error) {
    throw new Error("Failed to fetch file from server");
  }
};

export const downloadApiCall = async (data) => {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/document/download`,
      data,
      {
        headers: { "Content-Type": "application/json" },
        responseType: "blob",
      },
    );
    return response.data; // Return the blob data from the API response
  } catch (error) {
    throw new Error("Failed to fetch file from server");
  }
};

export const contextapicallforUsername = (
  userNamePayload: any,
): Promise<any> => {
  return axios.get(`${API_BASE_URL}/context/${userNamePayload}`);
};

export const useCreateFolder = () => {
  return useMutation({
    mutationKey: ["create-Folder-template"],
    mutationFn: async (data: Omit<INotification, "id">) => {
      return await axios.post(`${API_BASE_URL}/document/share`, data);
    },
  });
};
