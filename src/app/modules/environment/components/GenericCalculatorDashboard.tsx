import { useQuery } from "@tanstack/react-query";
import Chart from "react-apexcharts";
import ReactApexChart from "react-apexcharts";
import { fetchGeneric, fetchWaste } from "../api";
import { useEffect, useMemo, useState } from "react";
import { Loader } from "@/app/components/Loader";
import { EmptyState } from "@/app/components/Error";
import { getLabelByFilter } from "@/app/utils/getFilterLabel";
import { formatNumbers } from "@/app/utils/formatNumber";
import { value } from "valibot";
import { CategroyNames, getCategorysData } from "@/app/pages/GhgCalculator/api";
import { useAuth } from "../../auth";
import { useIntl } from "react-intl";

const quarters = ["Q1", "Q2", "Q3", "Q4"];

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

export const GenericCalculatorDashboard = ({
  filters,
  showTypeChart,
}: {
  filters: BaseDashboardFilters;
  showTypeChart?: string;
}) => {
  const intl = useIntl();
  const { currentUser, setIsloader } = useAuth();
  const [selectedValue, setSelectedValue] = useState<string>("");
  const [subCategory, setSubCategory] = useState("");

  const { data: categoryAllData, refetch: categoryAllDataRefetch } = useQuery({
    queryKey: ["genericCategory", currentUser?.tenantId],
    queryFn: () =>
      getCategorysData({
        tenantId: String(currentUser?.tenantId),
        scope: "scope1",
      }),
    refetchOnWindowFocus: false,
    staleTime: 1000000,
  });

  const params = {
    ...filters,
    category: selectedValue,
    subCategory: subCategory,
  };

  const { data, isLoading, isError } = useQuery({
    queryKey: [
      "environment-Generic-calculator",
      subCategory,
      filters.fromDate,
      filters.period,
      filters.yearselection,
      showTypeChart,
      selectedValue,
    ],
    queryFn: () => fetchGeneric(params),
    enabled: !!filters.period && !!filters.year,
    refetchOnWindowFocus: false,
  });

  console.log(categoryAllData, "categoryAllData");

  function getQuarterFromDate(timestamp: number): string {
    const date = new Date(timestamp);
    const month = date.getUTCMonth(); // 0-based index
    if (month >= 0 && month <= 2) return "Q1";
    if (month >= 3 && month <= 5) return "Q2";
    if (month >= 6 && month <= 8) return "Q3";
    return "Q4"; // Default case
  }

  const { chartData, chartLabels, yAxisMax } = useMemo(() => {
    if (!data?.data?.length) {
      return {
        chartData: [
          {
            name: intl.formatMessage({ id: "End-of-Life Sold Products" }),
            data: [0],
          },
        ],
        chartLabels: [""],
        yAxisMax: 1000, // Default max if no data
      };
    }

    const sortedData = (data.data as SingleBarChart[]).sort(
      (a, b) => a.fromDate - b.fromDate,
    );
    const subCategories = [...new Set(sortedData.map((d) => d.subCategory))];
    let labels: string[] = [];
    let series: { name: string; data: number[] }[] = [];

    // Determine labels based on filters
    if (filters.yearselection === "M") {
      labels = months;
    } else if (filters.yearselection === "Q") {
      labels = quarters;
    } else if (/^L\d+$/.test(filters.yearselection)) {
      const year = Number(filters.year);
      labels = [year - 4, year - 3, year - 2, year - 1, year].map(String);
    }

    // Process data for grouped bar chart
    if (filters.yearselection === "M") {
      series = subCategories.map((subCat) => {
        const monthDataMap = new Map<string, number>(months.map((m) => [m, 0]));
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
    } else if (filters.yearselection === "Q") {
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
    let yAxisMax = maxValue * 1.1;

    // Ensure yAxisMax is at least a reasonable value for small datasets
    yAxisMax = Math.max(yAxisMax, 50);

    return {
      chartData:
        series.length > 0
          ? series
          : [
              {
                name: intl.formatMessage({ id: "Generic" }),
                data: [0],
              },
            ],
      chartLabels: labels,
      yAxisMax,
    };
  }, [data, filters, intl]);
  if (!categoryAllData) {
    return null;
  }

  const numericKeys = categoryAllData
    ? Object.keys(categoryAllData).map(Number)
    : [];

  const currentUserId: any =
    numericKeys.length > 1 ? numericKeys[1] : undefined;
  const subCategories = categoryAllData[currentUserId][selectedValue] || [];
  const currentUserCategoriesDataKeys =
    currentUserId !== undefined && categoryAllData[currentUserId]
      ? Object.keys(categoryAllData[currentUserId])
      : [];
  const chartOptions: any = {
    chart: {
      type: showTypeChart,
      height: 350,
      stacked: false, // Ensure no stacking for grouped bars
      toolbar: { show: false },
      zoom: { enabled: false },
    },
    plotOptions: {
      bar: {
        horizontal: false, // Vertical bars
        columnWidth: "90%", // Adjust width for grouped bars (changed from 95% to match other components)
        distributed: false, // Group bars by category (month)
      },
    },
    dataLabels: {
      enabled: false, // Disable data labels for clarity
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
    },
    yaxis: {
      title: {
        text: intl.formatMessage({ id: "Metric tons of CO2 equivalent" }),
        offsetX: 7,
      },
      labels: {
        formatter: (value: number) => formatNumbers(value),
      },
      min: 0,
      max: yAxisMax, // Dynamically set based on data
      tickAmount: 5,
      forceNiceScale: true, // Ensure better scaling for small values
    },
    colors: ["#cf7438", "#4b91e2", "#ca7835", "#42d65d", "#95daf7"], // Support up to 5 subcategories
    fill: {
      opacity: 1,
    },
    legend: {
      position: "bottom", // Changed to top to match other components
      horizontalAlign: "center",
      offsetX: 40,
      showForZeroSeries: true, // Ensure subcategories with 0 values show in legend
    },
    tooltip: {
      y: { formatter: (val: number) => `${formatNumbers(val)} tCO2e` },
    },
  };
  if (isLoading) return <Loader />;
  if (isError) return <EmptyState isError />;
  // if (!data || data.data.length === 0) {
  //   return <EmptyState />;
  // }

  return (
    <>
      <div className="d-flex justify-content-start gap-2">
        <div>
          <select
            value={selectedValue}
            onChange={(e) => setSelectedValue(e.target.value)}
            className="p-1 rounded border-0 bg-light-secondary cursor-pointer "
            style={{ width: 200, marginTop: -10 }}
          >
            <option value="" disabled>
              {intl.formatMessage({ id: "Select Category" })}
            </option>
            {currentUserCategoriesDataKeys.map((item, index) => (
              <option key={index} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
        <div>
          <select
            value={subCategory}
            onChange={(e) => setSubCategory(e.target.value)}
            disabled={!selectedValue}
            className="p-1 rounded border-0 bg-light-secondary cursor-pointer"
            style={{ width: 160, marginTop: -10 }}
          >
            <option value="">
              {intl.formatMessage({ id: "Select SubCategory" })}
            </option>
            {subCategories.map((item, index) => (
              <option key={index} value={item.subCategory}>
                {item?.subCategory}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div style={{ marginTop: -13 }}>
        <div className="mixed-chart">
          <ReactApexChart
            options={chartOptions}
            series={chartData}
            type={showTypeChart === "bar" ? "bar" : "line"}
            height={350}
          />
        </div>
      </div>
    </>
  );
};
