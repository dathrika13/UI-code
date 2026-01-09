// import React, { FC, useState, useEffect } from "react";
// import ReactApexChart from "react-apexcharts";
// import { ApexOptions } from "apexcharts";

// interface EnergyEmissionsChartProps {
//   filters?: any;
//   showTypeChart?: string;
// }

// export const EnergyEmissionsChart: FC<EnergyEmissionsChartProps> = ({
//   filters,
//   showTypeChart,
// }) => {
//   const [series, setSeries] = useState<any[]>([]);

//   console.log(showTypeChart);

//   useEffect(() => {
//     // Here we set dummy data for demonstration.
//     // You can replace these values with your actual data based on filters.
//     const dummySeries = [
//       {
//         name: "Energy Consumed",
//         data: [0, 1436895, 1765795, 1960062, 2004131],
//       },
//     ];
//     setSeries(dummySeries);
//   }, [filters, showTypeChart]);

//   const chartOptions: ApexOptions =
//     showTypeChart === "bar"
//       ? {
//           chart: {
//             type: "bar",
//             stacked: false,
//             toolbar: { show: false },
//           },
//           plotOptions: {
//             bar: {
//               horizontal: false,
//               borderRadius: 4,
//               dataLabels: {
//                 position: "top",
//               },
//             },
//           },
//           dataLabels: {
//             enabled: true,
//             style: {
//               colors: ["#000"],
//               fontSize: "10px",
//               fontWeight: "",
//             },
//             offsetY: -20,
//             formatter: (val: number) => (val !== 0 ? val : ""),
//           },
//           xaxis: {
//             categories: ["2020", "2021", "2022", "2023", "2024"],
//             title: { text: "Year" },
//           },
//           yaxis: {
//             title: { text: "Energy (KWh)" },
//           },
//           colors: ["#FE6A35", "#3E97FF", "#FEB803", "#4CAF50"],
//           legend: {
//             position: "bottom",
//             horizontalAlign: "center",
//           },
//           tooltip: {
//             y: {
//               formatter: (val: number) => `${val} KWh`,
//             },
//           },
//           stroke: {
//             show: false,
//           },
//         }
//       : {
//           chart: {
//             type: "line",
//             toolbar: { show: false },
//           },
//           markers: {
//             size: 4,
//             hover: {
//               size: 6,
//             },
//           },
//           stroke: {
//             show: true,
//             curve: "smooth",
//             width: 2,
//           },
//           dataLabels: { enabled: false },
//           xaxis: {
//             categories: ["2021", "2022", "2023", "2024"],
//             title: { text: "" },
//           },
//           yaxis: {
//             title: { text: "Energy (KWh)" },
//           },
//           colors: ["#FE6A35", "#3E97FF", "#FEB803", "#4CAF50"],
//           legend: {
//             position: "bottom",
//             horizontalAlign: "center",
//           },
//           tooltip: {
//             y: {
//               formatter: (val: number) => `${val} KWh`,
//             },
//           },
//         };

//   return (
//     <div id="energy-emissions-chart">
//       {showTypeChart === "bar" ? (
//         <ReactApexChart
//           options={chartOptions}
//           series={series}
//           type="bar"
//           height={350}
//         />
//       ) : (
//         <ReactApexChart
//           options={chartOptions}
//           series={series}
//           type="line"
//           height={350}
//         />
//       )}
//     </div>
//   );
// };

import Chart from "react-apexcharts";
import { useQuery } from "@tanstack/react-query";
import { fetchElectricityWaterConsumption, fetchWater } from "../api";
import { useMemo } from "react";
import { EmptyState } from "@/app/components/Error";
import { getLabelByFilter } from "@/app/utils/getFilterLabel";
import { useIntl } from "react-intl";
import { formatNumbers } from "@/app/utils/formatNumber";
import { AnyAaaaRecord } from "dns";
import { Loader } from "@/app/components/Loader";

// Sort the data based on fromDate
const Quaters = ["Q1", "Q2", "Q3", "Q4"];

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

const MonthsQ1 = ["Jan", "Feb", "Mar"];

const MonthsQ2 = ["Apr", "May", "Jun"];

const MonthsQ3 = ["Jul", "Aug", "Sep"];

const MonthsQ4 = ["Oct", "Nov", "Dec"];

