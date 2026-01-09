import { getAuth, removeAuth } from "@/app/modules/auth";
import axios, { AxiosError } from "axios";
import { endOfMonth, getUnixTime } from "date-fns";
import { Md5G } from "react-icons/md";

const MONTHS = {
  january: "01",
  february: "02",
  march: "03",
  april: "04",
  may: "05",
  june: "06",
  july: "07",
  august: "08",
  september: "09",
  october: "10",
  november: "11",
  december: "12",
};
export const SelctedMonth = {
  M1: 0,
  M2: 1,
  M3: 2,
  M4: 3,
  M5: 4,
  M6: 5,
  M7: 6,
  M8: 7,
  M9: 8,
  M10: 9,
  M11: 10,
  M12: 11,
};

const getDate = (newParams: any) => {
  // First day of the month in UTC

  let firstDay = new Date(
    Date.UTC(newParams.year, SelctedMonth[`${newParams["month"]}`], 1),
  ); // month is 0-indexed

  // Last day of the month in UTC
  // let nextMonth = new Date(
  //   Date.UTC(newParams.year, SelctedMonth[`${newParams["month"]}`] + 1,11,59,59,999),
  // ); // Move to the next month

  const getLastDate = new Date(
    newParams.year,
    SelctedMonth[`${newParams["month"]}`] + 1,
    0,
  ).getDate();
  let nextMonth = new Date(
    Date.UTC(
      newParams.year,
      SelctedMonth[`${newParams["month"]}`],
      getLastDate,
      23,
      59,
      59,
      999,
    ),
  );
  // nextMonth.setUTCDate(0); // Go back one day to get the last day of the current month

  // Return the timestamps in milliseconds in UTC/GMT
  return {
    firstDayTimestamp: firstDay.getTime(),
    lastDayTimestamp: nextMonth.getTime(),
  };
};

function getQuarterTimestamps(params) {
  let firstMonth, lastMonth, lastDay;

  // Determine the months based on the quarter
  switch (params?.quarter) {
    case "Q1":
      firstMonth = 0; // January
      lastMonth = 2; // March
      lastDay = 31;
      break;
    case "Q2":
      firstMonth = 3; // April
      lastMonth = 5; // June
      lastDay = 30;
      break;
    case "Q3":
      firstMonth = 6; // July
      lastMonth = 8; // September
      lastDay = 30;
      break;
    case "Q4":
      firstMonth = 9; // October
      lastMonth = 11; // December
      lastDay = 31;
      break;
  }

  // First day of the quarter
  let firstDay = new Date(Date.UTC(params.year, firstMonth, 1));

  // Last day of the quarter
  let lastDayOfQuarter = new Date(
    Date.UTC(params.year, lastMonth, lastDay, 23, 59, 59, 999),
  );

  // Return the timestamps in milliseconds
  return {
    firstDayTimestamp: firstDay.getTime(),
    lastDayTimestamp: lastDayOfQuarter.getTime(),
  };
}

// Create's a Start day for a given month and year.
const getStartDateFromFilters = (filters: BaseDashboardFilters) => {
  return new Date(`${filters.year}-${MONTHS[filters.month]}-01`);
};

// Create's End of the day for the month.
const getEndOfMonthFromStartDate = (fromDate: Date) => {
  return endOfMonth(fromDate);
};

const API_BASE_URL = `${import.meta.env.REACT_APP_API_URL}/dashboard`;

const dashboardService = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    Authorization: `Bearer ${getAuth()?.token}`,
  },
});

dashboardService.interceptors.request.use((request) => {
  const token = getAuth()?.token;
  if (token) {
    request.headers["Authorization"] = `Bearer ${token}`;
  }

  const newParams = {
    ...request.params,
    tenantId: getAuth()?.tenantId,
    esgYear: request.params?.year,
  } as Partial<BaseDashboardFilters> & Record<string, any>;

  // If the filter is `W` means weekly we need to filter the `month` data and let frontend do the filters

  if (newParams["period"] === "M") {
    // const fromDate = getStartDateFromFilters(newParams as BaseDashboardFilters);
    // const toDate = getEndOfMonthFromStartDate(fromDate);
    const timeStamp = getDate(newParams);
    newParams["fromDate"] = timeStamp?.firstDayTimestamp;
    newParams["toDate"] = timeStamp?.lastDayTimestamp;
  }

  if (newParams["period"] === "Q") {
    // const fromDate = getStartDateFromFilters(newParams as BaseDashboardFilters);
    // const toDate = getEndOfMonthFromStartDate(fromDate);
    let timestamps = getQuarterTimestamps(newParams);
    newParams["fromDate"] = timestamps?.firstDayTimestamp;
    newParams["toDate"] = timestamps?.lastDayTimestamp;
  }
  if (Object.keys(newParams ?? {}).includes("year")) {
    delete newParams["year"];
  }
  request.params = newParams;
  return request;
});

dashboardService.interceptors.response.use(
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

export { dashboardService };
