import axios from "axios";
import { dashboardService } from "./dashboardservice";
const API_BASE_URL = `${import.meta.env.REACT_APP_API_URL}/components/api`;

const getDashboardHomeCeoPledge = async (params: Record<string, any>) => {
  return await dashboardService
    .get<BaseResponse<CEOPLEDGE[]>>(`/dashboard/home/pledge`, { params })
    .then((d) => d.data);
};
const getDashboardHomeTimeline = async (params: Record<string, any>) => {
  return await dashboardService
    .get<BaseResponse<TIMELINEHOME[]>>(`/dashboard/home/timeline`, { params })
    .then((d) => d.data);
};

const getDashboardHomeFootprints = async (params: Record<string, any>) => {
  return await dashboardService
    .get<BaseResponse<FOOTPRINTS[]>>(`/dashboard/home/carbon-footprint`, {
      params,
    })
    .then((d) => d.data);
};

const getDashboardHomeRecommendations = async (params: Record<string, any>) => {
  return await dashboardService
    .get<BaseResponse<RECOMMENDATIONS[]>>(`/dashboard/home/recommendations`, {
      params,
    })
    .then((d) => d.data);
};
const getDashboardHomeRickAnalytics = async (params: Record<string, any>) => {
  return await dashboardService
    .get<BaseResponse<RISKANALYTICS[]>>(`/dashboard/home/risk-analytics`, {
      params,
    })
    .then((d) => d.data);
};

const getDashboardSpendAnalytics = async (params: Record<string, any>) => {
  return (
    await dashboardService.get<BaseResponse<DashboardSpend[]>>(
      `/dashboard/home/spend`,
      {
        params: params,
      },
    )
  ).data;
};

const getDashboardYearScore = async (tenentId) => {
  return (
    await axios.get<any>(`${API_BASE_URL}/esg-score?tenantId=${tenentId}`)
  ).data;
};

const getDashboardESGScore = async (
  year: string,
  params: Record<string, any>,
) => {
  return (
    await dashboardService.get<BaseResponse<ESGScore[]>>(
      `/dashboard/home/esg-score`,
      {
        params: { year, ...params },
      },
    )
  ).data;
};

const getProjectedScore = async (year: string, params: Record<string, any>) => {
  return (
    await dashboardService.get<BaseResponse<ESGScore[]>>(
      `/dashboard/home/projected-score`,
      {
        params: { year, ...params },
      },
    )
  ).data;
};

const getDashboardTopEmissionSuppliers = async (
  params: Record<string, any>,
) => {
  return (
    await dashboardService.get<
      BaseResponse<
        ({
          supplierName: string;
          description: string;
          percentage: number;
        } & Record<string, any>)[]
      >
    >(`/dashboard/home/top-emission-suppliers`, { params: params })
  ).data;
};

export {
  getDashboardHomeCeoPledge,
  getDashboardSpendAnalytics,
  getDashboardESGScore,
  getDashboardHomeTimeline,
  getDashboardHomeFootprints,
  getDashboardHomeRecommendations,
  getDashboardHomeRickAnalytics,
  getDashboardTopEmissionSuppliers,
  getProjectedScore,
  getDashboardYearScore,
};
