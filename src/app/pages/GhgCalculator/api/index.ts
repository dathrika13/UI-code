import axios, { AxiosError, AxiosResponse } from "axios";
import { useMutation } from "@tanstack/react-query";
import { getAuth, removeAuth } from "@/app/modules/auth";
import { id } from "date-fns/locale";
import { AnyNaptrRecord } from "dns";
import { string } from "valibot";
//-------------------
//const API_BASE_URL = `https://api.redwoods.life/calculator/app`;
const API_BASE_URL = `${import.meta.env.REACT_APP_API_URL}/calculator/app`;
const API_BASE_URL_SCOPE = `${import.meta.env.REACT_APP_API_URL}/calculator/api`;

// const API_BASE_URL = `https://0b40-182-71-67-18.ngrok-free.app/app`;

const calculatorService = axios.create({
  headers: {
    // "ngrok-skip-browser-warning": "true",
    Authorization: `Bearer ${getAuth()?.token}`,

    "Content-Type": "application/json",
  },
});

const apiService = axios.create({
  baseURL: `${API_BASE_URL}`, // Set your base API URL here
  headers: {
    "Content-Type": "application/json",
  },
});

// DELETE request function with payload
export const deleteRequest = (url: any, data: any) => {
  return apiService.delete(url, { data }); // Send payload in the { data } key
};

export const DeleteGenericRowsApiCall = () => {
  return useMutation({
    mutationKey: ["delete-generic-bulk-rows"],
    mutationFn: async (data: any) => {
      return await deleteRequest(
        `${API_BASE_URL}/generic/deleteGenericRecords`,
        data,
      );
    },
  });
};

