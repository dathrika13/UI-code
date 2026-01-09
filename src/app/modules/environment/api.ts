import axios, { AxiosResponse } from "axios";
import {
  AREA,
  Building,
  EnergyEmission,
  EnergyHeatMap,
  EnergyUse,
  EnvironmentTimeline,
  Scope,
  Spend,
  SupplierAssessment,
  Waste,
  Water,
} from "./types";
import qs from "qs";
import { dashboardService } from "@/app/pages/dashboard/apis/dashboardservice";
import { useMutation } from "@tanstack/react-query";
const API_BASE_URL = `${import.meta.env.REACT_APP_API_URL}/components/api`;
interface Preference {
  Type: string;
  Title: string | undefined;
  period: string;
  year: string;
}

interface FilterData {
  Preferences: Preference[];
}

interface Payload {
  filterData: FilterData;
  userId: number;
  id?: number;
}

export const DeleteFilter = () => {
  return useMutation({
    mutationKey: ["delete-filter"],
    mutationFn: async (payload: { userId: number; id: number }) => {
      return await axios.delete(
        `${API_BASE_URL}/userPreference/${payload.userId}/${payload.id}`,
      );
    },
  });
};

export const UpdateFilter = () => {
  return useMutation({
    mutationKey: ["update-filter"],
    mutationFn: async (payload: Payload) => {
      try {
        const response = await axios.put(
          `${API_BASE_URL}/userPreference/${payload.userId}/${payload.id}`,
          payload.filterData.Preferences[0],
        );
        return response.data;
      } catch (error) {
        // Handle or transform the error as needed
        if (axios.isAxiosError(error)) {
          throw new Error(
            error.response?.data?.message || "Failed to update filter",
          );
        }
        throw error;
      }
    },
  });
};

export const PostFilter = () => {
  return useMutation({
    mutationKey: ["add-filter"],
    mutationFn: async (Payload: Payload) => {
      return await axios.post(
        `${API_BASE_URL}/userPreference/${Payload.userId}/batch`,
        Payload.filterData,
      );
    },
  });
};

export const Updtetags = () => {
  return useMutation({
    mutationKey: ["update-tags"],
    mutationFn: async (
      selectedItems: {
        id: number;
        tenantId: number;
        tag: string;
        tagOrder: number;
      }[],
    ) => {
      return await axios.post(`${API_BASE_URL}/saveTagsOrder`, selectedItems);
    },
  });
};
// /api/kpi-responses?tenantId=185&tenantType=Customer&esgYear=2025

export const fetchKpiData = (currentUser: any, year: any) => {
  console.log("currentUser.....", currentUser);
  return axios
    .get(
      `${import.meta.env.REACT_APP_API_URL}/components/api/tag-responses?tenantId=${currentUser.tenantId}&tenantType=${currentUser.tenantType}&esgYear=${year}`,
    )
    .then((d: AxiosResponse<BaseResponse<any[]>>) => d.data);
};

export const fetchtags = (params: any) => {
  return axios
    .get(
      `${import.meta.env.REACT_APP_API_URL}/components/api/getAllTags?tenantId=${params}`,
    )
    .then((d: AxiosResponse<BaseResponse<any[]>>) => d.data);
};

export const fetchArea = (params: Record<string, any>) => {
  return dashboardService
    .get(`/dashboard/environment/area`, { params: params })
    .then((d: AxiosResponse<BaseResponse<AREA[]>>) => d.data);
};

export const fetchScope = (params: any) => {
  return dashboardService
    .get(`/dashboard/environment/scope`, { params })
    .then((d: AxiosResponse<BaseResponse<Scope[]>>) => d.data);
};

export const fetchSpend = (params: any) => {
  return dashboardService
    .get(`/dashboard/environment/spend`, { params })
    .then((d: AxiosResponse<BaseResponse<Spend[]>>) => d.data);
};

