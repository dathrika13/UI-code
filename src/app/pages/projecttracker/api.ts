import { useMutation, useQuery } from "@tanstack/react-query";
import axios, { AxiosResponse } from "axios";

const API_BASE_URL = `${import.meta.env.REACT_APP_API_URL}/components`;
const LOOKUP_BASE_URL = `${import.meta.env.REACT_APP_API_URL}`;

export const addProject = (payload: createProject) => {
  return axios
    .post(`${API_BASE_URL}/project-tracker`, payload)
    .then((d: AxiosResponse<BaseResponse<string>>) => d.data);
};

//add project
export const SendMailForNewDashboardApiCall = () => {
  return useMutation({
    mutationKey: ["send-email"],
    mutationFn: async () => {
      return await axios.post(`${API_BASE_URL}/api/emails/requestEmail`);
    },
  });
};

export const getAllProjectsData = async (params: any): Promise<any> => {
  return await axios
    .get(`${API_BASE_URL}/api/roles/getProjectTrackers`, {
      params: {
        tenantId: params?.tenantId,
        // tenantId: 2087,
      },
      headers: {
        "ngrok-skip-browser-warning": "true",
      },
    })
    .then((d: AxiosResponse<Entity[]>) => d.data);
};

export const getAllProjectsImagesData = async (params: any): Promise<any> => {
  return await axios
    .get(`${API_BASE_URL}/api/roles/getImages`, {
      params: {
        tenantId: params?.tenantId,
      },
      headers: {
        "ngrok-skip-browser-warning": "true",
      },
    })
    .then((d: AxiosResponse<Entity[]>) => d.data);
};

export const getProjectsDocumentData = async (params: any): Promise<any> => {
  return await axios
    .get(`${API_BASE_URL}/api/roles/projectTracker/attachments/all`, {
      // .get(`${API_BASE_URL}/api/roles/getImages`, {
      params: {
        tenantId: params?.tenantId,
        projectTrackerId: params?.projectTrackerId,
        // projectTrackerId: 186,
      },
      headers: {
        "ngrok-skip-browser-warning": "true",
      },
    })
    .then((d: AxiosResponse<Entity[]>) => d.data);
};

//add project
export const AddProjectRowApiCall = () => {
  return useMutation({
    mutationKey: ["add-project-row"],
    mutationFn: async (data: any) => {
      console.log(data, "data");
      return await axios.post(`${API_BASE_URL}/api/roles/addProject`, data);
    },
  });
};

export const useCreateUploadfileAttachments = () => {
  return useMutation({
    mutationKey: ["create-uploadfile"],
    mutationFn: async (data: FormData) => {
      return await axios.post(
        `${API_BASE_URL}/api/roles/projectTracker/attachment/upload`,
        data,
        {
          headers: { "Content-Type": "multipart/form-data" },
        },
      );
    },
  });
};

//add project
export const UpdtateProjectRowApiCall = () => {
  return useMutation({
    mutationKey: ["add-update -project-row"],
    mutationFn: async (data: any) => {
      return await axios.put(`${API_BASE_URL}/api/roles/${data?.id}`, data);
    },
  });
};

// delete call
export const deleteFunctionalityProjectTracker = async (data: any) => {
  return (
    await axios.delete<any[]>(`${API_BASE_URL}/api/roles/delete-multiple`, {
      data,
    })
  ).data;
};
export const fetchLocationsList = async (tenantId: number): Promise<any> => {
  return await axios
    .get(`${API_BASE_URL}/api/orgHierarchy/allLocations/${tenantId}`, {
      headers: {
        "ngrok-skip-browser-warning": "true",
      },
    })
    .then((d: AxiosResponse<any>) => d.data);
};
export const fetchProjectCategories = async (
  tenantId: number,
): Promise<any[]> => {
  return await axios
    .get(
      `${LOOKUP_BASE_URL}/core/lookup?category=PROJECT_CATEGORY&tenantId=${tenantId}`,
    )
    // Remove the header if it's not needed
    // .get(url, { headers: { "ngrok-skip-browser-warning": "true" } })
    .then((d: AxiosResponse<any[]>) => d.data);
};

//request Category

export const fetchRequestCategories = async (
  tenantId: number,
): Promise<any[]> => {
  return await axios
    .get(
      `${LOOKUP_BASE_URL}/core/lookup?category=REQUEST_CATEGORY&tenantId=${tenantId}`,
    )
    // Remove the header if it's not needed
    // .get(url, { headers: { "ngrok-skip-browser-warning": "true" } })
    .then((d: AxiosResponse<any[]>) => d.data);
};
