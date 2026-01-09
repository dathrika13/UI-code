import { AxiosResponse } from "axios";
import { BoardMetrics, BoardData } from "./types";
import { dashboardService } from "@/app/pages/dashboard/apis/dashboardservice";

export const fetchboardStructure = (params: any) => {
  return dashboardService
    .get(`/dashboard/governance/get-board-structure?`, { params })
    .then((d: AxiosResponse<BaseResponse<BoardData[]>>) => d.data.data);
};
export const featchBoardData = (params: any) => {
  return dashboardService
    .get(`/dashboard/governance/getBoardSize?`, { params })
    .then((d: AxiosResponse<BaseResponse<BoardMetrics[]>>) => d.data.data);
};

export const fetchGenderDiversity = (params: any) => {
  return dashboardService
    .get(`/dashboard/governance/board-gender-diversity?`, { params })
    .then((d: AxiosResponse<BaseResponse<BoardMetrics[]>>) => d.data.data);
};
export const fetchTimeLine = (params: any) => {
  return dashboardService
    .get(`/dashboard/governance/timeline?`, { params })
    .then((d: AxiosResponse<BaseResponse<BoardMetrics[]>>) => d.data.data);
};
