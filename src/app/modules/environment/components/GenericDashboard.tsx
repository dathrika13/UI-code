import React, { FC } from "react";
import ReactApexChart from "react-apexcharts";
import { useIntl } from "react-intl";
import { formatNumbers } from "@/app/utils/formatNumber";
import { fetchGeneric } from "../api";
import { useQuery } from "@tanstack/react-query";
import { Loader } from "@/app/components/Loader";
import { EmptyState } from "@/app/components/Error";
import { useMemo } from "react";
import { SelctedMonth } from "@/app/pages/dashboard/apis/dashboardservice";

interface GenericDashboardProps {
  filters?: any;
  showTypeChart?: string;
  category?: string;
  subCategory?: string;
  color?: string[];
  scopeList?: string[];
  yaxistitle?: string;
  unit?: string;
  route?: string;
  apicategory?: string;
}

const months = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const quarters = ["Q1", "Q2", "Q3", "Q4"];
const MonthsQ1 = ["Jan", "Feb", "Mar"];
const MonthsQ2 = ["Apr", "May", "Jun"];
const MonthsQ3 = ["Jul", "Aug", "Sep"];
const MonthsQ4 = ["Oct", "Nov", "Dec"];

const GenericDashboard: FC<GenericDashboardProps> = ({
  filters = {},
  showTypeChart = "bar",
  category = "",
  subCategory = "",
  color = ["#E91E63", "#9C27B0", "#42d65d", "#95daf7", "#cf7438"],
  scopeList = [],
  yaxistitle = "Metric tons of CO2 equivalent",
  unit = "tCO2e",
  apicategory = "",
}) => {
  const intl = useIntl();

  const params = {
    ...filters,
    category: apicategory,
    subCategory: subCategory,
    scopeList: scopeList,
  };

  const {
    data: pgsGoodsData,
    isLoading,
    isError,
  } = useQuery({
    queryKey: [
      "wast-mangement",
      filters.period,
      filters.yearselection,
      filters.quarter,
      filters.year,
      filters.fromDate,
      showTypeChart,
    ],
    queryFn: () => fetchGeneric(params),
    enabled: !!filters?.period && !!filters?.year,
    refetchOnWindowFocus: false,
  });

  function getQuarterFromDate(timestamp: number): string {
    const date = new Date(timestamp);
    const month = date.getUTCMonth(); // 0-based index
    if (month >= 0 && month <= 2) return "Q1";
    if (month >= 3 && month <= 5) return "Q2";
    if (month >= 6 && month <= 8) return "Q3";
    return "Q4";
  }

  const { chartData, chartLabels, yAxisMax } = useMemo(() => {
    if (!pgsGoodsData?.data?.length) {
      let label: any[] = [];
      let data: any[] = [];
      const year = Number(filters?.year);
      switch (filters?.yearselection) {
        case "L3":
          label = [year - 4, year - 3, year - 2, year - 1, year];
          data = [0, 0, 0, 0, 0];
          break;
        case "M":
          label = months;
          data = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
          break;
        case "Q":
          label = quarters;
          data = [0, 0, 0, 0];
          break;
        default:
          label = ["No Data"];
          data = [0];
          break;
      }

      return {
        chartData: [
          {
            name: intl.formatMessage({ id: category }),
            data: data,
          },
        ],
        chartLabels: label,
        yAxisMax: 1000, // Default max if no data
      };
    }

    const sortedData = (pgsGoodsData?.data as SingleBarChart[])?.sort(
      (a, b) => (a?.fromDate || 0) - (b?.fromDate || 0),
    );

    // Get unique subcategories and initialize labels
    const subCategories = [...new Set(sortedData?.map((d) => d?.subCategory))];
    let labels: string[] = [];

    // Track which subcategories have data for each label
    const labelSubcategoryMap = new Map<string, Set<string>>();

    // Determine labels based on filter period
    if (filters.period === "C") {
      // For custom period, generate labels as "Month/Year" (e.g., "Jan/2021")
      const uniqueDates = new Set<string>();
      sortedData?.forEach((d) => {
        if ((d?.value || 0) > 0) {
          const date = new Date(d.fromDate);
          const month = months[date.getUTCMonth()];
          const year = date.getUTCFullYear();
          const label = `${month}/${year}`;
          uniqueDates.add(label);
        }
      });
      labels = Array.from(uniqueDates).sort((a, b) => {
        const [monthA, yearA] = a.split("/");
        const [monthB, yearB] = b.split("/");
        const dateA = new Date(`${monthA} 1, ${yearA}`);
        const dateB = new Date(`${monthB} 1, ${yearB}`);
        return dateA.getTime() - dateB.getTime();
      });
    } else if (filters?.period === "Q") {
      let quarterMonths: string[] = [];
      if (filters?.quarter === "Q1") quarterMonths = MonthsQ1;
      else if (filters?.quarter === "Q2") quarterMonths = MonthsQ2;
      else if (filters?.quarter === "Q3") quarterMonths = MonthsQ3;
      else if (filters?.quarter === "Q4") quarterMonths = MonthsQ4;
      labels = quarterMonths;
    } else if (filters?.yearselection === "M") {
      if (
        filters?.period === "M" &&
        filters?.month &&
        filters?.month?.startsWith("M")
      ) {
        const monthIndex =
          SelctedMonth[filters?.month as keyof typeof SelctedMonth];
        labels = [months[monthIndex]];
      } else {
        labels = months;
      }
    } else if (filters?.yearselection === "Q") {
      labels = quarters;
    } else if (/^L\d+$/.test(filters?.yearselection || "")) {
      const year = Number(filters?.year);
      labels = [year - 4, year - 3, year - 2, year - 1, year].map(String);
    }

    // Initialize the map for each label
    labels?.forEach((label) => {
      labelSubcategoryMap.set(label, new Set<string>());
    });

    // Populate subcategories for each label
    if (filters?.period === "C") {
      sortedData?.forEach((d) => {
        if ((d?.value || 0) > 0) {
          const date = new Date(d?.fromDate || 0);
          const month = months[date.getUTCMonth()];
          const year = date.getUTCFullYear();
          const label = `${month}/${year}`;
          if (labels.includes(label)) {
            labelSubcategoryMap.get(label)?.add(d?.subCategory || "");
          }
        }
      });
    } else if (filters?.period === "Q") {
      sortedData?.forEach((d) => {
        const month = new Date(d?.fromDate || 0).getUTCMonth();
        const monthLabel = months[month];
        const subCat = d?.subCategory;

        let quarterMonths: string[] = [];
        if (filters?.quarter === "Q1") quarterMonths = MonthsQ1;
        else if (filters?.quarter === "Q2") quarterMonths = MonthsQ2;
        else if (filters?.quarter === "Q3") quarterMonths = MonthsQ3;
        else if (filters?.quarter === "Q4") quarterMonths = MonthsQ4;

        if (quarterMonths?.includes(monthLabel) && (d?.value || 0) > 0) {
          labelSubcategoryMap.get(monthLabel)?.add(subCat || "");
        }
      });
    } else if (filters?.yearselection === "M") {
      if (
        filters?.period === "M" &&
        filters?.month &&
        filters?.month?.startsWith("M")
      ) {
        const monthIndex =
          SelctedMonth[filters?.month as keyof typeof SelctedMonth];
        const selectedMonth = months[monthIndex];

        sortedData?.forEach((d) => {
          const month = new Date(d?.fromDate || 0).getUTCMonth();
          if (month === monthIndex && (d?.value || 0) > 0) {
            labelSubcategoryMap.get(selectedMonth)?.add(d?.subCategory || "");
          }
        });
      } else {
        sortedData?.forEach((d) => {
          const month = new Date(d?.fromDate || 0).getUTCMonth();
          const monthLabel = months[month];
          if ((d?.value || 0) > 0) {
            labelSubcategoryMap.get(monthLabel)?.add(d?.subCategory || "");
          }
        });
      }
    } else if (filters?.yearselection === "Q") {
      sortedData?.forEach((d) => {
        const quarter = getQuarterFromDate(d?.fromDate || 0);
        if ((d?.value || 0) > 0) {
          labelSubcategoryMap.get(quarter)?.add(d?.subCategory || "");
        }
      });
    } else if (/^L\d+$/.test(filters?.yearselection || "")) {
      sortedData?.forEach((d) => {
        const yearString = d?.esgYear?.toString();
        if (labels?.includes(yearString || "") && (d?.value || 0) > 0) {
          labelSubcategoryMap.get(yearString || "")?.add(d?.subCategory || "");
        }
      });
    }

    // Prepare data for subcategories that have values in at least one period
    const modifiedSeries: Array<{
      name: string;
      data: Array<number | null>;
    }> = [];

    // Track which subcategories to include in the legend
    const activeSubcats = new Set<string>();

    // Create structured data for each subcategory
    subCategories?.forEach((subCat) => {
      const values: Array<number | null> = [];
      let hasData = false;

      labels?.forEach((label) => {
        const subcatsForLabel =
          labelSubcategoryMap.get(label) || new Set<string>();

        let value = 0;
        const dataPoint = sortedData?.find((d) => {
          if (filters?.period === "C") {
            const date = new Date(d?.fromDate || 0);
            const month = months[date.getUTCMonth()];
            const year = date.getUTCFullYear();
            const dataLabel = `${month}/${year}`;
            return d?.subCategory === subCat && dataLabel === label;
          } else if (filters?.period === "Q") {
            const month = new Date(d?.fromDate || 0).getUTCMonth();
            const monthLabel = months[month];
            return d?.subCategory === subCat && monthLabel === label;
          } else if (filters?.yearselection === "M") {
            if (
              filters?.period === "M" &&
              filters?.month &&
              filters?.month?.startsWith("M")
            ) {
              const monthIndex =
                SelctedMonth[filters?.month as keyof typeof SelctedMonth];
              return (
                d?.subCategory === subCat &&
                new Date(d?.fromDate || 0).getUTCMonth() === monthIndex
              );
            } else {
              const month = new Date(d?.fromDate || 0).getUTCMonth();
              return d?.subCategory === subCat && months[month] === label;
            }
          } else if (filters?.yearselection === "Q") {
            return (
              d?.subCategory === subCat &&
              getQuarterFromDate(d?.fromDate || 0) === label
            );
          } else if (/^L\d+$/.test(filters?.yearselection || "")) {
            return (
              d?.subCategory === subCat && d?.esgYear?.toString() === label
            );
          }
          return false;
        });

        if (dataPoint) {
          value = dataPoint?.value || 0;
        }

        if (subcatsForLabel.has(subCat || "")) {
          values.push(value);
          hasData = true;
        } else {
          values.push(null);
        }
      });

      if (hasData) {
        modifiedSeries.push({
          name: subCat || "",
          data: values,
        });
        activeSubcats.add(subCat || "");
      }
    });

    // Calculate the maximum value for y-axis
    let maxValue = 0;
    modifiedSeries?.forEach((subCatSeries) => {
      const nonNullValues = subCatSeries?.data?.filter(
        (val) => val !== null,
      ) as number[];
      if (nonNullValues?.length > 0) {
        const subCatMax = Math.max(...nonNullValues);
        maxValue = Math.max(maxValue, subCatMax);
      }
    });

    let yAxisMax = maxValue * 1.1;
    yAxisMax = Math.max(yAxisMax, 50);

    return {
      chartData:
        modifiedSeries?.length > 0
          ? modifiedSeries
          : [
              {
                name: intl.formatMessage({ id: category }),
                data: labels.map(() => 0),
              },
            ],
      chartLabels: labels,
      yAxisMax,
    };
  }, [pgsGoodsData, filters, intl, category]);

  const chartOptions: any = {
    chart: {
      type: showTypeChart,
      height: 350,
      stacked: false,
      toolbar: { show: false },
      zoom: { enabled: false },
      animations: {
        enabled: true,
        dynamicAnimation: {
          speed: 350,
        },
      },
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "90%",
        distributed: false,
        dataLabels: {
          position: "top",
        },
        borderRadius: 4,
      },
    },
    states: {
      hover: {
        filter: {
          type: "lighten",
          value: 0.04,
        },
      },
      active: {
        filter: {
          type: "darken",
          value: 0.1,
        },
      },
    },
    dataLabels: {
      enabled: false,
    },
    stroke: {
      show: true,
      width: showTypeChart === "bar" ? 1 : 2,
      colors: showTypeChart === "bar" ? ["#fff"] : undefined,
      curve: "smooth",
    },
    markers: {
      size: showTypeChart === "line" ? 4 : 0,
      hover: { size: 6 },
    },
    xaxis: {
      categories: chartLabels,
      // tickPlacement: "on",
      labels: {
        style: { fontSize: "14px" },
      },
      axisBorder: {
        show: true,
      },
      axisTicks: {
        show: true,
      },
    },
    grid: {
      borderColor: "#e0e0e0",
      row: {
        colors: ["transparent", "transparent"],
        opacity: 0.2,
      },
    },
    yaxis: {
      title: {
        text: intl.formatMessage({ id: yaxistitle }),
        offsetX: 7,
      },
      labels: {
        formatter: (value: number) => formatNumbers(value),
      },
      min: 0,
      max: yAxisMax,
      tickAmount: 5,
      forceNiceScale: true,
    },
    colors: color,
    fill: {
      opacity: 1,
    },
    legend: {
      position: "bottom",
      horizontalAlign: "center",
      offsetX: 40,
      showForZeroSeries: false,
    },
    tooltip: {
      y: {
        formatter: (value: number) =>
          `${
            value?.toLocaleString(undefined, {
              minimumFractionDigits: 0,
              maximumFractionDigits: 2,
            }) || "0"
          } ${unit}`,
      },
    },
  };

  if (isLoading) return <Loader />;
  if (isError) return <EmptyState isError />;

  return (
    <div className="mixed-chart">
      {chartData && (
        <ReactApexChart
          options={chartOptions}
          series={chartData}
          type={showTypeChart === "bar" ? "bar" : "line"}
          height={350}
        />
      )}
    </div>
  );
};

export default GenericDashboard;
