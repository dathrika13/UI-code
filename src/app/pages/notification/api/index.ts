import axios, { AxiosResponse } from "axios";
import { useMutation, useQuery } from "@tanstack/react-query";
const API_BASE = `${import.meta.env.REACT_APP_API_URL}`;
const API_BASE_URL = `${import.meta.env.REACT_APP_API_URL}/components`;
const API_BASE_URL_CONTEXT = `${import.meta.env.REACT_APP_API_URL}/core`;
const API_BASE_SUPPLIER_URL = `${import.meta.env.REACT_APP_API_URL}/supplier`;

export const exportDataList = async (payload) => {
  if (payload.category === undefined) {
    payload.category = "";
  }
  if (payload.startDate === undefined) {
    payload.startDate = "";
  }
  if (payload.endDate === undefined) {
    payload.endDate = "";
  }
  if (payload.selectedInterval === "Custom") {
    payload.startDate = "";
    payload.endDate = "";
  }

  if (
    payload.jobName === "exportKnowledgeHubJob" ||
    payload.calculatorType === "KnowledgeHub"
  ) {
    return await axios
      .post(
        `${API_BASE_URL}/api/export/job/start?jobName=exportKnowledgeHubJob&tenantId=${payload?.tenantId}&templateId=1&fileType=JSON&tenantType`,
      )
      .then((d: AxiosResponse<BaseResponse<string>>) => d.data);
  }
  if (payload.calculatorType === "usermanagement") {
    return await axios
      .post(
        `${API_BASE_URL}/api/export/job/start?jobName=exportUser&tenantId=${payload?.tenantId}&templateId=1&fileType=JSON&tenantType=${payload?.calculatorType}`,
      )
      .then((d: AxiosResponse<BaseResponse<string>>) => d.data);
  }
  if (
    payload.calculatorType === "Supplier" ||
    payload.calculatorType === "Customer"
  ) {
    return await axios
      .post(
        `${API_BASE_URL}/api/export/job/start?jobName=exportTenantJob&tenantId=${payload?.tenantId}&templateId=1&fileType=JSON&tenantType=${payload?.calculatorType}`,
      )
      .then((d: AxiosResponse<BaseResponse<string>>) => d.data);
  } else if (payload.calculatorType === "formDesigner") {
    return await axios
      .post(
        `${API_BASE}/supplier/api/export/job/start?jobName=exportformDesignerJob&fileType=JSON&templateId=1&tenantId=${payload.tenantId}`,
      )
      .then((d: AxiosResponse<BaseResponse<string>>) => d.data);
  } else if (payload.calculatorType === "assessmentdata") {
    return await axios
      .post(
        `${API_BASE}/components/api/export/job/start?jobName=exportAssessmentJob&fileType=JSON&templateId=1&tenantId=${payload.tenantId}&tenantType=${""}`,
      )
      .then((d: AxiosResponse<BaseResponse<string>>) => d.data);
  } else if (payload.calculatorType === "notification") {
    return await axios
      .post(
        `${API_BASE}/components/api/export/job/start?jobName=exportNotification&fileType=JSON&templateId=1&tenantId=${payload.tenantId}&tenantType=${""}`,
      )
      .then((d: AxiosResponse<BaseResponse<string>>) => d.data);
  } else if (payload.calculatorType === "exportProjectJob") {
    return await axios
      .post(
        `${API_BASE}/components/api/export/job/start?jobName=exportProjectJob&fileType=JSON&templateId=1&tenantId=${payload.tenantId}&tenantType=${""}`,
      )
      .then((d: AxiosResponse<BaseResponse<string>>) => d.data);
  } else if (payload.calculatorType === "generic") {
    return await axios
      .post(
        // `${API_BASE}/components/api/export/job/start?jobName=exportNotification&fileType=JSON&templateId=1&tenantId=${payload.tenantId}&tenantType=${""}`
        `${API_BASE}/calculator/app/generic/exportRecords?scope=&tenantId=${payload.tenantId}&category=`,
        // `${API_BASE}/calculator/app/generic/exportRecords?scope=${payload.genericScope}&tenantId=${payload.tenantId}&category=`,
      )
      .then((d: AxiosResponse<BaseResponse<string>>) => d.data);
  } else {
    // api/export/job/start?jobName=exportUser&tenantId=591&templateId=1&fileType=JSON&tenantType=usermanagement
    return await axios
      .post(
        `${API_BASE}/calculator/api/export/job/start?jobName=exportCalculator&fileType=JSON&category=${payload.category}&fromDate=${payload.startDate}&toDate=${payload.endDate}&calculatorType=${payload.calculatorType}&templateId=1&tenantId=${payload.tenantId}`,
      )
      .then((d: AxiosResponse<BaseResponse<string>>) => d.data);
  }
};

export const useCreateNotificationTemplate = () => {
  return useMutation({
    mutationKey: ["create-notification-template"],
    mutationFn: async (data: Omit<INotification, "id">) => {
      return await axios.post(`${API_BASE_URL}/notification/create`, data);
    },
  });
};

