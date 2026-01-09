import { getAuth, removeAuth } from "@/app/modules/auth";
import { useMutation, useQuery } from "@tanstack/react-query";
import axios, { AxiosError } from "axios";
import { FormValues } from "../component/metricSchema";

const organizationHieraechyManagementService = axios.create({
  baseURL: `${import.meta.env.REACT_APP_API_URL}/components/api`,
  headers: { Authorization: `Bearer ${getAuth()?.token}` },
});
organizationHieraechyManagementService.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err instanceof AxiosError && err.response?.status === 401) {
      const currentUrl = window.location.href;
      localStorage.setItem(
        "redirectUrl",
        String(encodeURIComponent(currentUrl)),
      );
      removeAuth();
      window.location.reload();
    }
    return Promise.reject(err);
  },
);
export const useGetKpiList = (tenantId: number | undefined) => {
  return useQuery({
    queryKey: ["kpiData", tenantId],
    queryFn: async () => {
      return (
        await organizationHieraechyManagementService.get(
          `/metrics/getMetrics`,
          {
            params: {
              search: "",
              tenantId,
              pageNo: -1,
            },
          },
        )
      ).data;
    },
    refetchOnWindowFocus: false,
  });
};

export const useCreateMetric = () => {
  return useMutation({
    mutationKey: ["create metric"],
    mutationFn: async ({
      data,
      onProgress,
    }: {
      data: {
        requestId?: string | null | number;
        kpis: Array<Omit<FormValues, "tags"> & { tags: string | null }>;
      };
      onProgress?: (progress: number) => void;
    }) => {
      return await organizationHieraechyManagementService.post(
        "/metrics/saveMetric",
        data,
        {
          onUploadProgress: (progressEvent) => {
            if (onProgress && progressEvent.total) {
              const progress = Math.round(
                (progressEvent.loaded * 100) / progressEvent.total,
              );
              onProgress(progress);
            }
          },
        },
      );
    },
  });
};

export const useUpdateMetric = () => {
  return useMutation({
    mutationKey: ["update metric"],
    mutationFn: async (
      data: Omit<FormValues, "tags"> & {
        tags: string;
      },
    ) => {
      return await organizationHieraechyManagementService.put(
        `/metrics/updateMetric?id=${data.id}`,
        data,
      );
    },
  });
};
export const useDeleteKpiMetric = ({
  onSuccess,
}: {
  onSuccess?: () => void | Promise<void>;
}) => {
  return useMutation({
    mutationKey: ["delete-metrics"],
    mutationFn: async (data: string[] | number[]) => {
      return await organizationHieraechyManagementService.delete(
        `/metrics/deleteMetrics`,
        { data },
      );
    },
    onSuccess,
  });
};
// export const useUpdateMetricResponse = () => {
//   return useMutation({
//     mutationKey: ["update metric Response"],
//     mutationFn: async (
//       data
//     ) => {
//       return await organizationHieraechyManagementService.post(
//         `/tenantCeibaKpiResponse/saveAssessmentResponse`,
//         data,
//       );
//     },
//   });
// };

export const useUpdateMetricResponse = () => {
  return useMutation({
    mutationKey: ["update metric Response"],
    mutationFn: async ({
      data,
      onProgress,
    }: {
      data: any;
      onProgress?: (progress: number) => void;
    }) => {
      return await organizationHieraechyManagementService.post(
        "/tenantCeibaKpiResponse/saveAssessmentResponse",
        data,
        {
          onUploadProgress: (progressEvent) => {
            if (onProgress && progressEvent.total) {
              const progress = Math.round(
                (progressEvent.loaded * 100) / progressEvent.total,
              );
              onProgress(progress); // Call the callback with progress
            }
          },
        },
      );
    },
  });
};

export const useGetDashboardGenericJobTrigger = (
  tenantId: number | undefined,
) => {
  return useQuery({
    queryKey: ["DashboardGenericJobTrigger", tenantId],
    queryFn: async () => {
      return (
        await organizationHieraechyManagementService.get(
          `/aggregation/jobs/calc-dashboard-jobs`,
          {
            params: {
              tenantId,
            },
          },
        )
      ).data;
    },
  });
};
