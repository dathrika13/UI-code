import React, { FC, useMemo } from "react";
import ReactApexChart from "react-apexcharts";
import { ApexOptions } from "apexcharts";
import { useIntl } from "react-intl";
import { formatNumbers } from "@/app/utils/formatNumber";
import { fetchGeneric, fetchWaterEfficiency } from "../api";
import { useQuery } from "@tanstack/react-query";
import { Loader } from "@/app/components/Loader";
import { EmptyState } from "@/app/components/Error";
import { SelctedMonth } from "@/app/pages/dashboard/apis/dashboardservice";

interface EfficiencyChartProps {
  filters: BaseDashboardFilters;
  showTypeChart?: string;
  locationId?: LocationDashboard[];
  titel?: string;
  color?: string[];
  category: string;
  subCategory: string;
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

const EfficiencyChart: FC<EfficiencyChartProps> = ({
  filters,
  showTypeChart = "line",
  locationId = [],
  titel,
  subCategory,
  category,
  color,
}) => {
  const intl = useIntl();
  const params = {
    ...filters,
    category: category,
    subCategory: subCategory,
    locationIds: locationId?.map((el) => el.id),
  };
  console.log("locationID", locationId, params);

  const {
    data: waterWineData,
    isLoading,
    isError,
  } = useQuery({
    queryKey: [
      category + filters?.year + locationId?.length + subCategory,
      filters.fromDate,
      filters.period,
      filters.yearselection,
      showTypeChart,
      locationId,
    ],
    queryFn: () => fetchWaterEfficiency(params),
    enabled: !!filters.period && !!filters.year,
    refetchOnWindowFocus: false,
  });

  console.log("Raw water wine data loaded:", waterWineData);

  function getQuarterFromDate(timestamp: number): string {
    const date = new Date(timestamp);
    const month = date.getUTCMonth(); // 0-based index
    if (month >= 0 && month <= 2) return "Q1";
    if (month >= 3 && month <= 5) return "Q2";
    if (month >= 6 && month <= 8) return "Q3";
    return "Q4";
  }

  const { chartData, chartLabels, yAxisMax } = useMemo(() => {
    // Use locationId prop as the source of truth for all locations to display
    const allLocationData = locationId.length > 0 ? locationId : [];
    const allLocationIds = allLocationData.map((loc) => loc.id);

    if (!waterWineData?.data?.length && allLocationData.length === 0) {
      return {
        chartData: [
          {
            name: "Location 1",
            data: [0],
          },
        ],
        chartLabels: [""],
        yAxisMax: 10,
      };
    }

    const sortedData = waterWineData?.data
      ? (waterWineData.data as any[]).sort((a, b) => a.fromDate - b.fromDate)
      : [];

    // Use all locationIds from props, not just from response data
    const locationIds =
      allLocationIds.length > 0
        ? allLocationIds
        : [...new Set(sortedData.map((d) => d.locationId))];

    // Create a comprehensive mapping of locationId to locationName
    // Priority: 1. API response data, 2. Props data as fallback
    const locationNameMap = new Map<number, string>();

    // First, add location names from props (fallback data)
    allLocationData.forEach((loc) => {
      locationNameMap.set(loc.id, loc.locationName);
    });

    // Then, override with API response data if available (more up-to-date)
    sortedData.forEach((d) => {
      if (d.locationId && d.locationName) {
        locationNameMap.set(d.locationId, d.locationName);
      }
    });

    // Helper function to get location name with proper fallback
    const getLocationName = (locationId: number): string => {
      return locationNameMap.get(locationId) || `Location ${locationId}`;
    };

    let labels: string[] = [];
    let series: { name: string; data: number[] }[] = [];

    // Check yearselection first (most specific), then period
    if (filters.yearselection === "M") {
      // Monthly selection - check if specific month or all months
      if (
        filters.period === "M" &&
        filters.month &&
        filters.month.startsWith("M")
      ) {
        const monthIndex =
          SelctedMonth[filters.month as keyof typeof SelctedMonth];
        labels = [months[monthIndex]];
        series = locationIds.map((locationId) => {
          const monthDataMap = new Map<string, number>([
            [months[monthIndex], 0],
          ]);
          sortedData
            .filter((d) => d.locationId === locationId)
            .forEach((d) => {
              const month = new Date(d.fromDate).getUTCMonth();
              if (month === monthIndex) {
                monthDataMap.set(months[month], Number(d.value) || 0);
              }
            });
          return {
            name: getLocationName(locationId),
            data: [monthDataMap.get(months[monthIndex]) ?? 0],
          };
        });
      } else {
        // Show all months
        labels = months;
        series = locationIds.map((locationId) => {
          const monthDataMap = new Map<string, number>(
            months.map((m) => [m, 0]),
          );
          sortedData
            .filter((d) => d.locationId === locationId)
            .forEach((d) => {
              const month = new Date(d.fromDate).getUTCMonth();
              const monthLabel = months[month];
              monthDataMap.set(monthLabel, Number(d.value) || 0);
            });
          return {
            name: getLocationName(locationId),
            data: months.map((m) => monthDataMap.get(m) ?? 0),
          };
        });
      }
    } else if (filters.yearselection === "Q") {
      // Quarterly selection
      labels = quarters;
      series = locationIds.map((locationId) => {
        const quarterDataMap = new Map<string, number>(
          quarters.map((q) => [q, 0]),
        );
        sortedData
          .filter((d) => d.locationId === locationId)
          .forEach((d) => {
            const quarter = getQuarterFromDate(d.fromDate);
            quarterDataMap.set(
              quarter,
              quarterDataMap.get(quarter)! + (Number(d.value) || 0),
            );
          });
        return {
          name: getLocationName(locationId),
          data: quarters.map((q) => quarterDataMap.get(q) ?? 0),
        };
      });
    } else if (/^L\d+$/.test(filters.yearselection) || filters.period === "Y") {
      // Yearly selection (Last N years)
      const year = Number(filters.year);
      labels = [year - 4, year - 3, year - 2, year - 1, year].map(String);

      series = locationIds.map((locationId) => {
        const yearDataMap = new Map<string, number>(labels.map((y) => [y, 0]));

        sortedData
          .filter((d) => d.locationId === locationId)
          .forEach((d) => {
            const yearFromData = d.esgYear
              ? d.esgYear.toString()
              : new Date(d.fromDate).getFullYear().toString();
            if (
              labels.includes(yearFromData) &&
              d.value !== null &&
              d.value !== undefined
            ) {
              const currentValue = yearDataMap.get(yearFromData) || 0;
              yearDataMap.set(yearFromData, currentValue + Number(d.value));
            }
          });

        return {
          name: getLocationName(locationId),
          data: labels.map((y) => yearDataMap.get(y) || 0),
        };
      });
    } else if (filters.period === "C") {
      labels = [];
      series = [];
      if (sortedData && sortedData.length > 0) {
        const dateDataMap = new Map<string, number[]>();

        sortedData
          .sort((a, b) => a.fromDate - b.fromDate)
          .forEach((d) => {
            if (d.value > 0) {
              const date = new Date(d.fromDate);
              const month = months[date.getUTCMonth()];
              const year = date.getUTCFullYear();
              const label = `${month}/${year}`;
              if (!dateDataMap.has(label)) {
                dateDataMap.set(label, []);
              }
            }
          });

        labels = Array.from(dateDataMap.keys());

        series = locationIds.map((locationId) => {
          const monthYearDataMap = new Map<string, number>(
            labels.map((label) => [label, 0]),
          );

          sortedData
            .filter((d) => d.locationId === locationId)
            .forEach((d) => {
              if (d.value > 0) {
                const date = new Date(d.fromDate);
                const month = months[date.getUTCMonth()];
                const year = date.getUTCFullYear();
                const label = `${month}/${year}`;
                monthYearDataMap.set(label, d.value);
              }
            });

          return {
            name: getLocationName(locationId),
            data: labels.map((label) => monthYearDataMap.get(label) ?? 0),
          };
        });
      } else {
        labels = ["No Data"];
        series = [
          {
            name:
              allLocationData.length > 0
                ? allLocationData[0].locationName
                : "Location 1",
            data: [0],
          },
        ];
      }
    } else if (filters.period === "Q") {
      let quarterMonths: string[] = [];
      if (filters.quarter === "Q1") quarterMonths = MonthsQ1;
      else if (filters.quarter === "Q2") quarterMonths = MonthsQ2;
      else if (filters.quarter === "Q3") quarterMonths = MonthsQ3;
      else if (filters.quarter === "Q4") quarterMonths = MonthsQ4;

      labels = quarterMonths;
      series = locationIds.map((locationId) => {
        const monthDataMap = new Map<string, number>(
          quarterMonths.map((m) => [m, 0]),
        );
        sortedData
          .filter((d) => d.locationId === locationId)
          .forEach((d) => {
            const month = new Date(d.fromDate).getUTCMonth();
            const monthLabel = months[month];
            if (quarterMonths.includes(monthLabel)) {
              monthDataMap.set(monthLabel, Number(d.value) || 0);
            }
          });
        return {
          name: getLocationName(locationId),
          data: quarterMonths.map((m) => monthDataMap.get(m) ?? 0),
        };
      });
    }

    // Calculate the maximum value for y-axis
    let maxValue = 0;
    series.forEach((locationSeries) => {
      const validData = locationSeries.data.filter(
        (val) =>
          val !== null &&
          val !== undefined &&
          !isNaN(Number(val)) &&
          Number(val) > 0,
      );
      if (validData.length > 0) {
        const locationMax = Math.max(...validData.map((v) => Number(v)));
        maxValue = Math.max(maxValue, locationMax);
      }
    });

    const yAxisMax = maxValue > 0 ? maxValue * 1.1 : 10;

    return {
      chartData:
        series.length > 0
          ? series
          : [
              {
                name:
                  allLocationData.length > 0
                    ? allLocationData[0].locationName
                    : "Location 1",
                data: [0],
              },
            ],
      chartLabels: labels,
      yAxisMax: yAxisMax,
    };
  }, [waterWineData, filters, intl, locationId]);

  // const chartOptions: ApexOptions = {
  //   chart: {
  //     type: showTypeChart === "bar" ? "bar" : "line",
  //     height: 350,
  //     stacked: false,
  //     toolbar: { show: false },
  //     zoom: { enabled: false },
  //   },
  //   plotOptions: {
  //     bar: {
  //       horizontal: false,
  //       columnWidth: "70%",
  //       distributed: false,
  //     },
  //   },
  //   dataLabels: {
  //     enabled: false,
  //   },
  //   stroke: {
  //     show: true,
  //     width: showTypeChart === "bar" ? 1 : 2,
  //     colors: showTypeChart === "bar" ? ["#fff"] : undefined,
  //     curve: "smooth",
  //   },
  //   markers: {
  //     size: showTypeChart === "line" ? 4 : 0,
  //     hover: { size: 6 },
  //   },
  //   xaxis: {
  //     categories: chartLabels,
  //     labels: {
  //       style: { fontSize: "14px" },
  //     },
  //   },
  //   yaxis: {
  //     title: {
  //       text: intl.formatMessage({ id: "Water(gallons) / Wine(gallons)" }),
  //       offsetX: 6,
  //     },
  //     labels: {
  //       formatter: (value: number) => formatNumbers(value),
  //     },
  //     min: 0,
  //     max: yAxisMax,
  //     tickAmount: 5,
  //   },
  //   colors: ["#FF9800", "#9C27B0", "#03A9F4", "#4CAF50", "#F44336"],
  //   fill: {
  //     opacity: 1,
  //   },
  //   legend: {
  //     position: "bottom",
  //     horizontalAlign: "center",
  //     offsetX: 40,
  //   },
  //   tooltip: {
  //     y: {
  //       formatter: (val: number) => `${val.toFixed(1)}`,
  //     },
  //   },
  //   annotations: {
  //     yaxis: [
  //       {
  //         y: 6,
  //         borderColor: "#FF4560",
  //         strokeDashArray: 4,
  //         label: {
  //           text: "6",
  //           borderColor: "#FF4560",
  //           style: {
  //             color: "#fff",
  //             background: "#FF4560",
  //           },
  //           position: "left",
  //           offsetX: -10,
  //         },
  //       },
  //       {
  //         y: 6,
  //         borderColor: "transparent",
  //         strokeDashArray: 0,
  //         label: {
  //           text: "",
  //           style: {
  //             color: "#fff",
  //             background: "#FF4560",
  //           },
  //           position: "right",
  //           offsetX: 10,
  //         },
  //       },
  //     ],
  //   },
  // };
  const chartOptions: ApexOptions = {
    chart: {
      type: showTypeChart === "bar" ? "bar" : "line",
      height: 350,
      stacked: false,
      toolbar: { show: false },
      zoom: { enabled: false },
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "70%",
        distributed: false,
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
      labels: {
        style: { fontSize: "14px" },
      },
    },
    yaxis: {
      title: {
        text: intl.formatMessage({ id: titel }),
        offsetX: 6,
      },
      labels: {
        formatter: (value: number) => formatNumbers(value),
      },
      min: 0,
      max: yAxisMax,
      tickAmount: 5,
    },
    colors: color ?? ["#FF9800", "#9C27B0", "#03A9F4", "#4CAF50", "#F44336"],
    fill: {
      opacity: 1,
    },
    legend: {
      position: "bottom",
      horizontalAlign: "center",
      offsetX: 40,
    },
    tooltip: {
      y: {
        formatter: (val: number) => {
          if (val === null || val === undefined || isNaN(val)) {
            return "0";
          }
          return `${Number(val).toFixed(1)}`;
        },
      },
    },
  };

  if (isLoading) return <Loader />;
  if (isError) return <EmptyState isError />;

  return (
    <div className="mixed-chart">
      <ReactApexChart
        options={chartOptions}
        series={chartData}
        type={showTypeChart === "bar" ? "bar" : "line"}
        height={350}
      />
    </div>
  );
};

export default EfficiencyChart;

// import React, { FC, useEffect, useState } from "react";
// import ReactApexChart from "react-apexcharts";
// import { ApexOptions } from "apexcharts";
// import { DashboardCard } from "../components/DashboardCard";
// import { FilterMenu } from "@/app/components/FilterMenu";
// import { useIntl } from "react-intl";
// import { formatNumbers } from "@/app/utils/formatNumber";
// import { useAuth } from "../../auth";

// interface WaterToWineRatioChartProps {
//   filters: any;
//   showTypeChart?: string;
//   locationId?:number[];
// }

// // Sort the data based on fromDate
// const Quaters = ["Q1", "Q2", "Q3", "Q4"];

// const months = [
//   "Jan",
//   "Feb",
//   "Mar",
//   "Apr",
//   "May",
//   "Jun",
//   "Jul",
//   "Aug",
//   "Sep",
//   "Oct",
//   "Nov",
//   "Dec",
// ];

// const MonthsQ1 = ["Jan", "Feb", "Mar"];
// const MonthsQ2 = ["Apr", "May", "Jun"];
// const MonthsQ3 = ["Jul", "Aug", "Sep"];
// const MonthsQ4 = ["Oct", "Nov", "Dec"];

// const WaterToWineRatioChart: FC<WaterToWineRatioChartProps> = ({
//   filters,
//   showTypeChart,
// }) => {
//   const intl = useIntl();
//   const [chartData, setChartData] = useState<any[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [chartLabels, setChartLabels] = useState<string[]>([]);
//   const [error, setError] = useState<string | null>(null);
//   const [label, setLabel] = useState<string[]>([]);
//   console.log(chartData);
//   const { currentUser } = useAuth();
//   const filterDataByDateRange = (data, fromEpoch, toEpoch) => {
//     const fromDate1 = new Date(fromEpoch);
//     const toDate = new Date(toEpoch);

//     let [year, month] = fromDate1.toISOString().split("-");
//     console.log(parseInt(year), parseInt(month));

//     let fromDate = new Date(Date.UTC(parseInt(year), parseInt(month) - 1, 1));
//     console.log("fromDate - ", fromDate);

//     // const fromDate = new Date(fromEpoch);
//     // const toDate = new Date(toEpoch);
//     // fromDate.toISOString();
//     // toDate.toISOString();

//     const fromYear = parseInt(year);
//     const toYear = toDate.getFullYear();
//     const fromMonthIndex = parseInt(month) - 1; // 0-based (e.g., April = 3)
//     const toMonthIndex = toDate.getMonth() - 1; // 0-based (e.g., October = 9)
//     const months = [
//       "January",
//       "February",
//       "March",
//       "April",
//       "May",
//       "June",
//       "July",
//       "August",
//       "September",
//       "October",
//       "November",
//       "December",
//     ];

//     return data.filter((item) => {
//       const itemYear = parseInt(item.Year);
//       const itemMonthIndex = months.indexOf(item.Month);

//       // Check if the item's date falls within the range
//       if (itemYear === fromYear && itemYear === toYear) {
//         // Same year: check if month is within fromMonthIndex and toMonthIndex
//         return (
//           itemMonthIndex >= fromMonthIndex && itemMonthIndex <= toMonthIndex
//         );
//       } else if (itemYear === fromYear) {
//         // From year: check if month is >= fromMonthIndex
//         return itemMonthIndex >= fromMonthIndex;
//       } else if (itemYear === toYear) {
//         // To year: check if month is <= toMonthIndex
//         return itemMonthIndex <= toMonthIndex;
//       } else {
//         // Any year between fromYear and toYear is included
//         return itemYear > fromYear && itemYear < toYear;
//       }
//     });
//   };

//   useEffect(() => {
//     const loadData = async () => {
//       try {
//         setLoading(true);
//         setError(null);
//         console.log("Attempting to load wine intensity data...");

//         let rawData;
//         let labels: any = [];

//         // Check if yearselection matches "L#" pattern
//         const isYearlySelection = /^L\d+$/.test(filters?.yearselection || "");
//         const { period, yearselection, year, fromDate, toDate, tenantId } =
//           filters;

//         if (filters?.period === "C") {
//           let rawData24 = await import("@/json/DV_WineIntensity.json").then(
//             (module) => module.default,
//           );
//           let rawData25 = await import("@/json/DV_WineIntensity 1.json").then(
//             (module) => module.default,
//           );
//           const mergedData = rawData24.concat(rawData25);
//           rawData = filterDataByDateRange(
//             mergedData,
//             filters.fromDate,
//             filters.toDate,
//           );

//           // Create unique month/year pairs from the filtered data
//           const monthYearPairs = rawData
//             .filter(
//               (item: any) =>
//                 item.water_wine_ratio !== undefined &&
//                 item.water_wine_ratio !== null,
//             )
//             .map((item: any) => {
//               const monthAbbr = item.Month.substring(0, 3);
//               return `${monthAbbr}/${item.Year}`;
//             });

//           console.log(monthYearPairs);

//           // Remove duplicates and sort chronologically
//           labels = [...new Set(monthYearPairs)].sort((a: any, b: any) => {
//             const [monthA, yearA] = a.split("/");
//             const [monthB, yearB] = b.split("/");
//             const monthIndexA = months.indexOf(monthA);
//             const monthIndexB = months.indexOf(monthB);
//             return (
//               parseInt(yearA) - parseInt(yearB) || monthIndexA - monthIndexB
//             );
//           });

//           setLabel(labels);
//         } else if (filters?.yearselection === "M" && filters?.year == "2024") {
//           rawData = await import("@/json/DV_WineIntensity.json").then(
//             (module) => module.default,
//           );
//           setLabel(months);
//         } else if (filters?.yearselection === "M" && filters?.year == "2025") {
//           rawData = await import("@/json/DV_WineIntensity 1.json").then(
//             (module) => module.default,
//           );
//           setLabel(months);
//         } else if (filters?.yearselection === "Q" && filters?.year == "2024") {
//           rawData = await import("@/json/DV_WineIntensityQ.json").then(
//             (module) => module.default,
//           );
//           setLabel(Quaters);
//         } else if (filters?.yearselection === "Q" && filters?.year == "2025") {
//           rawData = await import("@/json/DV_WineIntensityQ 1.json").then(
//             (module) => module.default,
//           );
//           setLabel(Quaters);
//         } else if (isYearlySelection && filters?.year == "2024") {
//           rawData = await import("@/json/DV_WineIntensityYearly.json").then(
//             (module) => module.default,
//           );
//           labels = rawData
//             .filter((item: any) => item.brand === "Argyle Winery")
//             .map((item: any) => item.Year);
//           setLabel(
//             filters.year === "2025" || filters.year === 2025
//               ? ["2021", "2022", "2023", "2024", "2025"]
//               : ["2020", "2021", "2022", "2023", "2024"],
//           );
//         } else if (isYearlySelection && filters?.year == "2025") {
//           rawData = await import("@/json/DV_WineIntensityYearly 1.json").then(
//             (module) => module.default,
//           );
//           setLabel(
//             filters.year === "2025" || filters.year === 2025
//               ? ["2021", "2022", "2023", "2024", "2025"]
//               : ["2020", "2021", "2022", "2023", "2024"],
//           );
//         } else {
//           rawData = await import(
//             "@/json/DV_EnergyWineIntensity2021 copy.json"
//           ).then((module) => module.default);
//           setLabel(months);
//         }

//         const argyleData = rawData
//           .filter((i) => i.brand === "Argyle Winery")
//           .map((i) => i.water_wine_ratio);
//         const macrostieData = rawData
//           .filter((i) => i.brand === "Macrostie Winery")
//           .map((i) => i.water_wine_ratio);
//         const markhamData = rawData
//           .filter((i) => i.brand === "Markham Vineyards")
//           .map((i) => i.water_wine_ratio);

//         const nameMap: Record<string, string> =
//           currentUser?.tenantId !== 2
//             ? {
//                 "Argyle Winery": "Winery 1",
//                 "Macrostie Winery": "Winery 2",
//                 "Markham Vineyards": "Vineyard 1",
//               }
//             : {
//                 "Argyle Winery": "Argyle Winery",
//                 "Macrostie Winery": "Macrostie Winery",
//                 "Markham Vineyards": "Markham Vineyards",
//               };
//         const remap = (n: string) => nameMap[n] ?? n;
//         // 4) Set chartData (real or empty)
//         if (rawData.length > 1) {
//           setChartData([
//             { name: remap("Argyle Winery"), data: argyleData },
//             { name: remap("Macrostie Winery"), data: macrostieData },
//             { name: remap("Markham Vineyards"), data: markhamData },
//           ]);
//         } else {
//           // fallback zero-series
//           const count =
//             yearselection === "M" ? 12 : yearselection === "Q" ? 4 : 5;
//           setChartData(
//             ["Argyle Winery", "Macrostie Winery", "Markham Vineyards"].map(
//               (orig) => ({
//                 name: remap(orig),
//                 data: Array(count).fill(0),
//               }),
//             ),
//           );
//         }
//       } catch (err) {
//         console.error("Error in data processing:", err);
//         setError(
//           err instanceof Error
//             ? err.message
//             : "An error occurred loading the data",
//         );
//       } finally {
//         setLoading(false);
//       }
//     };
//     loadData();
//   }, [filters, showTypeChart]);

//   const chartOptions: ApexOptions = {
//     chart: {
//       type: "line",
//       height: 350,
//       toolbar: {
//         show: false,
//       },
//       zoom: {
//         enabled: false,
//       },
//     },
//     dataLabels: {
//       enabled: false,
//     },
//     stroke: {
//       curve: "smooth",
//       width: 2,
//     },
//     markers: {
//       size: 4,
//       hover: {
//         size: 6,
//       },
//     },
//     xaxis: {
//       categories: label,
//       labels: {
//         style: {
//           fontSize: "12px",
//         },
//       },
//     },
//     yaxis: {
//       title: {
//         text: intl.formatMessage({ id: "Water(gallons) / Wine(gallons)" }),
//         offsetX: 6,
//       },
//       labels: {
//         formatter: (value: number) => {
//           return formatNumbers(value);
//         },
//       },
//     },
//     colors: ["#FF9800", "#9C27B0", "#03A9F4"],
//     legend: {
//       position: "bottom",
//       horizontalAlign: "center",
//     },
//     tooltip: {
//       y: {
//         formatter: (val: number) => `${val.toFixed(1)}`,
//       },
//     },
//     annotations: {
//       yaxis: [
//         {
//           y: 6,
//           borderColor: "#FF4560",
//           strokeDashArray: 4,
//           label: {
//             text: "6",
//             borderColor: "#FF4560",
//             style: {
//               color: "#fff",
//               background: "#FF4560",
//             },
//             position: "left",
//             offsetX: -10,
//           },
//         },
//         {
//           y: 6,
//           borderColor: "transparent",
//           strokeDashArray: 0,
//           label: {
//             text: "",
//             style: {
//               color: "#fff",
//               background: "#FF4560",
//             },
//             position: "right",
//             offsetX: 10,
//           },
//         },
//       ],
//     },
//   };

//   return (
//     <div className="mixed-chart">
//       {chartData.length > 0 ? (
//         <ReactApexChart
//           key={showTypeChart}
//           options={chartOptions}
//           series={chartData}
//           type={showTypeChart === "bar" ? "bar" : "line"}
//           height={350}
//         />
//       ) : (
//         <div
//           className="d-flex justify-content-center align-items-center"
//           style={{ height: "350px" }}
//         >
//           {loading ? "Loading..." : "No data available"}
//         </div>
//       )}
//     </div>
//   );
// };

// export default WaterToWineRatioChart;
