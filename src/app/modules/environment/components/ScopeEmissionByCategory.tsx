import React, { FC } from "react";
import ReactApexChart from "react-apexcharts";
import { useIntl } from "react-intl";
import { formatNumbers } from "@/app/utils/formatNumber";
import { fetchGeneric, fetchScopeEmissionByCategory } from "../api";
import { useQuery } from "@tanstack/react-query";
import { Loader } from "@/app/components/Loader";
import { EmptyState } from "@/app/components/Error";
import { useMemo } from "react";
import { SelctedMonth } from "@/app/pages/dashboard/apis/dashboardservice";

interface GenericDashboardProps {
  filters: BaseDashboardFilters;
  showTypeChart?: string;
  category?: string;
  subCategory?: string;
  color?: string[];
  scopeList?: string[];
  yaxistitle?: string;
  unit?: string;
  route: string;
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

const ScopeEmissionByCategory: FC<GenericDashboardProps> = ({
  filters,
  showTypeChart = "bar",
  category = "",
  subCategory = "",
  color = ["#E91E63", "#9C27B0", "#42d65d", "#95daf7", "#cf7438"],
  scopeList = [],
  yaxistitle = "Metric tons of CO2 equivalent",
  unit = "tCO2e",
  apicategory = "",
  route = "emission-scope-category",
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
      category + "emission-scope-category" + filters?.year,
      filters.fromDate,
      filters.period,
      filters.yearselection,
      showTypeChart,
    ],
    queryFn: () => fetchScopeEmissionByCategory(params, route),
    enabled: !!filters?.period && !!filters?.year,
    refetchOnWindowFocus: false,
  });

  function getQuarterFromDate(timestamp: number): string {
    const date = new Date(timestamp);
    const month = date.getUTCMonth();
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
        yAxisMax: 1000,
      };
    }

    const sortedData = (pgsGoodsData?.data as SingleBarChart[]).sort(
      (a, b) => a.fromDate - b.fromDate,
    );

    const categories = [...new Set(sortedData.map((d) => d.category))];
    let labels: any[] = [];

    if (filters?.period === "C") {
      const uniqueLabel = new Set<string>();
      sortedData.forEach((d) => {
        if (d.value > 0) {
          const date = new Date(d.fromDate);
          const month = months[date.getUTCMonth()];
          const year = date.getUTCFullYear();
          uniqueLabel.add(`${month}/${year}`);
        }
      });

      // Sort labels chronologically
      labels = Array.from(uniqueLabel).sort((a, b) => {
        const [monthA, yearA] = a.split("/");
        const [monthB, yearB] = b.split("/");
        const dateA = new Date(`${monthA} 1, ${yearA}`);
        const dateB = new Date(`${monthB} 1, ${yearB}`);
        return dateA.getTime() - dateB.getTime();
      });
    } else if (filters?.period === "Q") {
      let quarterMonths: string[] = [];
      if (filters.quarter === "Q1") quarterMonths = MonthsQ1;
      else if (filters.quarter === "Q2") quarterMonths = MonthsQ2;
      else if (filters.quarter === "Q3") quarterMonths = MonthsQ3;
      else if (filters.quarter === "Q4") quarterMonths = MonthsQ4;
      labels = quarterMonths;
    } else if (filters?.yearselection === "M") {
      if (
        filters.period === "M" &&
        filters.month &&
        filters.month.startsWith("M")
      ) {
        const monthIndex =
          SelctedMonth[filters?.month as keyof typeof SelctedMonth];
        labels = [months[monthIndex]];
      } else {
        labels = months;
      }
    } else if (filters?.yearselection === "Q") {
      labels = quarters;
    } else if (/^L\d+$/.test(filters?.yearselection)) {
      const year = Number(filters.year);
      labels = [year - 4, year - 3, year - 2, year - 1, year].map(String);
    }

    const labelCategoryMap = new Map<string, Set<string>>();
    labels.forEach((label) => {
      labelCategoryMap.set(label, new Set<string>());
    });

    if (filters.period === "C") {
      sortedData.forEach((d) => {
        const date = new Date(d.fromDate);
        const month = months[date.getUTCMonth()];
        const year = date.getUTCFullYear();
        const label = `${month}/${year}`;
        if (d.value > 0 && labels.includes(label)) {
          labelCategoryMap.get(label)?.add(d.category);
        }
      });
    } else if (filters?.period === "Q") {
      sortedData.forEach((d) => {
        const month = new Date(d.fromDate).getUTCMonth();
        const monthLabel = months[month];
        const cat = d.category;

        let quarterMonths: string[] = [];
        if (filters?.quarter === "Q1") quarterMonths = MonthsQ1;
        else if (filters?.quarter === "Q2") quarterMonths = MonthsQ2;
        else if (filters?.quarter === "Q3") quarterMonths = MonthsQ3;
        else if (filters?.quarter === "Q4") quarterMonths = MonthsQ4;

        if (quarterMonths.includes(monthLabel) && d.value > 0) {
          labelCategoryMap.get(monthLabel)?.add(cat);
        }
      });
    } else if (filters?.yearselection === "M") {
      if (
        filters.period === "M" &&
        filters.month &&
        filters.month.startsWith("M")
      ) {
        const monthIndex =
          SelctedMonth[filters.month as keyof typeof SelctedMonth];
        const selectedMonth = months[monthIndex];

        sortedData.forEach((d) => {
          const month = new Date(d.fromDate).getUTCMonth();
          if (month === monthIndex && d.value > 0) {
            labelCategoryMap.get(selectedMonth)?.add(d.category);
          }
        });
      } else {
        sortedData.forEach((d) => {
          const month = new Date(d.fromDate).getUTCMonth();
          const monthLabel = months[month];
          if (d.value > 0) {
            labelCategoryMap.get(monthLabel)?.add(d.category);
          }
        });
      }
    } else if (filters.yearselection === "Q") {
      sortedData.forEach((d) => {
        const quarter = getQuarterFromDate(d.fromDate);
        if (d.value > 0) {
          labelCategoryMap.get(quarter)?.add(d.category);
        }
      });
    } else if (/^L\d+$/.test(filters.yearselection)) {
      sortedData.forEach((d) => {
        const yearString = d.esgYear.toString();
        if (labels.includes(yearString) && d.value > 0) {
          labelCategoryMap.get(yearString)?.add(d.category);
        }
      });
    }

    const modifiedSeries: Array<{
      name: string;
      data: Array<number | null>;
    }> = [];

    const activeCategories = new Set<string>();

    categories.forEach((cat) => {
      const values: Array<number | null> = [];
      let hasData = false;
      labels.forEach((label) => {
        const catsForLabel = labelCategoryMap.get(label) || new Set<string>();
        let totalValue = 0;
        sortedData.forEach((d) => {
          if (d.category === cat) {
            let matchesLabel = false;
            if (filters.period === "C") {
              const date = new Date(d.fromDate);
              const month = months[date.getUTCMonth()];
              const year = date.getUTCFullYear();
              matchesLabel = `${month}/${year}` === label;
            } else if (filters.period === "Q") {
              const month = new Date(d.fromDate).getUTCMonth();
              const monthLabel = months[month];
              matchesLabel = monthLabel === label;
            } else if (filters.yearselection === "M") {
              if (
                filters.period === "M" &&
                filters.month &&
                filters.month.startsWith("M")
              ) {
                const monthIndex =
                  SelctedMonth[filters.month as keyof typeof SelctedMonth];
                matchesLabel =
                  new Date(d.fromDate).getUTCMonth() === monthIndex;
              } else {
                const month = new Date(d.fromDate).getUTCMonth();
                matchesLabel = months[month] === label;
              }
            } else if (filters.yearselection === "Q") {
              matchesLabel = getQuarterFromDate(d.fromDate) === label;
            } else if (/^L\d+$/.test(filters.yearselection)) {
              matchesLabel = d.esgYear.toString() === label;
            }

            if (matchesLabel) {
              totalValue += d.value;
            }
          }
        });

        if (catsForLabel.has(cat)) {
          values.push(totalValue);
          hasData = true;
        } else {
          values.push(null);
        }
      });

      if (hasData) {
        modifiedSeries.push({
          name: cat,
          data: values,
        });
        activeCategories.add(cat);
      }
    });

    let maxValue = 0;
    modifiedSeries.forEach((catSeries) => {
      const nonNullValues = catSeries.data.filter(
        (val) => val !== null,
      ) as number[];
      if (nonNullValues.length > 0) {
        const catMax = Math.max(...nonNullValues);
        maxValue = Math.max(maxValue, catMax);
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
                data: [0],
              },
            ],
      chartLabels: labels,
      yAxisMax,
    };
  }, [pgsGoodsData, filters, intl]);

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
        stacked: true,
        horizontal: false,
        columnWidth: "70%",
        distributed: false,
        dataLabels: {
          position: "top",
        },
        borderRadius: 2,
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
      width: showTypeChart === "bar" ? 0.3 : 2,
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
        style: {
          fontSize: "12px", // Slightly smaller font size
          fontFamily: "Helvetica, Arial, sans-serif",
        },
        // Keep the rotation
        rotateAlways: false, // trim: false, // Don't trim the labels
        hideOverlappingLabels: true, // Hide overlapping labels
        offsetY: 5, // Add some vertical spacing
        formatter: function (value) {
          // For year labels, keep them as is
          if (typeof value === "number" || !isNaN(parseInt(value))) {
            return value;
          }
          // For month/year labels like "Jan/2023", keep them short
          return value;
        },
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
          series={chartData ? chartData : []}
          type={showTypeChart === "bar" ? "bar" : "line"}
          height={350}
        />
      )}
    </div>
  );
};

export default ScopeEmissionByCategory;
