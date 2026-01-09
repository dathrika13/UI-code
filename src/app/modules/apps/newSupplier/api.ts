import axios, { AxiosResponse } from "axios";
import { SuppliersData } from "./types";
import { useMutation, useQuery } from "@tanstack/react-query";

// const API_BASE_URL = "http://localhost:8089/api";
const API_BASE_URL = `${import.meta.env.REACT_APP_API_URL}/components/api`;

export const fetchSuppliersList = (urlPath) => {
  let tenantType = { customers: "add-customer", suppliers: "supplier" }[
    urlPath
  ];
  return axios
    .get(`${API_BASE_URL}/tenants?tenantType=${tenantType}`)
    .then((d: AxiosResponse<BaseResponse<SuppliersData[]>>) => d.data);
};
export const myOrganization = async (urlPath) => {
  return await axios
    .get(`${API_BASE_URL}/tenant/${urlPath}`)
    .then((d: AxiosResponse<BaseResponse<SuppliersData[]>>) => d.data);
};

export const addSupplierList = (payload: FormData) => {
  return axios
    .post(`${API_BASE_URL}/tenant`, payload)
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

export const editSupplier = async (params: {
  payload: FormData;
  tenantAddresses: SuppliersData["tenantAddresses"];
  id: string;
}) => {
  const { payload, id } = params;
  await axios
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

export const deleteSupplier = async (id: string) => {
  return (
    await axios.delete<BaseResponse<string>>(`${API_BASE_URL}/tenant/${id}`)
  ).data;
};
export const useAddKeysValuePair = () => {
  return useMutation({
    mutationKey: ["create-keys"],
    mutationFn: async (data: any) => {
      return await axios.post(`${API_BASE_URL}/reportKeys/addReportKey`, data, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
    },
  });
};
export const useUpdateKeysValuePair = () => {
  return useMutation({
    mutationKey: ["update-keys"],
    mutationFn: async ({ data, id }: { data: any; id: number | undefined }) => {
      return await axios.put(
        `${API_BASE_URL}/reportKeys/updateReport?tenantId=${id}`,
        data,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );
    },
  });
};

export const useAllGetKeysValuePair = (
  tenantId: number | undefined,
  enabled: boolean,
) => {
  return useQuery({
    queryKey: ["create-keys"],
    queryFn: async () => {
      return await axios
        .get(`${API_BASE_URL}/reportKeys/getByTenant/${tenantId}`)
        .then((d) => d.data);
    },
    enabled: enabled,
    refetchOnWindowFocus: false,
  });
};
