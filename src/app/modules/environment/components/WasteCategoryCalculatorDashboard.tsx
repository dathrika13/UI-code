import React, { FC, useEffect, useMemo, useState } from "react";
import ReactApexChart from "react-apexcharts";
import { ApexOptions } from "apexcharts";
import { useIntl } from "react-intl";
import { formatNumbers } from "@/app/utils/formatNumber";
import { fetchGeneric } from "../api";
import { useQuery } from "@tanstack/react-query";
import { SelctedMonth } from "@/app/pages/dashboard/apis/dashboardservice";
import { Loader } from "@/app/components/Loader";
import { EmptyState } from "@/app/components/Error";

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
const quarters = ["Q1", "Q2", "Q3", "Q4"];
const MonthsQ1 = ["Jan", "Feb", "Mar"];
const MonthsQ2 = ["Apr", "May", "Jun"];
const MonthsQ3 = ["Jul", "Aug", "Sep"];
const MonthsQ4 = ["Oct", "Nov", "Dec"];
export const WasteCategoryCalculatorDashboard: FC<
  WaterToWineRatioChartProps
> = ({
  filters,
  showTypeChart, // Default to bar chart
}) => {
  const intl = useIntl();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const params = {
    ...filters,
    category: "Waste",
    subCategory: "",
  };

  const {
    data: pgsGoodsData,
    isLoading,
    isError,
  } = useQuery({
    queryKey: [
      "environment-waste",
      filters.fromDate,
      filters.period,
      filters.yearselection,
      showTypeChart,
    ],
    queryFn: () => fetchGeneric(params),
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

  const { chartData, chartLabels, yAxisMax } = useMemo(() => {
    if (!pgsGoodsData?.data?.length) {
      return {
        chartData: [
          {
            name: intl.formatMessage({ id: "Purchased Goods and Services" }),
            data: [0],
          },
        ],
        chartLabels: [""],
        yAxisMax: 1000, // Default max if no data
      };
    }

    const sortedData = (pgsGoodsData.data as SingleBarChart[]).sort(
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
            name: intl.formatMessage({ id: "Waste" }),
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
          data: quarterMonths.map((m) => monthDataMap.get(m) ?? 0),
        };
      });
    } else if (filters.yearselection === "M") {
      // Check if a specific month is selected (e.g., "M7" for July)
      if (
        filters.period === "M" &&
        filters.month &&
        filters.month.startsWith("M")
      ) {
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
              console.log(months[month], d.value);

              monthDataMap.set(months[month], d.value);
            });
          return {
            name: subCat,
            data: months.map((m) => monthDataMap.get(m) ?? 0),
          };
        });
      }
    } else if (filters.yearselection === "Q") {
      labels = quarters;
      series = subCategories.map((subCat) => {
        const quarterDataMap = new Map<string, number>(
          quarters.map((q) => [q, 0]),
        );
        sortedData
          .filter((d) => d.subCategory === subCat)
          .forEach((d) => {
            const quarter = getQuarterFromDate(d.fromDate);
            quarterDataMap.set(quarter, quarterDataMap.get(quarter)! + d.value);
          });
        return {
          name: subCat,
          data: quarters.map((q) => quarterDataMap.get(q) ?? 0),
        };
      });
    } else if (/^L\d+$/.test(filters.yearselection)) {
      const year = Number(filters.year);
      labels = [year - 4, year - 3, year - 2, year - 1, year].map(String);
      series = subCategories.map((subCat) => {
        const yearDataMap = new Map<string, number>(labels.map((y) => [y, 0]));
        sortedData
          .filter((d) => d.subCategory === subCat)
          .forEach((d) => {
            const yearFromData = d.esgYear.toString();
            if (labels.includes(yearFromData)) {
              yearDataMap.set(
                yearFromData,
                yearDataMap.get(yearFromData)! + d.value,
              );
            }
          });
        return {
          name: subCat,
          data: labels.map((y) => yearDataMap.get(y) ?? 0),
        };
      });
    }
    // Calculate the maximum value for y-axis
    let maxValue = 0;
    series.forEach((subCatSeries) => {
      const subCatMax = Math.max(...subCatSeries.data);
      maxValue = Math.max(maxValue, subCatMax);
    });

    // Add 10% padding to the max value for better visualization
    const yAxisMax = maxValue * 1.1;

    return {
      chartData:
        series.length > 0
          ? series
          : [
              {
                name: intl.formatMessage({
                  id: "Waste",
                }),
                data: [0],
              },
            ],
      chartLabels: labels,
      yAxisMax: yAxisMax > 0 ? yAxisMax : 1000, // Fallback to 1000 if max is 0
    };
  }, [pgsGoodsData, filters, intl]);
  const chartOptions: any = {
    chart: {
      type: showTypeChart,
      height: 350,
      stacked: true,
      toolbar: { show: false },
      zoom: { enabled: false },
    },
    dataLabels: { enabled: false },
    stroke: { curve: "smooth", width: 2 }, // For line chart
    markers: { size: 4, hover: { size: 6 } }, // For line chart
    xaxis: {
      categories: chartLabels,
      // tickPlacement: "on",
      labels: { style: { fontSize: "14px" } },
    },
    yaxis: {
      title: {
        text: intl.formatMessage({ id: "Metric tons of CO2 equivalent" }),
        offsetX: 7,
      }, // Adjusted title
      labels: { formatter: (value: number) => formatNumbers(value) },
    },
    colors: ["#FE6A35", "#FF9800", "#9C27B0", "#03A9F4"], // Dynamic colors (add more if needed)
    legend: { position: "bottom", horizontalAlign: "center" },
    tooltip: {
      y: { formatter: (val: number) => `${val.toFixed(1)}` },
    },
  };
  if (isLoading) return <Loader />;
  if (isError) return <EmptyState isError />;

  return (
    <div className="mixed-chart">
      <ReactApexChart
        options={chartOptions}
        series={chartData}
        // type={showTypeChart}
        type={showTypeChart === "bar" ? "bar" : "line"}
        height={350}
      />
    </div>
  );
};