export const EnergyEmissionsChart = ({
  filters,
  showTypeChart,
  locationId,
}: {
  filters: BaseDashboardFilters;
  showTypeChart?: string;
  locationId?: LocationDashboard[];
}) => {
  const intl = useIntl();
  const params = {
    ...filters,
    locationIds: locationId?.map((el) => el.id),
  };

  const { data, isLoading, isError } = useQuery({
    queryKey: [
      "environment-consumption" + locationId?.length,
      filters.fromDate,
      filters.period,
      filters.yearselection,
      showTypeChart,
    ],
    queryFn: () => fetchElectricityWaterConsumption(params),
    enabled: !!filters.period && !!filters.year,
    refetchOnWindowFocus: false,
  });

  function getQuarterFromDate(timestamp: number): string {
    const date = new Date(timestamp);
    const month = date.getUTCMonth(); // 0-based index
    if (month >= 0 && month <= 2) return "Q1";
    if (month >= 3 && month <= 5) return "Q2";
    if (month >= 6 && month <= 8) return "Q3";
    return "Q4"; // Default case
  }

  function getMonthFromDate(timestamp: number): string {
    const date = new Date(timestamp);
    return months[date.getUTCMonth()];
  }

  const res = useMemo(() => {
    // Use locationId prop as the source of truth for all locations to display
    const allLocationData =
      locationId && locationId.length > 0 ? locationId : [];
    const allLocationIds = allLocationData.map((loc) => loc.id);

    if (!data?.data?.length && allLocationData.length === 0) {
      return {
        data: [
          {
            name: intl.formatMessage({ id: "Energy Consumed" }),
            data: [0],
          },
        ],
        labels: [""],
      };
    }

    const sortedData = data?.data
      ? (data.data as any[]).sort((a, b) => a.fromDate - b.fromDate)
      : [];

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

    // Handle period === "C" (Custom date range)
    if (filters.period === "C") {
      labels = [];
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

        series = allLocationIds.map((locationId) => {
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
                monthYearDataMap.set(label, Number(d.value) || 0);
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
                : "Energy Consumed",
            data: [0],
          },
        ];
      }
    }
    // Handle period === "Y" with yearselection === "Q" (Quarterly)
    else if (filters.period === "Y" && filters.yearselection === "Q") {
      const Quarters = ["Q1", "Q2", "Q3", "Q4"];
      labels = Quarters;

      series = allLocationIds.map((locationId) => {
        const quarterDataMap = new Map<string, number>(
          Quarters.map((q) => [q, 0]),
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
          data: Quarters.map((q) => quarterDataMap.get(q) ?? 0),
        };
      });
    }
    // Handle period === "Y" with yearselection === "M" (Monthly)
    else if (filters.period === "Y" && filters.yearselection === "M") {
      labels = months;
      series = allLocationIds.map((locationId) => {
        const monthDataMap = new Map<string, number>(months.map((m) => [m, 0]));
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
    // Handle period === "Y" with yearselection === "L3" (Last N years)
    else if (filters.period === "Y" && filters.yearselection === "L3") {
      const year = Number(filters.year);
      labels = [year - 4, year - 3, year - 2, year - 1, year].map(String);

      series = allLocationIds.map((locationId) => {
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
    }
    // Handle period === "Q" (Specific quarter with monthly breakdown)
    else if (filters.period === "Q") {
      const quarterMonths = {
        Q1: ["Jan", "Feb", "Mar"],
        Q2: ["Apr", "May", "Jun"],
        Q3: ["Jul", "Aug", "Sep"],
        Q4: ["Oct", "Nov", "Dec"],
      };

      const selectedQuarter = filters.quarter || "Q1";
      const monthsForQuarter =
        quarterMonths[selectedQuarter as keyof typeof quarterMonths] ||
        quarterMonths.Q1;

      labels = monthsForQuarter;
      series = allLocationIds.map((locationId) => {
        const monthDataMap = new Map<string, number>(
          monthsForQuarter.map((m) => [m, 0]),
        );
        sortedData
          .filter((d) => d.locationId === locationId)
          .forEach((d) => {
            const month = new Date(d.fromDate).getUTCMonth();
            const monthLabel = months[month];
            if (monthsForQuarter.includes(monthLabel)) {
              monthDataMap.set(monthLabel, Number(d.value) || 0);
            }
          });
        return {
          name: getLocationName(locationId),
          data: monthsForQuarter.map((m) => monthDataMap.get(m) ?? 0),
        };
      });
    }
    // Default case - use getLabelByFilter logic
    else {
      const dataByLocation = new Map<
        number,
        { value: number; label: string }[]
      >();

      sortedData.forEach((d) => {
        const locationId = d.locationId;
        if (!dataByLocation.has(locationId)) {
          dataByLocation.set(locationId, []);
        }
        dataByLocation.get(locationId)!.push({
          value: Number(d.value) || 0,
          label: getLabelByFilter(d, filters),
        });
      });

      // Get all unique labels
      const allLabels = new Set<string>();
      dataByLocation.forEach((locationData) => {
        locationData.forEach((item) => allLabels.add(item.label));
      });
      labels = Array.from(allLabels).sort();

      series = allLocationIds.map((locationId) => {
        const locationData = dataByLocation.get(locationId) || [];
        const labelDataMap = new Map<string, number>(labels.map((l) => [l, 0]));

        locationData.forEach((item) => {
          labelDataMap.set(item.label, item.value);
        });

        return {
          name: getLocationName(locationId),
          data: labels.map((label) => labelDataMap.get(label) ?? 0),
        };
      });
    }

    // Ensure non-empty data - always show all locations from props
    if (labels.length === 0 || series.length === 0) {
      labels =
        filters.period === "Q"
          ? filters.quarter === "Q1"
            ? ["Jan", "Feb", "Mar"]
            : filters.quarter === "Q2"
              ? ["Apr", "May", "Jun"]
              : filters.quarter === "Q3"
                ? ["Jul", "Aug", "Sep"]
                : ["Oct", "Nov", "Dec"]
          : months;
      series = allLocationIds.map((locationId) => ({
        name: getLocationName(locationId),
        data: new Array(labels.length).fill(0),
      }));
    }

    return {
      data:
        series.length > 0
          ? series
          : [
              {
                name:
                  allLocationData.length > 0
                    ? allLocationData[0].locationName
                    : intl.formatMessage({ id: "Energy Consumed" }),
                data: [0],
              },
            ],
      labels,
    };
  }, [data, filters, showTypeChart, intl, locationId]);

  if (isLoading) return <Loader />;
  if (isError) return <EmptyState isError />;

  return (
    <>
      {showTypeChart === "bar" ? (
        <Chart
          key={showTypeChart}
          type="bar"
          series={res.data}
          height={350}
          options={{
            chart: {
              type: "bar",
              stacked: false,
              toolbar: { show: false },
            },
            plotOptions: {
              bar: {
                horizontal: false,
                borderRadius: 0,
                dataLabels: {
                  position: "top",
                },
              },
            },
            stroke: {
              show: true,
            },
            xaxis: {
              type: "category",
              categories: res.labels?.length > 0 ? res.labels : [0],
            },
            colors: [
              "#FF6B35",
              "#004E89",
              "#F7931E",
              "#00A86B",
              "#D32F2F",
              "#6A1B9A",
              "#795548",
              "#607D8B",
              "#E91E63",
              "#009688",
            ],
            dataLabels: {
              enabled: false,
              style: {
                colors: ["#000"],
                fontSize: "10px",
                fontWeight: "",
              },
              offsetY: -20,
              formatter: (val: number) => (val !== 0 ? val : ""),
            },
            legend: {
              position: "bottom",
              horizontalAlign: "center",
              offsetX: 40,
              showForZeroSeries: true,
            },
            yaxis: {
              title: {
                text: intl.formatMessage({
                  id: "Energy (KWh)",
                }),
                offsetX: 7,
              },
              labels: {
                formatter: (value: number) => {
                  return formatNumbers(value);
                },
              },
            },
            tooltip: {
              y: {
                formatter: (value: number) =>
                  `${value.toLocaleString(undefined, {
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 2,
                  })} KWh`,
              },
            },
          }}
        />
      ) : (
        <Chart
          key={showTypeChart}
          type="line"
          series={res.data}
          height={350}
          options={{
            chart: {
              type: "line",
              stacked: false,
              toolbar: { show: false },
            },
            plotOptions: {
              bar: {
                horizontal: false,
                borderRadius: 0,
              },
            },
            markers: {
              size: 4,
              hover: {
                size: 6,
              },
            },
            stroke: {
              curve: "smooth",
              show: true,
              width: 2,
            },
            xaxis: {
              type: "category",
              categories: res.labels?.length > 0 ? res.labels : [0],
            },
            colors: [
              "#FF6B35",
              "#004E89",
              "#F7931E",
              "#00A86B",
              "#D32F2F",
              "#6A1B9A",
              "#795548",
              "#607D8B",
              "#E91E63",
              "#009688",
            ],
            dataLabels: { enabled: false },
            legend: {
              position: "bottom",
              horizontalAlign: "center",
              offsetX: 40,
              showForZeroSeries: true,
            },
            yaxis: {
              title: {
                text: intl.formatMessage({
                  id: "Energy (KWh)",
                }),
                offsetX: 6,
              },
              labels: {
                formatter: (value: number) => {
                  return formatNumbers(value);
                },
              },
            },
            tooltip: {
              y: {
                formatter: (value: number) =>
                  `${value.toLocaleString(undefined, {
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 2,
                  })} KWh`,
              },
            },
          }}
        />
      )}
    </>
  );
};
