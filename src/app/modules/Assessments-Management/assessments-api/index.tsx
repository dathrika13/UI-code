import { getAuth, removeAuth } from "@/app/modules/auth";
import axios, { AxiosError } from "axios";

const assessmentsManagementService = axios.create({
  baseURL: `${import.meta.env.REACT_APP_API_URL}/components/api`,
  headers: { Authorization: `Bearer ${getAuth()?.token}` },
});
const assessmentsCustomerService = axios.create({
  baseURL: `${import.meta.env.REACT_APP_API_URL}/components/api`,
  // headers: { Authorization: `Bearer ${getAuth()?.token}` },
});
const notificationManagementService = axios.create({
  baseURL: `${import.meta.env.REACT_APP_API_URL}/components`,
  headers: { Authorization: `Bearer ${getAuth()?.token}` },
});
assessmentsManagementService.interceptors.response.use(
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
    return Promise.reject(err); // Reject the promise with the error
  },
);

// notificationManagementService.interceptors.response.use((res) => res, (err) => {
//   if(err instanceof AxiosError){
//     err.response?.status === 401
//     removeAuth()
//     window.location.reload()
//   }
// })
// axios.defaults.baseURL = `http://18.119.126.247:8093/api`;

// axios.defaults.baseURL = "http://localhost:8098/api";

export {
  assessmentsManagementService,
  notificationManagementService,
  assessmentsCustomerService,
};

export const mapPayloadForSaveMetricsCreation = (
  pages: any[],
  category: string,
  tenantId?: number,
) => {
  if (!pages) return [];
  console.log(pages, "pages");
  const updatedQuestions = pages.flatMap((page) =>
    page.elements.map((q: any) => ({
      kpiName: q.title,
      rwKpiUnits: "text",
      kpiType:
        q.type.toLowerCase() === "text"
          ? "7"
          : q.type.toLowerCase() === "boolean"
            ? "8"
            : "99",
      kpiCategory: category,
      id: null,
      tenantId: tenantId,
      kpiId: null,
      kpiIndicator: null,
      kpiShortName: "",
      tags: q?.tags ? q?.tags.join(",") : "",
      color: "",
      isKeyMetric: true,
      recommendation: "",
      score: q?.score ?? 0,
      rwKpiResponse: "",
    })),
  );

  return updatedQuestions;
};
export const replaceElementNamesWithKpiIds = (
  data: any,
  kpiResponse: any[],
) => {
  return {
    ...data,
    pages: data.pages.map((page: any) => ({
      ...page,
      elements: page.elements.map((element: any) => {
        // Find the matching kpi from the response using the element name
        const matchingKpi = kpiResponse.find(
          (kpi) => kpi.kpiName === element.title,
        );
        return {
          ...element,
          name: matchingKpi ? `${matchingKpi.kpiId}` : element.name, // Replace name with kpiId
        };
      }),
    })),
  };
};
export const mapKpiIdToElementNames = (surveyData, kpiData) => {
  const kpiMap = {};

  surveyData.pages.forEach((page) => {
    page.elements.forEach((element) => {
      // Find matching KPI object based on element.title
      const matchingKpi = kpiData.find(
        (kpi) => kpi.kpiName.trim() === element.title.trim(),
      );

      if (matchingKpi) {
        kpiMap[element.name] = matchingKpi.kpiId; // Corrected: key is the original name, value is kpiId
        element.name = String(matchingKpi.kpiId); // Replace element.name with the new kpiId
      }
    });
  });

  return kpiMap;
};
