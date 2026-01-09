import React, { FC } from "react";
import ReactApexChart from "react-apexcharts";
import { useIntl } from "react-intl";
import { formatNumbers } from "@/app/utils/formatNumber";
import { fetchGeneric } from "../api";
import { useQuery } from "@tanstack/react-query";
import { Loader } from "@/app/components/Loader";
import { EmptyState } from "@/app/components/Error";
import { useMemo } from "react";
import Chart from "react-apexcharts";
import { SelctedMonth } from "@/app/pages/dashboard/apis/dashboardservice";
interface WaterToWineRatioChartProps {
  filters: BaseDashboardFilters;
  showTypeChart?: string;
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
const Quaters = ["Q1", "Q2", "Q3", "Q4"];
const MonthsQ1 = ["Jan", "Feb", "Mar"];
const MonthsQ2 = ["Apr", "May", "Jun"];
const MonthsQ3 = ["Jul", "Aug", "Sep"];
const MonthsQ4 = ["Oct", "Nov", "Dec"];

export const UpstreamAndDownstream: FC<WaterToWineRatioChartProps> = ({
  filters,
  showTypeChart = "bar", // Default to bar chart
}) => {
  const intl = useIntl();

  const params = {
    ...filters,
    category: "Upstream/Downstream",
    subCategory: "",
  };

  const { data, isLoading, isError } = useQuery({
    queryKey: [
      "environment-Upstream" + filters?.year,
      filters.fromDate,
      filters.period,
      filters.yearselection,
      showTypeChart,
    ],
    queryFn: () => fetchGeneric(params),
    enabled: !!filters.period && !!filters.year,
    refetchOnWindowFocus: false,
  });
  console.log(filters, "filters");
  function getQuarterFromDate(timestamp: number): string {
    const date = new Date(timestamp);
    const month = date.getUTCMonth(); // 0-based index
    if (month >= 0 && month <= 2) return "Q1";
    if (month >= 3 && month <= 5) return "Q2";
    if (month >= 6 && month <= 8) return "Q3";
    return "Q4";
  }

  const res = useMemo(() => {
    if (!data?.data?.length) {
      return {
        data: [
          {
            name: intl.formatMessage({ id: "Upstream Leased Assets" }),
            data: [0],
          },
        ],
        labels: [""],
      };
    }

    const sortedData = (data.data as SingleBarChart[]).sort(
      (a, b) => a.fromDate - b.fromDate,
    );
    const subCategories = [...new Set(sortedData.map((d) => d.subCategory))];
    let labels: string[] = [];
    let series: { name: string; data: number[] }[] = [];

    if (filters.period === "C") {
      labels = [];
      series = [];

      if (sortedData && sortedData.length > 0) {
        // Create a map to store unique month/year labels
        const dateDataMap = new Map<string, number[]>();

        // Extract unique month/year labels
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

        // Populate labels from the map keys (unique month/year combinations)
        labels = Array.from(dateDataMap.keys());

        // Create a series for each subcategory
        series = subCategories.map((subCat) => {
          const monthYearDataMap = new Map<string, number>(
            labels.map((label) => [label, 0]),
          );

          sortedData
            .filter((d) => d.subCategory === subCat)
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
            name: subCat,
            data: labels.map((label) => monthYearDataMap.get(label) ?? 0),
          };
        });
      } else {
        // Handle empty data case
        labels = ["No Data"];
        series = [
          {
            name: intl.formatMessage({ id: "Upstream Leased Assets" }),
            data: [0],
          },
        ];
      }
    }

    // Period: Yearly (Y)
    if (filters.period === "Y") {
      if (filters.yearselection === "M") {
        // Monthly breakdown for a year
        labels = months;
        series = subCategories.map((subCat) => {
          const monthDataMap = new Map<string, number>(
            months.map((m) => [m, 0]),
          );
          sortedData
            .filter((d) => d.subCategory === subCat)
            .forEach((d) => {
              const month = new Date(d.fromDate).getUTCMonth();
              monthDataMap.set(months[month], d.value);
            });
          return {
            name: subCat,
            data: months.map((m) => monthDataMap.get(m) ?? 0), // Default to 0 if undefined
          };
        });
      } else if (filters.yearselection === "Q") {
        // Quarterly breakdown for a year
        labels = Quaters;
        series = subCategories.map((subCat) => {
          const quarterDataMap = new Map<string, number>(
            Quaters.map((q) => [q, 0]),
          );
          sortedData
            .filter((d) => d.subCategory === subCat)
            .forEach((d) => {
              const quarter = getQuarterFromDate(d.fromDate);
              quarterDataMap.set(quarter, d.value);
            });
          return {
            name: subCat,
            data: Quaters.map((q) => quarterDataMap.get(q) ?? 0), // Default to 0 if undefined
          };
        });
      } else if (filters.yearselection === "L3") {
        // Last 5 years
        const year = Number(filters.year);
        labels = [year - 4, year - 3, year - 2, year - 1, year].map(String);
        series = subCategories.map((subCat) => {
          const yearDataMap = new Map<string, number>(
            labels.map((y) => [y, 0]),
          );
          sortedData
            .filter((d) => d.subCategory === subCat)
            .forEach((d) => {
              // const yearFromData = new Date(d.fromDate)
              //   .getFullYear()
              //   .toString();
              const yearFromData = d.esgYear.toString();
              if (labels.includes(yearFromData)) {
                yearDataMap.set(yearFromData, d.value);
              }
            });
          return {
            name: subCat,
            data: labels.map((y) => yearDataMap.get(y) ?? 0), // Default to 0 if undefined
          };
        });
      }
    }
    // Period: Quarterly (Q)
    else if (filters.period === "Q") {
      let quarterMonths: string[] = [];
      if (filters.quarter === "Q1") quarterMonths = MonthsQ1;
      else if (filters.quarter === "Q2") quarterMonths = MonthsQ2;
      else if (filters.quarter === "Q3") quarterMonths = MonthsQ3;
      else if (filters.quarter === "Q4") quarterMonths = MonthsQ4;

      labels = quarterMonths;
      series = subCategories.map((subCat) => {
        const monthDataMap = new Map<string, number>(
          quarterMonths.map((m) => [m, 0]),
        );
        sortedData
          .filter((d) => d.subCategory === subCat)
          .forEach((d) => {
            const month = new Date(d.fromDate).getUTCMonth();
            const monthLabel = months[month];
            if (quarterMonths.includes(monthLabel)) {
              monthDataMap.set(monthLabel, d.value);
            }
          });
        return {
          name: subCat,
          data: quarterMonths.map((m) => monthDataMap.get(m) ?? 0), // Default to 0 if undefined
        };
      });
    }
    // Period: Monthly (M)
    else if (filters.period === "M") {
      // Check if a specific month is selected (e.g., "M7" for July)
      if (filters.month && filters.month.startsWith("M")) {
        const monthIndex =
          SelctedMonth[filters.month as keyof typeof SelctedMonth];
        labels = [months[monthIndex]]; // Only the selected month (e.g., ["Jul"] for M7)
        series = subCategories.map((subCat) => {
          const monthDataMap = new Map<string, number>([
            [months[monthIndex], 0],
          ]);
          sortedData
            .filter((d) => d.subCategory === subCat)
            .forEach((d) => {
              const month = new Date(d.fromDate).getUTCMonth();
              if (month === monthIndex) {
                monthDataMap.set(months[month], d.value);
              }
            });
          return {
            name: subCat,
            data: [monthDataMap.get(months[monthIndex]) ?? 0], // Only the value for the selected month
          };
        });
      } else {
        // Show all months if no specific month is selected
        labels = months;
        series = subCategories.map((subCat) => {
          const monthDataMap = new Map<string, number>(
            months.map((m) => [m, 0]),
          );
          sortedData
            .filter((d) => d.subCategory === subCat)
            .forEach((d) => {
              const month = new Date(d.fromDate).getUTCMonth();
              monthDataMap.set(months[month], d.value);
            });
          return {
            name: subCat,
            data: months.map((m) => monthDataMap.get(m) ?? 0),
          };
        });
      }
    }

    return {
      data:
        series.length > 0
          ? series
          : [
              {
                name: intl.formatMessage({ id: "Upstream Leased Assets" }),
                data: [0],
              },
            ],
      labels,
    };
  }, [data, filters, showTypeChart, intl]);

  console.log(res);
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
              stacked: true,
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
            colors: ["#ff9997", "#112e96", "#ffb816", "#3c7b29", "#98d8ff"],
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
              showForZeroSeries: false, // Important: hide zero series in legend
            },
            yaxis: {
              title: {
                text: intl.formatMessage({
                  id: "Metric tons of CO2 equivalent",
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
                  })} tCO2e`,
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
              stacked: true,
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
            colors: ["#ff9997", "#112e96", "#ffb816", "#3c7b29", "#98d8ff"],
            dataLabels: { enabled: false },
            legend: {
              position: "bottom",
              horizontalAlign: "center",
              offsetX: 40,
              showForZeroSeries: false, // Important: hide zero series in legend
            },
            yaxis: {
              title: {
                text: intl.formatMessage({
                  id: "Metric tons of CO2 equivalent",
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
                  })} tCO2e`,
              },
            },
          }}
        />
      )}
    </>
  );
};