const useUpdateNotificationTemplate = (tenantID: any) => {
  return useMutation({
    mutationKey: ["update-notification-template"],
    mutationFn: async (mainData: INotification) => {
      const data = { ...mainData } as Partial<INotification>;
      delete data["id"];
      return await axios.put(
        `${API_BASE_URL}/notification/update/${tenantID}/${mainData?.id}`,
        data,
      );
    },
  });
};

export const useImportNotificationTemplate = () => {
  return useMutation({
    mutationKey: ["import-notification"],
    mutationFn: async (data: IImport) => {
      const formData = new FormData();
      formData.append("file", data.file);
      return await axios.post(`${API_BASE_URL}/notification/import`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    },
  });
};

const getNotifications = async (): Promise<INotification[]> => {
  return await axios
    .get(`${API_BASE_URL}/notification/getAll`)
    .then((d: AxiosResponse<INotification[]>) => d.data);
};

const getNotificationsByTenantId = async (
  id: number | undefined,
): Promise<INotification[]> => {
  return await axios
    .get(`${API_BASE_URL}/notification/getAllByTenantId/${id}`)
    .then((d: AxiosResponse<INotification[]>) => d.data);
};

const getNotificationsByid = async (id: any) => {
  return (await axios.get<Notification[]>(`${API_BASE_URL}/notification/${id}`))
    .data;
};

const getNotificationsExport = async () => {
  return (
    await axios.get<Blob>(`${API_BASE_URL}/notification/export`, {
      responseType: "blob",
    })
  ).data;
};

const deleteNotification = async (id: any, tenantID: any) => {
  return (
    await axios.delete<Notification[]>(
      `${API_BASE_URL}/notification/delete/${tenantID}/${id}`,
    )
  ).data;
};

//files uploading apis

export const getUploadedFiles = async (): Promise<IFileUpload[]> => {
  return await axios
    .get(`${API_BASE_URL_CONTEXT}/attachments/all`)
    .then((d: AxiosResponse<IFileUpload[]>) => d.data);
};

export const useGetAssessmentById = ({ tenantID, userName }) => {
  return useQuery({
    queryKey: ["get-attachment-by-tenant", tenantID, userName],
    // enabled: !!id,
    queryFn: async () => {
      return await axios
        .get(
          `${API_BASE_URL_CONTEXT}/attachments/GetByTenant?tenantId=${tenantID}&createdBy=${userName}`,
        )
        .then((d: AxiosResponse<IFileUpload[]>) => d.data);
    },
  });
};

export const useCreateUploadfile = () => {
  return useMutation({
    mutationKey: ["create-uploadfile"],
    mutationFn: async (data: FormData) => {
      return await axios.post(
        `${API_BASE_URL_CONTEXT}/attachments/upload`,
        data,
        {
          headers: { "Content-Type": "multipart/form-data" },
        },
      );
    },
  });
};
export const useCreateUploadfileForProjectTracker = () => {
  return useMutation({
    mutationKey: ["create-uploadfile-ProjectTracker"],
    mutationFn: async (data: FormData) => {
      return await axios.post(
        `${API_BASE_URL_CONTEXT}/api/roles/uploadImages`,
        data,
        {
          headers: { "Content-Type": "multipart/form-data" },
        },
      );
    },
  });
};

export const deleteUploadedFile = async ({ id, tenantId, userName }) => {
  return (
    await axios.delete<IFileUpload[]>(
      `${API_BASE_URL_CONTEXT}/attachments/delete/${id}`,
    )
  ).data;
};

//context api call http://18.119.126.247:8093/context?username=${currentUserName}
// ${API_BASE_URL}/context?username=${currentUserName}
export const getcontextApiCall = async ({
  currentUserName,
}: {
  currentUserName: string;
}) => {
  return (
    await axios.get<IContextUser>(
      `${API_BASE_URL_CONTEXT}/context?username=${currentUserName}`,
    )
  ).data;
};

//Send Email Section
export const useCreateEmailTemplate = () => {
  return useMutation({
    mutationKey: ["create-email-template"],

    // this is temporay untill don't get api from backend once got hide this code and unhide uper code of mutationFn
    mutationFn: async (data: Omit<tempEmailData, "id">) => {
      return await axios.post(`${API_BASE_URL}/email/create`, data);
    },
  });
};

export {
  getNotifications,
  getNotificationsExport,
  getNotificationsByid,
  deleteNotification,
  useUpdateNotificationTemplate,
  getNotificationsByTenantId,
};

export const transformDate = (date: string) => {
  const dateObject = new Date(date);

  const year = dateObject.getFullYear();
  const month = dateObject.getMonth() + 1; // Months are zero-based, so add 1
  const dates = dateObject.getDate();
  const time = dateObject.toLocaleTimeString();

  const formattedString = `${year}-${month}-${dates}, ${time}`;

  return formattedString;
};
