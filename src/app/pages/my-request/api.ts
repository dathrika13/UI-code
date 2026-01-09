import { UploadDocResponse } from "@/app/modules/documentRepository/types";
import { useMutation } from "@tanstack/react-query";
import axios, { AxiosResponse } from "axios";
const API_BASE_URL = `${import.meta.env.REACT_APP_API_URL}/components/api`;
const BASE_URL = import.meta.env.REACT_APP_API_URL;
export const getUser = async (domainName: string) => {
  return (
    await axios.get(`${API_BASE_URL}/tenant/searchByName?name=${domainName}`)
  ).data;
};

export const fetchRequestList = (payload: any) => {
  return axios
    .get(
      `${API_BASE_URL}/requests/getAllRequests?tenantId=${payload.tenantid}&pageNo=${payload.pageNo}&pageSize=${payload.pageSize}`,
    )
    .then((d) => d.data);
};

export const postRequest = (
  payload: any,
  onProgress?: (progress: number) => void,
) => {
  console.log(payload);

  return axios
    .post(`${API_BASE_URL}/requests/addRequest`, payload, {
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const progress = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total,
          );
          onProgress(progress);
        }
      },
    })
    .then((d) => d.data);
};
export const UpdateRequest = (paylaod: any, id: any) => {
  return axios
    .put(`${API_BASE_URL}/requests/updateRequest/${id}`, paylaod)
    .then((d: AxiosResponse<BaseResponse<string>>) => d.data);
};

export const deleteRequest = async (id: string) => {
  return (
    await axios.delete<BaseResponse<string>>(
      `${API_BASE_URL}/requests/deleteRequest/${id}`,
    )
  ).data;
};

export const uploadAttachment = (
  data: any,
  parentFolder: any,
  onProgress?: (progress: number) => void, // Callback to track progress
): Promise<UploadDocResponse> => {
  console.log(parentFolder, "parent");

  return axios
    .post(`${API_BASE_URL}/metrics/attachment/upload`, data, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    .then((d: AxiosResponse<UploadDocResponse>) => d.data);
};

export const uploadRequestDocumentsList = (
  data: any,
  parentFolder: any,
  onProgress?: (progress: number) => void, // Callback to track progress
): Promise<UploadDocResponse> => {
  console.log(parentFolder, "parent");

  return axios
    .post(`${API_BASE_URL}/requests/addRequest/attachment/upload`, data, {
      headers: { "Content-Type": "multipart/form-data" },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const progress = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total,
          );
          onProgress(progress);
        }
      },
    })
    .then((d: AxiosResponse<UploadDocResponse>) => d.data);
};

const checkURL = (url) => {
  if (!url) return;
  return url.replace(/amazonaws\.com\/([a-f0-9-]+)\//, "amazonaws.com/");
};

export const downloadAttachment = async (rescorecID, tenetid) => {
  const url = `${API_BASE_URL}/requests/tenant/requestId/attachments?tenantId=${tenetid}&requestId=${rescorecID}`;

  try {
    // Make the GET request to fetch the file
    const response = await axios.get(url, {
      responseType: "json", // Set responseType to 'blob' to handle binary data
    });
    return response.data;
    // let checkUrl = checkURL(response?.data[0]?.url);

    // // Create a download link
    // const link = document.createElement("a");
    // link.href = checkUrl;
    // link.target = "_blank";
    // link.download = "attachment"; // You can change this to a dynamic filename if needed

    // // Trigger the download by clicking the link
    // link.click();

    // // Clean up the object URL after the download
    // URL.revokeObjectURL(link.href);
  } catch (error) {
    console.error("Error downloading the attachment:", error);
  }
};

export const fetchDocument = (payload: any) => {
  return axios
    .get(
      `${API_BASE_URL}/requests/tenant/requestId/attachments?tenantId=${payload.tenantId}&requestId=${payload.id}`,
    )
    .then((d) => d.data);
};
// export const useAiReadDocument = (
//   data: ReadDocumentByAI,
//   onProgress?: (progress: number) => void, // Callback to track progress
// ): Promise<UploadDocResponse> => {
//   return axios
//     .post(`${BASE_URL}/ai/ai-services/kpi_extractor`, data, {
//       onUploadProgress: (progressEvent) => {
//         if (onProgress && progressEvent.total) {
//           const progress = Math.round(
//             (progressEvent.loaded * 100) / progressEvent.total,
//           );
//           onProgress(progress);
//         }
//       },
//     })
//     .then((d) => d.data);
// };

export const useAiReadDocument = () => {
  return useMutation({
    mutationKey: ["Export-Report"],
    mutationFn: async ({
      data,
      onProgress,
    }: {
      data: ReadDocumentByAI;
      onProgress?: (progress: number) => void;
    }) => {
      return axios
        .post(`${BASE_URL}/ai/ai-services/kpi_extractor`, data, {
          onUploadProgress: (progressEvent) => {
            if (onProgress && progressEvent.total) {
              const progress = Math.round(
                (progressEvent.loaded * 100) / progressEvent.total,
              );
              onProgress(progress);
            }
          },
        })
        .then((d) => d.data);
    },
  });
};

export const useAiReplaceContent = () => {
  return useMutation({
    mutationKey: ["Replace-content"],
    mutationFn: async ({
      data,
      onProgress,
    }: {
      data: ReplaceDocumentAI;
      onProgress?: (progress: number) => void;
    }) => {
      return axios
        .post(`${BASE_URL}/ai/ai-services/replace-content`, data)
        .then((d) => d.data);
    },
  });
};
