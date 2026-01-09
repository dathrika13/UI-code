import { AxiosResponse } from "axios";
import { dashboardService } from "../../dashboard/apis/dashboardservice";

const getSocialTotalCommunityAllocations = async (params: any) => {
  return (
    await dashboardService.get<BaseResponse<any>>(
      `/dashboard/social/total-community-allocations`,
      { params },
    )
  ).data;
};

const getSocialTimeline = async (params: any) => {
  return (
    await dashboardService.get<BaseResponse<any>>(
      `/dashboard/social/timeline`,
      { params },
    )
  ).data;
};

const getAirPollution = async (params: any) => {
  return (
    await dashboardService.get<BaseResponse<any>>(
      `/dashboard/environment/air-pollution`,
      { params },
    )
  ).data;
};

const getSocialSpend = async (params) => {
  return (
    await dashboardService.get<BaseResponse<SocialSpendData[]>>(
      `/dashboard/social/spend`,
      { params },
    )
  ).data;
};

export const fetchGender = (params: any) => {
  console.log("params", params);
  return dashboardService
    .get(`/dashboard/social/employee-gender-diversity`, {
      params,
    })
    .then((d: AxiosResponse<BaseResponse<GENDER[]>>) => d.data);
};

const getSocialImpact = async (params: any) => {
  return (
    await dashboardService.get<BaseResponse<SocialImpactData[]>>(
      `/dashboard/social/social-impact`,
      { params },
    )
  ).data;
};

const getEmployeeCreation = async (params: any) => {
  return (
    await dashboardService.get<BaseResponse<EmployeeCreatedData[]>>(
      `/dashboard/social/employment-creation`,
      { params },
    )
  ).data;
};

const getEmployeeTurnoverDiversity = async (params: any) => {
  return (
    await dashboardService.get<BaseResponse<any>>(
      `/dashboard/social/employee-turnover-diversity`,
      { params },
    )
  ).data;
};

const getSocialEmployeeTimeout = async (params: any) => {
  return (
    await dashboardService.get<BaseResponse<TimeoutData[]>>(
      `/dashboard/social/employee-timeout`,
      { params },
    )
  ).data;
};

const getEmployeeGenderDiversity = async (params: any) => {
  return (
    await dashboardService.get<BaseResponse<any>>(
      `/dashboard/social/employee-gender-diversity`,
      { params },
    )
  ).data;
};

const getEmployeeContractorFatalities = async (params: any) => {
  return (
    await dashboardService.get<BaseResponse<EmployeeFatality[]>>(
      `/dashboard/social/employee-contractor-fatalities`,
      { params },
    )
  ).data;
};

export {
  getEmployeeCreation,
  getEmployeeContractorFatalities,
  getEmployeeGenderDiversity,
  getEmployeeTurnoverDiversity,
  getSocialEmployeeTimeout,
  getSocialImpact,
  getSocialSpend,
  getSocialTimeline,
  getSocialTotalCommunityAllocations,
  getAirPollution,
};
