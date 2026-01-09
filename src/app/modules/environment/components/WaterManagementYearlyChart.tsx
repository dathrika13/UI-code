import Chart from "react-apexcharts";
import { useQuery } from "@tanstack/react-query";
import { fetchElectricityWaterPurchased } from "../api";
import { useMemo } from "react";
import { EmptyState } from "@/app/components/Error";
import { getLabelByFilter } from "@/app/utils/getFilterLabel";
import { useIntl } from "react-intl";
import { formatNumbers } from "@/app/utils/formatNumber";
import { Loader } from "@/app/components/Loader";
import ReactApexChart from "react-apexcharts";
import { SelctedMonth } from "@/app/pages/dashboard/apis/dashboardservice";
// Sort the data based on fromDate
const Quarters = ["Q1", "Q2", "Q3", "Q4"];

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

const quarterToMonthsMap: Record<string, string[]> = {
  Q1: MonthsQ1,
  Q2: MonthsQ2,
  Q3: MonthsQ3,
  Q4: MonthsQ4,
};

export const WaterManagementYearlyChart = ({
  filters,
  showTypeChart,
  locationId,
}: {
  filters: BaseDashboardFilters;
  showTypeChart?: string;
  locationId?: LocationDashboard[];
}) => {
  const intl = useIntl();
  console.log(locationId, "electricity purchased");
  const params = {
    ...filters,
    locationIds: locationId?.map((el) => el.id),
  };

  const { data, isLoading, isError } = useQuery({
    queryKey: [
      "electricity-purchased" + locationId?.length,
      filters.period,
      filters.yearselection,
      filters.quarter,
      filters.year,
      filters.fromDate,
      showTypeChart,
      locationId,
    ],
    queryFn: () => fetchElectricityWaterPurchased(params),
    enabled: !!filters.period && !!filters.yearselection && !!filters.year,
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
            name: "Location 1",
            data: [0],
          },
        ],
        labels: [""],
      };
    }

    const sortedData = data?.data
      ? (data.data as any[]).sort((a, b) => a.fromDate - b.fromDate)
      : [];

    // Use all locationIds from props (this is the source of truth for what should be displayed)
    const locationIds = allLocationIds;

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
        series = allLocationIds.map((locationId) => {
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
        series = allLocationIds.map((locationId) => {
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
    } else if (/^L\d+$/.test(filters.yearselection) || filters.period === "Y") {
      // Yearly selection (Last N years)
      const year = Number(filters.year);
      labels = [year - 4, year - 3, year - 2, year - 1, year].map(String);

      // Create series for ALL locations from props (not just those with data)
      series = allLocationIds.map((locationId) => {
        const yearDataMap = new Map<string, number>(labels.map((y) => [y, 0]));

        // Only process data for this specific location if it exists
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
      // Custom date range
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
                : "Location 1",
            data: [0],
          },
        ];
      }
    } else if (filters.period === "Q") {
      // Specific quarter with monthly breakdown
      const selectedQuarter = filters.quarter || "Q1";
      const quarterMonths = quarterToMonthsMap[selectedQuarter] || MonthsQ1;

      labels = quarterMonths;
      series = allLocationIds.map((locationId) => {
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

    // Ensure non-empty data - always show all locations from props
    if (labels.length === 0 || series.length === 0) {
      labels =
        filters.period === "Q"
          ? quarterToMonthsMap[filters.quarter || "Q1"]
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
                    : "Location 1",
                data: [0],
              },
            ],
      labels,
    };
  }, [data, filters, showTypeChart, locationId]);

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
      categories: res.labels.length > 0 ? res.labels : [0],
      labels: {
        style: { fontSize: "12px" },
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
        text: intl.formatMessage({
          id: "Electricity Purchased($)",
        }),
        offsetX: 8,
      },
      labels: {
        formatter: (value: number) => {
          return formatNumbers(value);
        },
      },
    },
    colors: [
      "#2E8B57",
      "#FF4500",
      "#9932CC",
      "#FFD700",
      "#DC143C",
      "#20B2AA",
      "#FF1493",
      "#32CD32",
      "#4169E1",
      "#FF8C00",
    ],
    fill: {
      opacity: 1,
    },
    legend: {
      position: "bottom",
      horizontalAlign: "center",
      offsetX: 40,
      showForZeroSeries: true,
    },
    tooltip: {
      y: {
        formatter: (value: number) =>
          `${
            value?.toLocaleString(undefined, {
              minimumFractionDigits: 0,
              maximumFractionDigits: 2,
            }) || "0"
          }`,
      },
    },
  };

  if (isLoading) return <Loader />;
  if (isError) return <EmptyState isError />;

  console.log("API Response:", data?.data);
  console.log("Chart Data:", res.data, "Labels:", res.labels);

  return (
    <div className="mixed-chart">
      {res.data && (
        <ReactApexChart
          options={chartOptions}
          series={res.data ? res.data : []}
          type={showTypeChart === "bar" ? "bar" : "line"}
          height={350}
        />
      )}
    </div>
  );
};