export const fetchBuilding = (params: any) => {
  return dashboardService
    .get(`/dashboard/environment/building`, { params })
    .then((d: AxiosResponse<BaseResponse<Building[]>>) => d.data);
};
export const fetchEmissionByScope3Categories = (params: any) => {
  return dashboardService
    .get(`/dashboard/environment/categoryEmissionByScope3`, { params })
    .then((d: AxiosResponse<BaseResponse<Building[]>>) => d.data);
};

export const fetchWater = (params: any) => {
  return dashboardService
    .get(`/dashboard/environment/water`, { params })
    .then((d: AxiosResponse<BaseResponse<Water[]>>) => d.data);
};

export const fetchElectricityWaterPurchased = (params: any) => {
  return dashboardService
    .get(`/dashboard/environment/electricity-purchased`, {
      params,
      paramsSerializer: (params) =>
        qs.stringify(params, { arrayFormat: "repeat" }),
    })
    .then((d: AxiosResponse<BaseResponse<any[]>>) => d.data);
};

export const fetchElectricityWaterConsumption = (params: any) => {
  return dashboardService
    .get(`/dashboard/environment/energy-consumption`, {
      params,
      paramsSerializer: (params) =>
        qs.stringify(params, { arrayFormat: "repeat" }),
    })
    .then((d: AxiosResponse<BaseResponse<any[]>>) => d.data);
};

export const fetchWaste = (params: any) => {
  return dashboardService
    .get(`/dashboard/environment/waste`, { params })
    .then((d: AxiosResponse<BaseResponse<Waste[]>>) => d.data);
};

export const fetchGeneric = (params: any) => {
  return dashboardService
    .get(`/dashboard/environment/generic`, {
      params,
      paramsSerializer: (params) =>
        qs.stringify(params, { arrayFormat: "repeat" }),
    })
    .then((d: AxiosResponse<BaseResponse<any[]>>) => d.data);
};
export const fetchWaterEfficiency = (params: any) => {
  return dashboardService
    .get(`/dashboard/environment/efficiency-dashboard-lbs`, {
      params,
      paramsSerializer: (params) =>
        qs.stringify(params, { arrayFormat: "repeat" }),
    })
    .then((d: AxiosResponse<BaseResponse<any[]>>) => d.data);
};
export const fetchScopeEmissionByCategory = (params: any, route: string) => {
  return dashboardService
    .get(`/dashboard/environment/${route}`, {
      params,
      paramsSerializer: (params) =>
        qs.stringify(params, { arrayFormat: "repeat" }),
    })
    .then((d: AxiosResponse<BaseResponse<any[]>>) => d.data);
};
export const fetchWasteCategory = (params: any) => {
  return dashboardService
    .get(`/dashboard/environment/generic`, { params })
    .then((d: AxiosResponse<BaseResponse<any[]>>) => d.data);
};

export const fetchEnergyHeatMap = (params: any) => {
  return dashboardService
    .get(`/dashboard/environment/energy-heatmap`, { params })
    .then((d: AxiosResponse<BaseResponse<EnergyHeatMap[]>>) => d.data);
};

export const fetchEnergyUse = (params) => {
  return dashboardService
    .get(`/dashboard/environment/energy-use`, { params })
    .then((d: AxiosResponse<BaseResponse<EnergyUse[]>>) => d.data);
};

export const fetchSupplierAssessment = (params) => {
  return dashboardService
    .get(`/dashboard/environment/supplier-assessment`, {
      params,
    })
    .then((d: AxiosResponse<BaseResponse<SupplierAssessment[]>>) => d.data);
};

export const fetchEnergyEmission = (params: any) => {
  return dashboardService
    .get(`/dashboard/environment/energy-emission`, {
      params,
      paramsSerializer: (params) =>
        qs.stringify(params, { arrayFormat: "repeat" }),
    })
    .then((d: AxiosResponse<BaseResponse<EnergyEmission[]>>) => d.data);
};

export const fetchEnvironmentTimeline = async (params) => {
  return dashboardService
    .get(`/dashboard/environment/timeline`, { params })
    .then((d: AxiosResponse<BaseResponse<EnvironmentTimeline[]>>) => d.data);
};
