import dayjs from "dayjs";
import toast from "react-hot-toast";

/**
 *
 * @param  data Array of the data that filter should apply to
 * @param filterType Type of Filter
 * @param filterByKey Do filter on what property of object
 * @param filterRange if the filter has multiple values filter based on the range.
 * @returns
 */
export function useFilter<
  T extends { fromDate: number; toDate: number; period?: string },
>(
  data: T[],
  filterType: FilterType,
  filterByKey: string,
  filterRange: string | [string, string],
) {
  if (!data) {
    return [];
  }

  if (filterType === FilterType.QUARTER) {
    return data.filter((item) => {
      for (const filterKey of ["Q1", "Q2", "Q3", "Q4"]) {
        if (item[filterByKey].includes(filterKey)) {
          return true;
        }
      }
    });
  }

  if (filterType === FilterType.YEARLY) {
    return data.filter((item) => {
      const itemFromDate = dayjs.unix(item.fromDate);
      const itemToDate = dayjs.unix(item.toDate);

      if (typeof filterRange === "string") {
        if (
          itemFromDate.year() === Number.parseInt(filterRange) ||
          itemToDate.year() === Number.parseInt(filterRange)
        ) {
          return true;
        }

        return false;
      }

      // if the items `fromDate` year is <=> in passed range
      if (
        itemFromDate.year() >= Number.parseInt(filterRange[0]) ||
        itemFromDate.year() <= Number.parseInt(filterRange[0])
      ) {
        return true;
      }

      if (
        itemToDate.year() >= Number.parseInt(filterRange[1]) ||
        itemToDate.year() <= Number.parseInt(filterRange[1])
      ) {
        return true;
      }
    });
  }

  if (filterType === FilterType.MONTHLY) {
    return data
      .filter((item) => {
        // Filter all monthly records
        return item.period?.includes("Monthly");
      })
      .filter((item) => {
        // Again filter records based on Year
        const monthYear = dayjs.unix(item.fromDate);
        if (monthYear.year() === Number.parseInt(filterRange as string)) {
          return true;
        }
        return false;
      });
  }

  if (filterType === FilterType.CUSTOM) {
    toast("Not implemented");
    return data;
  }

  return data;
}
