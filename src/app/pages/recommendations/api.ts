import axios, { AxiosResponse } from "axios";
import { KPI, recommandationProps } from "./types";

const API_BASE_URL = `${import.meta.env.REACT_APP_API_URL}/components`;

export const featchKpiQuestion = (params: any[]): Promise<KPI[]> => {
  return axios
    .get(
      `${API_BASE_URL}/api/tenantCeibaKpi/getQuestions?tenantId=${params[0]}&desc=${params[1]}`,
    )
    .then((d: AxiosResponse<any>) => d?.data?.questions);
};

export const featchKpirecommend = (id: any[]): Promise<any> => {
  return axios
    .get(
      `${API_BASE_URL}/api/tenantCeibaKpi/getAllRecommendations?tenantId=${id}`,
    )
    .then((d: AxiosResponse<any>) => d?.data?.recommendationsByKpiId);
};

export const getRecommandation = (params): Promise<KPI[]> => {
  return axios
    .get(`${API_BASE_URL}/api/tenantCeibaKpi/get-recommendation?id=${params}`)
    .then((d: AxiosResponse<KPI[]>) => d.data);
};

export const saveRecomandation = (param): Promise<any> => {
  return axios
    .post(`${API_BASE_URL}/api/tenantCeibaKpi/saveRecommendation`, param)
    .then((d: AxiosResponse<any>) => d.data);
};

export const priorityApi = (param, tenantId): Promise<any> => {
  return axios
    .post(
      `${API_BASE_URL}/api/tenantRecommendations/recommendations/${tenantId}/update-priorities`,
      param,
    )
    .then((d: AxiosResponse<any>) => d.data);
};

export const comoTittle = (param): Promise<any> => {
  console.log(param);
  //localhost:8092/api/tenantCeibaKpi/updateQue-recommendations?tenantId=0&kpiId=91&recommendation=hanish
  return axios
    .post(
      `${API_BASE_URL}/api/tenantCeibaKpi/updateQue-recommendations?tenantId=${param.tenentId}&kpiId=${param.kpiId}&recommendation=${param.recommendation}`,
    )
    .then((d: AxiosResponse<any>) => d.data);
};

export const deleteRecomandations = async (id: any) => {
  return (
    await axios.delete<BaseResponse<string>>(
      `${API_BASE_URL}/api/tenantCeibaKpi/delete-recommendation`,
      { data: id },
    )
  ).data;
};

//Comment Api
export const addComment = (param): Promise<any> => {
  return axios
    .post(`${API_BASE_URL}/api/tenantRecommendations/comment/add`, param)
    .then((d: AxiosResponse<any>) => d.data);
};

//get Comment
export const getComment = (id: string): Promise<any> => {
  return axios
    .get(
      `${API_BASE_URL}/api/tenantRecommendations/getComments?recommendationId=${id}`,
    )
    .then((d: AxiosResponse<any>) => d?.data);
};

export const dashboardUpdate = (param): Promise<any> => {
  return axios
    .post(
      `${API_BASE_URL}/api/aggregation/jobs/trigger-all?tenantId=${param.tenantId}&monthName=${param.monthName}&year=${param.year}`,
    )
    .then((d: AxiosResponse<any>) => d.data);
};
