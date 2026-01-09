// import axios, { AxiosError } from "axios";
// const BASE_URL = import.meta.env.REACT_APP_API_BOLD_REPORTS_BASE_URL;
// const AUTH_TOKEN = import.meta.env.REACT_APP_API_BOLD_REPORTS_AUTH_TOKEN;

// const boldReportsManagementService = axios.create({
//   baseURL: `${BASE_URL}site1/v1.0`,
//   headers: {
//     Authorization: AUTH_TOKEN,
//   },
// });
// // baseURL: `${import.meta.env.BOLD_REPORT_BASE_URL}/reporting/api/site/site1/v1.0`,
// // headers: { Authorization:import.meta.env.BOLD_REPORT_TOKEN },
// export { boldReportsManagementService };

import { useAuth } from "@/app/modules/auth";
import axios from "axios";
const AUTH_TOKEN = import.meta.env.REACT_APP_API_BOLD_REPORTS_AUTH_TOKEN;
// const BASE_URL = import.meta.env.REACT_APP_API_BOLD_REPORTS_BASE_URL;
// const boldReportsManagementService = axios.create({
//   baseURL: import.meta.env.REACT_APP_API_BOLD_REPORTS_BASE_URL,
// });

// boldReportsManagementService.interceptors.request.use(
//   (config) => {
//     const { currentUser } = useAuth();
//     if (!currentUser) {
//       throw new Error("User is not authenticated");
//     }

//     const tenantId = currentUser.tenantId;
//     let token = currentUser.boldReportsToken
//     if (tenantId && token) {
//       config.baseURL = `${BASE_URL}/site${tenantId}/v1.0`
//     }else{
//       config.baseURL = `${BASE_URL}/site1/v1.0`
//     }
//     if(!token){
//       token=AUTH_TOKEN
//     }
//     console.log(config.baseURL)
//     if (config.headers) {
//       config.headers.set('Authorization', token);
//     }
//     return config;
//   },
//   (error) => Promise.reject(error)
// );

const useBoldReportsManagementService = (version: string) => {
  const { currentUser } = useAuth();
  if (!currentUser) {
    throw new Error("User is not authenticated");
  }
  let BASE_URL = import.meta.env.REACT_APP_API_BOLD_REPORTS_BASE_URL;
  const tenantId = currentUser.tenantId;
  let token = currentUser.boldReportsToken;
  if (token) {
    token = "Bearer " + token;
    // token = AUTH_TOKEN;
    BASE_URL = `${BASE_URL}site${tenantId}/${version}`;
    // BASE_URL = `${BASE_URL}site1/${version}`;
  } else {
    BASE_URL = `${BASE_URL}site1/${version}`;
    token = AUTH_TOKEN;
  }
  return axios.create({
    baseURL: BASE_URL,
    headers: {
      Authorization: token,
    },
  });
};

export { useBoldReportsManagementService };
