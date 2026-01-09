import axios, { AxiosResponse } from "axios";
import { SuppliersData } from "./types";
import { useQuery, useMutation } from "@tanstack/react-query";

// const API_BASE_URL = "http://localhost:8089/api";
const API_BASE_URL = `${import.meta.env.REACT_APP_API_URL}/components/api`;

// const API_URL = `${import.meta.env.REACT_APP_API_URL}`;
export const useKpiTableData = (
  currentUser: any,
  allResponse: boolean,
  tenantId: number | undefined,
  requestId?: number | undefined,
  year?: number | undefined,
) => {
  return useQuery({
    queryKey: [
      "kpiData+" + tenantId,
      tenantId,
      allResponse,
      requestId,
      currentUser,
    ], // Unique key for caching
    queryFn: async () => {
      if (allResponse || !requestId) {
        console.log(
          "current user is : ",
          currentUser,
          "request id is : ",
          requestId,
          "condition is : ",
          allResponse
            ? currentUser?.tenantId
            : requestId === undefined
              ? tenantId
              : currentUser?.tenantId,
        );
        const response = await axios.get(
          `${API_BASE_URL}/metrics/getAllUniqueKpis?`,
          {
            params: {
              tenantId: allResponse
                ? currentUser?.tenantId
                : requestId === undefined
                  ? tenantId
                  : currentUser?.tenantId,
              // tenantId: 4301,
              year: "",
              pageNo: -1,
            },
          },
        );
        return response.data;
      } else {
        const response = await axios.get(
          `${API_BASE_URL}/tenantCeibaKpi/getAllKpiData`,
          {
            params: {
              search: "",
              tenantId,
              // tenantId: 4301,
              requestId: requestId || "",
              year: year || "",
              pageNo: -1,
            },
          },
        );
        return response.data;
      }
    },
    // enabled: !allResponse,
    refetchOnWindowFocus: false,
    retry: 0,
  });
};

// UpdtateKpiDashboard

export const UpdtateKpiDashboard = () => {
  return useMutation({
    mutationKey: ["update-dashboard"],
    mutationFn: async ({
      kpiId,
      tenantId,
      flag,
    }: {
      kpiId: any;
      tenantId: any;
      flag: boolean;
    }) => {
      console.log(kpiId, "api Data", tenantId);
      return await axios.post(
        `${API_BASE_URL}/tenantCeibaKpi/update-kpi-dashboard?kpiId=${kpiId}&tenantId=${tenantId}&dashboardEnabled=${flag}`,
      );
    },
  });
};

//Update Kpi Data
export const UpdtateKpiRowApiCall = () => {
  return useMutation({
    mutationKey: ["add-update-Kpi-row"],
    mutationFn: async ({
      data,
      tenantId,
      requestId,
    }: {
      data: any;
      tenantId: any;
      requestId?: any;
    }) => {
      console.log(data, "api Data", tenantId);
      return await axios.put(
        `${API_BASE_URL}/tenantCeibaKpi/updateKpi?tenantId=${tenantId}&requestId=${requestId ?? ""}`,
        data,
      );
    },
  });
};

export const useContextTableData = (userName: string | undefined) => {
  return useQuery({
    queryKey: ["contextData", userName], // Unique key for caching
    queryFn: async () => {
      const response = await axios.get(`${API_BASE_URL}/core/context`, {
        params: {
          username: userName,
        },
      });
      return response.data;
    },
  });
};

export const fetchSuppliersList = (urlPath) => {
  let tenantType = { customers: "Customer", suppliers: "Supplier" }[urlPath];
  return axios
    .get(`${API_BASE_URL}/tenants/${tenantType}`)
    .then((d: AxiosResponse<BaseResponse<SuppliersData[]>>) => d.data);
};
export const myOrganization = async (urlPath) => {
  return await axios
    .get(`${API_BASE_URL}/tenant/${urlPath}`)
    .then((d: AxiosResponse<BaseResponse<SuppliersData[]>>) => d.data);
};

