import dayjs from "dayjs";
import { getWeekOfMonth, fromUnixTime } from "date-fns";
import quarter from "dayjs/plugin/quarterOfYear";

dayjs.extend(quarter);

const MONTHS = {
  0: "Jan",
  1: "Feb",
  2: "Mar",
  3: "Apr",
  4: "May",
  5: "Jun",
  6: "Jul",
  7: "Aug",
  8: "Sep",
  9: "Oct",
  10: "Nov",
  11: "Dec",
};

export const getLabelByFilter = <
  T extends {
    fromDate?: number;
    toDate?: number;
    esgYear: number;
    period: BaseDashboardFilters["period"] | string;
  },
>(
  data: T,
  type: any,
): string => {
  if (type?.period === "Y" && type?.yearselection === "M" && data?.fromDate) {
    // return data.esgYear.toString();
    const date = new Date(data?.fromDate);

    // Get the month number (0-11), add 1 to get 1-12
    const month = date.getUTCMonth();
    // console.log(periodValue.get("month"));

    return MONTHS[month]?.toString();
  }
  if (type?.period === "Y" && type?.yearselection === "L3" && data?.fromDate) {
    // return data.esgYear.toString();
    const date = new Date(data?.fromDate);

    // Get the month number (0-11), add 1 to get 1-12
    // const month = date.getUTCMonth();
    // console.log(periodValue.get("month"));
    return data?.esgYear.toString();
  }
  if (type?.period === "Y" && type?.yearselection === "Q" && data.fromDate) {
    // return data.esgYear.toString();
    const date = new Date(data?.fromDate);

    // Get the month number (0-11), add 1 to get 1-12
    const month = date.getUTCMonth();
    return MONTHS[month]?.toString();
  }

  if (type?.period === "M" && data?.fromDate) {
    const date = new Date(data.fromDate);

    const month = date.getUTCMonth();
    console.log(month);

    console.log(MONTHS[month]?.toString());
    return MONTHS[month]?.toString();
  }

  if (type?.period === "Q" && data?.fromDate && data?.toDate) {
    // const quarter = dayjs(data.fromDate).quarter();

    // return `Quarter ${quarter} ${data.esgYear}`;
    const date = new Date(data?.fromDate);

    // Get the month number (0-11), add 1 to get 1-12
    const month = date.getUTCMonth();
    // console.log(periodValue.get("month"));

    console.log(MONTHS[month]?.toString());
    return MONTHS[month]?.toString();
  }

  // if (type === "W" && data.fromDate) {
  //   const weekOfMonth = getWeekOfMonth(fromUnixTime(data.fromDate));

  //   return `Week ${weekOfMonth}`;
  // }

  return data.esgYear.toString();
};