calculatorService.interceptors.response.use(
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

// axios.defaults.headers.common = { "ngrok-skip-browser-warning": "true" };

//   import.meta.env.BASE_API_URL || "https://623a-103-77-27-28.ngrok-free.app";

// axios.defaults.headers["ngrok-skip-browser-warning"] = "skip-browser-warning";

//get  calls
// waste
export const getWasteData = async (params: any): Promise<any> => {
  const formattedIds = Array.isArray(params?.locationIds)
    ? params.locationIds.join(",")
    : params.locationIds;
  return await calculatorService
    .get(`${API_BASE_URL}/getGhgEmissionsAllData`, {
      params: {
        tenantId: params.tenantId,
        type: params.type,
        period: params.period,
        fromDate: params.startDate,
        toDate: params.toDate,
        esg_year: params.esg_year,
        page: params.page,
        limit: params.limit,
        locationIds: formattedIds,
      },
      headers: {
        "ngrok-skip-browser-warning": "true",
      },
    })
    .then((d: AxiosResponse<Entity[]>) => d.data);
};
// Stationary
export const getStationaryData = async (params: any): Promise<any> => {
  const formattedIds = Array.isArray(params?.locationIds)
    ? params.locationIds.join(",")
    : params.locationIds;
  return await calculatorService
    .get(`${API_BASE_URL}/getGhgEmissionsAllData`, {
      params: {
        tenantId: params.tenantId,
        type: params.type,
        period: params.period,
        fromDate: params.startDate,
        toDate: params.toDate,
        esg_year: params.esg_year,
        page: params.page,
        limit: params.limit,
        locationIds: formattedIds,
      },
    })
    .then((d: AxiosResponse<Entity[]>) => d.data);
};

// Generic form categoris get api call
export const getCategorysData = async (params: any): Promise<any> => {
  return await calculatorService
    .get(`${API_BASE_URL}/generic/getGenericCategories`, {
      params: {
        tenantId: params.tenantId,
        scope: params.scope,
      },
    })
    .then((d: AxiosResponse<any>) => d.data);
};

// Generic form scopes get api call
export const getScopesData = async (params: any): Promise<any> => {
  return await calculatorService
    .get(`${API_BASE_URL_SCOPE}/calculator-scope/category`, {
      params: {
        tenantId: params.tenantId,
      },
    })
    .then((d: AxiosResponse<any>) => d.data);
};

// Generic form categoris get api call
// export const getGenericRowsData = async (params: any): Promise<any> => {
//   return await calculatorService
//     .get(`${API_BASE_URL}/generic/getGenericRecords`, {
//       params: {
//         tenant: params.tenantId,
//         scope: params.scope,
//         page: params.page,
//       },
//     })
//     .then((d: AxiosResponse<any[]>) => d.data);
// };

//When User Logsin for the First time
export const getUserDataStatusApi = async (params: any): Promise<any> => {
  return await calculatorService
    .get(`${API_BASE_URL}/data-exists`, {
      params: {
        tenantId: params.tenantId,
      },
    })
    .then((d: AxiosResponse<any[]>) => d.data);
};

// Generic form rows get api call
export const getGenericRowsData = async (params: any): Promise<any> => {
  const formattedIds = Array.isArray(params.locationIds)
    ? params.locationIds.join(",")
    : params.locationIds;

  return await calculatorService
    .get(`${API_BASE_URL}/generic/getGenericRecords`, {
      params: {
        tenantId: params.tenantId,
        locationIds: formattedIds,
        scope: params.scope,
        page: params.page,
        category: params.category,
      },
    })
    .then((d: AxiosResponse<any[]>) => d.data);
};

//add cetegory api call
export const CategroyNames = () => {
  return useMutation({
    mutationKey: ["category_add"],
    mutationFn: async (data: any) => {
      // delete data["id"];
      return await calculatorService.post(
        `${API_BASE_URL}/generic/addCategory`,
        // {
        //   category: params.category,
        //   tenantId: params.tenantId,
        //   scope: params.scope,
        //   subCategory: params.subCategory,
        // }
        data,
      );
    },
  });
};
//add cetegory api call
export const ScopeNames = () => {
  return useMutation({
    mutationKey: ["scope_add"],
    mutationFn: async (data: any) => {
      // delete data["id"];
      return await calculatorService.post(
        `${API_BASE_URL_SCOPE}/calculator-scope/addScope`,
        data,
      );
    },
  });
};

export const AddANewGenericRowApiCall = () => {
  return useMutation({
    mutationKey: ["add-new-generic-row"],
    mutationFn: async (data: any) => {
      return await calculatorService.post(
        `${API_BASE_URL}/generic/addGenericRecord`,
        data,
      );
    },
  });
};

// delete generic data rows
// export const DeleteGenericRowsApiCall = () => {
//   return useMutation({
//     mutationKey: ["delete-generic-bulk-rows"],
//     mutationFn: async (data: any) => {
//       return await calculatorService.delete(
//         `${API_BASE_URL}/generic/deleteGenericRecords`,
//         data
//       );
//     },
//   });
// };

// upstream2 table
export const Upstream2DataApi = async (params: any): Promise<IWASTE> => {
  const formattedIds = Array.isArray(params?.locationIds)
    ? params.locationIds.join(",")
    : params.locationIds;

  return await calculatorService
    .get(`${API_BASE_URL}/getGhgEmissionsAllData`, {
      params: {
        tenantId: params.tenantId,
        type: params.type,
        period: params.period,
        fromDate: params.startDate,
        toDate: params.toDate,
        locationIds: formattedIds,
      },
    })
    .then((d: AxiosResponse<IWASTE>) => d.data);
};

export const UpstreamDataApi = async (params: any): Promise<IWASTE> => {
  const formattedIds = Array.isArray(params?.locationIds)
    ? params.locationIds.join(",")
    : params.locationIds;

  return await calculatorService
    .get(`${API_BASE_URL}/getGhgEmissionsAllData`, {
      params: {
        tenantId: params.tenantId,
        type: params.type,
        period: params.period,
        fromDate: params.startDate,
        toDate: params.toDate,
        locationIds: formattedIds,
      },
    })
    .then((d: AxiosResponse<IWASTE>) => d.data);
};

//electricity get all
export const getElectricityData = async (params: any): Promise<any> => {
  const formattedIds = Array.isArray(params?.locationIds)
    ? params.locationIds.join(",")
    : params.locationIds;
  return await calculatorService
    .get(`${API_BASE_URL}/getGhgEmissionsAllData`, {
      params: {
        tenantId: params.tenantId,
        type: params.type,
        period: params.period,
        fromDate: params.startDate,
        toDate: params.toDate,
        esg_year: params.esg_year,
        page: params.page,
        limit: params.limit,
        locationIds: formattedIds,
      },
    })
    .then((d: AxiosResponse<Entity[]>) => d.data);
};

export const getStreamData = async (params: any): Promise<any> => {
  const formattedIds = Array.isArray(params?.locationIds)
    ? params.locationIds.join(",")
    : params.locationIds;
  return await calculatorService
    .get(`${API_BASE_URL}/getGhgEmissionsAllData`, {
      params: {
        tenantId: params.tenantId,
        type: params.type,
        period: params.period,
        fromDate: params.startDate,
        toDate: params.toDate,
        esg_year: params.esg_year,
        page: params.page,
        limit: params.limit,
        locationIds: formattedIds,
      },
    })
    .then((d: AxiosResponse<Entity[]>) => d.data);
};

// Mobile
export const getMobileData = async (params: any): Promise<any> => {
  const formattedIds = Array.isArray(params?.locationIds)
    ? params.locationIds.join(",")
    : params.locationIds;
  return await calculatorService
    .get(`${API_BASE_URL}/getGhgEmissionsAllData`, {
      params: {
        tenantId: params.tenantId,
        type: params.type,
        period: params.period,
        fromDate: params.startDate,
        toDate: params.toDate,
        esg_year: params.esg_year,
        page: params.page,
        limit: params.limit,
        locationIds: formattedIds,
      },
    })
    .then((d: AxiosResponse<Entity[]>) => d.data);
};

// Purchesd Gases
export const purchesdGasesData = async (params: any): Promise<any> => {
  const formattedIds = Array.isArray(params?.locationIds)
    ? params.locationIds.join(",")
    : params.locationIds;
  return await calculatorService
    .get(`${API_BASE_URL}/getGhgEmissionsAllData`, {
      params: {
        tenantId: params.tenantId,
        type: params.type,
        period: params.period,
        fromDate: params.startDate,
        toDate: params.toDate,
        esg_year: params.esg_year,
        page: params.page,
        limit: params.limit,
        locationIds: formattedIds,
      },
    })
    .then((d: AxiosResponse<Entity[]>) => d.data);
};

// fireSuppressionData1
export const fireSuppressionData = async (
  params: any,
): Promise<any[] | undefined> => {
  const formattedIds = Array.isArray(params?.locationIds)
    ? params.locationIds.join(",")
    : params.locationIds;
  return await calculatorService
    .get(`${API_BASE_URL}/getGhgEmissionsAllData`, {
      params: {
        tenantId: params.tenantId,
        type: params.type,
        period: params.period,
        fromDate: params.startDate,
        toDate: params.toDate,
        esgYear: params.esg_year,
        page: params.page,
        limit: params.limit,
        locationIds: formattedIds,
      },
    })
    .then((d: AxiosResponse<any[]>) => d.data);
};

// OffsetsGases
export const offsetsGasesData = async (params: any): Promise<any> => {
  const formattedIds = Array.isArray(params?.locationIds)
    ? params.locationIds.join(",")
    : params.locationIds;
  return await calculatorService
    .get(`${API_BASE_URL}/getGhgEmissionsAllData`, {
      params: {
        tenantId: params.tenantId,
        type: params.type,
        period: params.period,
        fromDate: params.startDate,
        toDate: params.toDate,
        esg_year: params.esgYear,
        page: params.page,
        limit: params.limit,
        locationIds: formattedIds,
      },
    })
    .then((d: AxiosResponse<Entity[]>) => d.data);
};

// no use
export const OffsetsGasesData = async (params: any): Promise<Entity[]> => {
  const formattedIds = Array.isArray(params?.locationIds)
    ? params.locationIds.join(",")
    : params.locationIds;
  return await calculatorService
    .get(`${API_BASE_URL}/getGhgEmissionsAllData`, {
      params: {
        tenantId: params.tenantId,
        type: params.type,
        period: params.period,
        fromDate: params.startDate,
        toDate: params.toDate,
        esgYear: params.esgYear,
        locationIds: formattedIds,
      },
    })
    .then((d: AxiosResponse<Entity[]>) => d.data);

  /// getGhgEmissionsRefrigerationAc
};
export const AcData = async (params: any): Promise<any> => {
  const formattedIds = Array.isArray(params?.locationIds)
    ? params.locationIds.join(",")
    : params.locationIds;
  return await calculatorService
    .get(`${API_BASE_URL}/getGhgEmissionsAllData`, {
      params: {
        tenantId: params.tenantId,
        type: params.type,
        period: params.period,
        fromDate: params.startDate,
        toDate: params.toDate,
        esg_year: params.esg_year,
        page: params.page,
        category: params.category,
        locationIds: formattedIds,
      },
    })
    .then((d: AxiosResponse<any>) => d.data);
};

//used
export const commutingData = async (
  params: any,
): Promise<IWASTE | undefined> => {
  const formattedIds = Array.isArray(params?.locationIds)
    ? params.locationIds.join(",")
    : params.locationIds;
  return await calculatorService
    .get(`${API_BASE_URL}/getGhgEmissionsAllData`, {
      params: {
        tenantId: params.tenantId,
        type: params.type,
        period: params.period,
        fromDate: params.startDate,
        toDate: params.toDate,
        esgYear: params.esgYear,
        page: params.page,
        limit: params.limit,
        locationIds: formattedIds,
      },
    })
    .then((d: AxiosResponse<IWASTE | undefined>) => d.data);
};

//used
export const travelData = async (params: any): Promise<IWASTE | undefined> => {
  const formattedIds = Array.isArray(params?.locationIds)
    ? params.locationIds.join(",")
    : params.locationIds;
  return await calculatorService
    .get(`${API_BASE_URL}/getGhgEmissionsAllData`, {
      params: {
        tenantId: params.tenantId,
        type: params.type,
        period: params.period,
        fromDate: params.startDate,
        toDate: params.toDate,
        esgYear: params.esgYear,
        page: params.page,
        limit: params.limit,
        locationIds: formattedIds,
      },
    })
    .then((d: AxiosResponse<IWASTE | undefined>) => d.data);
};

//used
export const upStreamData = async (
  params: any,
): Promise<IWASTE | undefined> => {
  const formattedIds = Array.isArray(params?.locationIds)
    ? params.locationIds.join(",")
    : params.locationIds;
  return await calculatorService
    .get(`${API_BASE_URL}/getGhgEmissionsAllData`, {
      params: {
        tenantId: params.tenantId,
        type: params.type,
        period: params.period,
        fromDate: params.startDate,
        toDate: params.toDate,
        esgYear: params.esgYear,
        page: params.page,
        limit: params.limit,
        locationIds: formattedIds,
      },
    })
    .then((d: AxiosResponse<IWASTE | undefined>) => d.data);
};

//create call
// -------------------------------------------------------------
// waste
export const useCreateWasteDataRow = () => {
  return useMutation({
    mutationKey: ["create-waste-row"],
    mutationFn: async (data: Partial<IWastePayload[]>) => {
      // delete data["id"];
      return await calculatorService.post(
        `${API_BASE_URL}/addGhgEmissionsData`,
        data,
      );
    },
  });
};

export const useCreateMobileDataRow = () => {
  return useMutation({
    mutationKey: ["create-mobile-row"],
    mutationFn: async (data: Partial<IWastePayload[]>) => {
      // delete data["id"];
      return await calculatorService.post(
        `${API_BASE_URL}/addGhgEmissionsData`,
        data,
      );
    },
  });
};
// pg
export const useCreatePgDataRow = () => {
  return useMutation({
    mutationKey: ["create-PG-row"],
    mutationFn: async (data: Partial<IPGPayload[]>) => {
      // delete data["id"];
      return await calculatorService.post(
        `${API_BASE_URL}/addGhgEmissionsData`,
        data,
      );
    },
  });
};
export const useCreateElectricityDataRow = () => {
  return useMutation({
    mutationKey: ["create-Electricity-row"],
    mutationFn: async (data: Partial<ElectricityPayload[]>) => {
      // delete data["id"];
      return await calculatorService.post(
        `${API_BASE_URL}/addGhgEmissionsData`,
        data,
      );
    },
  });
};
export const useCreateAcDataRow1 = () => {
  return useMutation({
    mutationKey: ["create-ac1-row"],
    mutationFn: async (data: Partial<ac1[]>) => {
      // delete data["id"];
      return await calculatorService.post(
        `${API_BASE_URL}/addGhgEmissionsData`,
        data,
      );
    },
  });
};

export const useCreateAcDataRow3 = () => {
  return useMutation({
    mutationKey: ["create-ac3-row"],
    mutationFn: async (data: Partial<any>) => {
      // delete data["id"];
      return await calculatorService.post(
        `${API_BASE_URL}/addGhgEmissionsData`,
        data,
      );
    },
  });
};

export const useCreateFireDataRow = () => {
  return useMutation({
    mutationKey: ["create-fire-row"],
    mutationFn: async (data: Partial<any>) => {
      // delete data["id"];
      return await calculatorService.post(
        `${API_BASE_URL}/addGhgEmissionsData`,
        data,
      );
    },
  });
};

export const useCreateStreamDataRow = () => {
  return useMutation({
    mutationKey: ["create-stream-row"],
    mutationFn: async (data: Partial<StreamPayload[]>) => {
      // delete data["id"];
      return await calculatorService.post(
        `${API_BASE_URL}/addGhgEmissionsData`,
        data,
      );
    },
  });
};

export const useCreateoffsetDataRow = () => {
  return useMutation({
    mutationKey: ["create-offset-row"],
    mutationFn: async (data: Partial<IOffsetPayload[]>) => {
      // delete data["id"];
      return await calculatorService.post(
        `${API_BASE_URL}/addGhgEmissionsData`,
        data,
      );
    },
  });
};

//business row
export const useCreatebusinessDataRow = () => {
  return useMutation({
    mutationKey: ["create-business-row"],
    mutationFn: async (data: Partial<IUpstreamPayload[]>) => {
      // delete data["id"];
      return await calculatorService.post(
        `${API_BASE_URL}/addGhgEmissionsData`,
        data,
      );
    },
  });
};

//upstream row
export const useCreateUpstreamDataRow = () => {
  return useMutation({
    mutationKey: ["create-upstream-row"],
    mutationFn: async (data: Partial<IUpstreamPayload[]>) => {
      // delete data["id"];
      return await calculatorService.post(
        `${API_BASE_URL}/addGhgEmissionsData`,
        data,
      );
    },
  });
};

//commmuting row
export const useCreateCommutingDataRow = () => {
  return useMutation({
    mutationKey: ["create-commuting-row"],
    mutationFn: async (data: Partial<IUpstreamPayload[]>) => {
      // delete data["id"];
      return await calculatorService.post(
        `${API_BASE_URL}/addGhgEmissionsData`,
        data,
      );
    },
  });
};

// business calculator
export const useCreatebusinessDataCalculator = () => {
  return useMutation({
    mutationKey: ["calculate-business-row"],
    mutationFn: async (data: { ghgEmissionsEntityList: any[] }) => {
      // delete data["id"];
      return await calculatorService.post<
        IUpstreamPayload & { co2_Emissions: number }
      >(`${API_BASE_URL}/calGhgForBusinessTravel`, data, {
        headers: {
          "ngrok-skip-browser-warning": true,
        },
      });
    },
  });
};

export const useCreateFireDataCalculator = () => {
  return useMutation({
    mutationKey: ["calculate-fire-row"],
    mutationFn: async (data: FireSuppPayload[]) => {
      // delete data["id"];
      return await calculatorService.post<
        FireSuppPayload & { co2_Emissions: number }
      >(`${API_BASE_URL}/calGhgForFireSuppression`, data, {
        headers: {
          "ngrok-skip-browser-warning": true,
        },
      });
    },
  });
};
export const useCreateFireDataCalculator2 = () => {
  return useMutation({
    mutationKey: ["calculate-fire2-row"],
    mutationFn: async (data: FireSuppPayload2[]) => {
      // delete data["id"];
      return await calculatorService.post<
        FireSuppPayload2 & { co2_Emissions: number }
      >(`${API_BASE_URL}/calGhgForFireSuppression`, data, {
        headers: {
          "ngrok-skip-browser-warning": true,
        },
      });
    },
  });
};
export const useCreateFireDataCalculator3 = () => {
  return useMutation({
    mutationKey: ["calculate-fire3-row"],
    mutationFn: async (data: FireSuppPayload3[]) => {
      // delete data["id"];
      return await calculatorService.post<
        FireSuppPayload3 & { co2_Emissions: number }
      >(`${API_BASE_URL}/calGhgForFireSuppression`, data, {
        headers: {
          "ngrok-skip-browser-warning": true,
        },
      });
    },
  });
};
// upstream calculator
export const useCreateUpStreamDataCalculator = () => {
  return useMutation({
    mutationKey: ["calculate-upstream-row"],
    mutationFn: async (data: { ghgEmissionsEntityList: any[] }) => {
      // delete data["id"];
      return await calculatorService.post<
        IUpstreamPayload & { co2_Emissions: number }
      >(`${API_BASE_URL}/calGhgForUpTransDis`, data, {
        headers: {
          "ngrok-skip-browser-warning": true,
        },
      });
    },
  });
};
// commuting calculator
export const useCreateCommutingDataCalculator = () => {
  return useMutation({
    mutationKey: ["calculate-commuting-row"],
    mutationFn: async (data: { ghgEmissionsEntityList: any[] }) => {
      // delete data["id"];
      return await calculatorService.post<
        IUpstreamPayload & { co2_Emissions: number }
      >(`${API_BASE_URL}/calGhgForCommuting`, data, {
        headers: {
          "ngrok-skip-browser-warning": true,
        },
      });
    },
  });
};

// create call
// Sationary
export const useCreateStationaryDataRow = () => {
  return useMutation({
    mutationKey: ["create-stationary-row"],
    mutationFn: async (data: Partial<IStationaryPayload[]>) => {
      // delete data["id"];
      return await calculatorService.post(
        `${API_BASE_URL}/addGhgEmissionsData`,
        data,
      );
    },
  });
};

// delete call
export const deleteWasteRow = async (id: any) => {
  return (
    await calculatorService.delete<Notification[]>(
      `${API_BASE_URL}/deleteGhgEmissionsData/${id}`,
    )
  ).data;
};

export const deleteWasteRowBulk = async (DeleteData: any) => {
  return (
    await calculatorService.delete<Notification[]>(
      `${API_BASE_URL}/deleteGhgEmissionsData`,
      {
        data: DeleteData, // This is the correct way for Axios
      },
    )
  ).data;
};

//get  call for caluculators

// -------------------------------------------------------------------------------------------------------------

// waste
export const useCreateWasteDataCalculator = () => {
  return useMutation({
    mutationKey: ["calculate-waste-row"],
    mutationFn: async (data: any) => {
      // delete data["id"];
      return await calculatorService.post<
        IWastePayload &
          {
            co2_Equivalent: any;
            co2_Emissions: number;
          }[]
      >(`${API_BASE_URL}/calGhgForWaste`, data, {
        headers: {
          "ngrok-skip-browser-warning": true,
        },
      });
    },
  });
};

// new gereic record calculate api scope 1
export const useCreateNewGenericRowDataCalculator = () => {
  return useMutation({
    mutationKey: ["calculate-Generic-row"],
    mutationFn: async (data: any) => {
      // delete data["id"];
      return await calculatorService.post<any>(
        `${API_BASE_URL}/generic/calculateGenericRecord`,

        data,
        {
          headers: {
            "ngrok-skip-browser-warning": true,
          },
        },
      );
    },
  });
};

export const useCreateMobileDataCalculator = () => {
  return useMutation({
    mutationKey: ["calculate-mobile-row"],
    mutationFn: async (data: any[]) => {
      // delete data["id"];
      return await calculatorService.post<
        IWastePayload &
          {
            co2_Equivalent: any;
            co2_Emissions: number;
          }[]
      >(`${API_BASE_URL}/calGhgForMobileSources`, data, {
        headers: {
          "ngrok-skip-browser-warning": true,
        },
      });
    },
  });
};
// PG
export const useCreatePgDataCalculator = () => {
  return useMutation({
    mutationKey: ["calculate-Pg-row"],
    mutationFn: async (data: { ghgEmissionsEntityList: any[] }) => {
      // delete data["id"];
      return await calculatorService.post<
        IPGPayload &
          {
            co2_Equivalent: any;
            co2_Emissions: number;
          }[]
      >(`${API_BASE_URL}/calGhgForPurchasedGases`, data);
    },
  });
};
export const useCreateElectricityDataCalculator = () => {
  return useMutation({
    mutationKey: ["calculate-electricity-row"],
    mutationFn: async (data: { ghgEmissionsEntityList: any[] }) => {
      // delete data["id"];
      return await calculatorService.post<
        ElectricityPayload &
          {
            co2_Equivalent: any;
            n2o_Emissions: any;
            ch4_Emissions: any;
            co2_Emissions: number;
          }[]
      >(`${API_BASE_URL}/calGhgForElectricity`, data, {
        headers: {
          "ngrok-skip-browser-warning": true,
        },
      });
    },
  });
};

export const useCreateAc1DataCalculator1 = () => {
  return useMutation({
    mutationKey: ["calculate-ac1-row"],
    mutationFn: async (data: ac1[]) => {
      // delete data["id"];
      return await calculatorService.post<
        ac1 &
          {
            co2_Equivalent: any;
            n2o_Emissions: any;
            ch4_Emissions: any;
            co2_Emissions: any;
          }[]
      >(`${API_BASE_URL}/calGhgForRefrigerationAc`, data);
    },
  });
};
export const useCreateAc1DataCalculator3 = () => {
  return useMutation({
    mutationKey: ["calculate-ac3-row"],
    mutationFn: async (data: any[]) => {
      // delete data["id"];
      return await calculatorService.post<
        ac1 &
          {
            co2_Equivalent: any;
            n2o_Emissions: any;
            ch4_Emissions: any;
            co2_Emissions: any;
          }[]
      >(`${API_BASE_URL}/calGhgForRefrigerationAc`, data);
    },
  });
};
export const useCreateAc1DataCalculator2 = () => {
  return useMutation({
    mutationKey: ["calculate-ac2-row"],
    mutationFn: async (data: ac2[]) => {
      // delete data["id"];
      return await calculatorService.post<
        ac2 &
          {
            co2_Equivalent: any;
            n2o_Emissions: any;
            ch4_Emissions: any;
            co2_Emissions: any;
          }[]
      >(`${API_BASE_URL}/calGhgForRefrigerationAc`, data);
    },
  });
};
//
export const useCreateStreamDataCalculator = () => {
  return useMutation({
    mutationKey: ["calculate-stream-row"],
    mutationFn: async (data: { ghgEmissionsEntityList: any[] }) => {
      // delete data["id"];
      return await calculatorService.post<
        StreamPayload &
          {
            co2_Equivalent: any;
            n2o_Emissions: any;
            ch4_Emissions: any;
            co2_Emissions: number;
          }[]
      >(`${API_BASE_URL}/calGhgForSteam`, data, {
        headers: {
          "ngrok-skip-browser-warning": true,
        },
      });
    },
  });
};

export const useCreateoffsetDataCalculator = () => {
  return useMutation({
    mutationKey: ["calculate-offset-row"],
    mutationFn: async (data: { ghgEmissionsEntityList: any[] }) => {
      // delete data["id"];
      return await calculatorService.post<
        IOffsetPayload &
          {
            co2_Equivalent: any;
            co2_Emissions: number;
          }[]
      >(`${API_BASE_URL}/calGhgForOffsets`, data, {
        headers: {
          "ngrok-skip-browser-warning": true,
        },
      });
    },
  });
};

// ---------------------------------------------
//  call calculaotor
//create and update stationary
export const useCreateStationDataCalculator = () => {
  return useMutation({
    mutationKey: ["calculate-Stationary-row"],
    mutationFn: async (data: { ghgEmissionsEntityList: any[] }) => {
      // delete data["id"];
      return await calculatorService.post<
        IStationaryPayload & { co2_Emissions: number }
      >(`${API_BASE_URL}/calGhgForStationaryCombustion`, data);
    },
  });
};