export const getCardsDataByTenantId = async (
  id: number | undefined,
): Promise<INotification[]> => {
  return await axios
    .get(`${API_BASE_URL}/supplierSummary?tenantId=${id}`)
    .then((d: AxiosResponse<INotification[]>) => d.data);
};

export const addSupplierList = (
  payload: FormData,
  onProgress?: (progress: number) => void,
) => {
  return axios
    .post(`${API_BASE_URL}/tenant`, payload, {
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
    .then((d: AxiosResponse<BaseResponse<string>>) => d.data);
};

export const invitesupplier = async (payload: FormData) => {
  return await axios
    .post(`${API_BASE_URL}/tenant`, payload)
    .then((d: AxiosResponse<BaseResponse<string>>) => d.data);
};

export const editInvite = async (params: { payload: FormData; id: string }) => {
  const { payload, id } = params;

  const updateSupplier = await axios
    .put(`${API_BASE_URL}/tenant/details/${id}`, payload)
    .then((d: AxiosResponse<BaseResponse<SuppliersData>>) => d.data);

  // for (const address of params.tenantAddresses) {
  //   if (address.id) {
  //     await axios
  //       .put(`${API_BASE_URL}/tenant/address/${address.id}`, address)
  //       .then((d: AxiosResponse<BaseResponse<SuppliersData>>) => d.data);
  //   }

  //   return updateSupplier;
  // }
};

export const shareCredentials = async (params: {
  supplierList: number[];
  tenantId?: number;
}) => {
  await axios
    .put(`${API_BASE_URL}/shareCreds`, params)
    .then((d: AxiosResponse<BaseResponse<SuppliersData>>) => d.data);

  // for (const address of params.tenantAddresses) {
  //   if (address.id) {
  //     await axios
  //       .put(`${API_BASE_URL}/tenant/address/${address.id}`, address)
  //       .then((d: AxiosResponse<BaseResponse<SuppliersData>>) => d.data);
  //   }

  //   return updateSupplier;
  // }
};

export const editSupplier = async (params: {
  payload: FormData;
  tenantAddresses: SuppliersData["tenantAddresses"];
  id: string;
}) => {
  const { payload, id } = params;
  const updateSupplier = await axios
    .put(`${API_BASE_URL}/tenant/details/${id}`, payload)
    .then((d: AxiosResponse<BaseResponse<SuppliersData>>) => d.data);
};

export const deleteSupplier = async (itemData: string[]) => {
  return (
    await axios.delete<BaseResponse<string>>(
      `${API_BASE_URL}/tenant/${itemData[0]}?tenantType=${itemData[1]}`,
    )
  ).data;
};

export const useSaveConfidenceScore = () => {
  return useMutation({
    mutationKey: ["update-confidence-score"],
    mutationFn: async ({
      responseId,
      confidenceScore,
    }: {
      responseId: number;
      confidenceScore: number;
    }) => {
      return await axios.post(
        `${API_BASE_URL}/tenantCeibaKpiResponse/saveConfidenceScore?responseId=${responseId}&confidenceScore=${confidenceScore}`,
      );
    },
  });
};
export const useGetSupplierSummary = (tenantId: number | undefined) => {
  return useQuery({
    queryKey: ["Get-supplier-summary"], // Unique key for caching
    queryFn: async () => {
      const response = await axios.get(`${API_BASE_URL}/supplierSummary`, {
        params: {
          tenantId: tenantId,
        },
      });
      return response.data;
    },
    staleTime: 1000000,
    refetchOnWindowFocus: false,
    retry: 0,
  });
};

export const useGetEngagamentSummary = (tenantId: number | undefined) => {
  return useQuery({
    queryKey: ["Get-engagement-summary", tenantId], // Unique key for caching
    queryFn: async () => {
      const response = await axios.get(`${API_BASE_URL}/engagementSummary`, {
        params: {
          tenantId: tenantId,
        },
      });
      return response.data;
    },
    staleTime: 100000000,
    refetchOnWindowFocus: false,
    retry: 0,
  });
};
