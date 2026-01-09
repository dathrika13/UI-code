import React, { FC, useEffect, useState } from "react";
import ReactApexChart from "react-apexcharts";
import { ApexOptions } from "apexcharts";
import { DashboardCard } from "../components/DashboardCard";
import { FilterMenu } from "@/app/components/FilterMenu";
import { useIntl } from "react-intl";
import { useAuth } from "../../auth";

interface EnergyToWineRatioChartProps {
  filters: any;
  showTypeChart?: string;
}

const EnergyToWineRatioChart: FC<EnergyToWineRatioChartProps> = ({
  filters,
  showTypeChart,
}) => {
  const intl = useIntl();
  const [chartData, setChartData] = useState<any>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [label, setLabel] = useState<string[]>([]);
  const { currentUser } = useAuth();
  const [localFilters, setLocalFilters] =
    useState<BaseDashboardFilters>(filters);
  const months: any = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const filterDataByDateRange = (data, fromEpoch, toEpoch) => {
    const fromDate1 = new Date(fromEpoch);
    const toDate = new Date(toEpoch);
    let [year, month] = fromDate1.toISOString().split("-");

    let fromDate = new Date(Date.UTC(parseInt(year), parseInt(month) - 1, 1));

    const fromYear = parseInt(year);
    const toYear = toDate.getFullYear();
    const fromMonthIndex = parseInt(month) - 1; // 0-based (e.g., April = 3)
    const toMonthIndex = toDate.getMonth() - 1; // 0-based (e.g., October = 9)
    const months = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];
    return data.filter((item) => {
      const itemYear = parseInt(item.Year);
      const itemMonthIndex = months.indexOf(item.Month);

      // Check if the item's date falls within the range
      if (itemYear === fromYear && itemYear === toYear) {
        // Same year: check if month is within fromMonthIndex and toMonthIndex
        return (
          itemMonthIndex >= fromMonthIndex && itemMonthIndex <= toMonthIndex
        );
      } else if (itemYear === fromYear) {
        // From year: check if month is >= fromMonthIndex
        return itemMonthIndex >= fromMonthIndex;
      } else if (itemYear === toYear) {
        // To year: check if month is <= toMonthIndex
        return itemMonthIndex <= toMonthIndex;
      } else {
        // Any year between fromYear and toYear is included
        return itemYear > fromYear && itemYear < toYear;
      }
    });
  };

  useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  useEffect(() => {
    let rawData;
    let labels: any = [];
    const loadData = async () => {
      setLoading(true);
      setError(null);

      try {
        let rawData: any[] = [];
        let labels: string[] = [];
        const { period, yearselection, year, fromDate, toDate, tenantId } =
          filters;
        const isYearlySelection = /^L\d+$/.test(yearselection || "");

        if (period === "C") {
          const d1 = await import(
            "@/json/DV_EnergyWineIntensity copy.json"
          ).then((m) => m.default);
          const d2 = await import(
            "@/json/DV_EnergyWineIntensityM2025.json"
          ).then((m) => m.default);
          rawData = filterDataByDateRange(d1.concat(d2), fromDate!, toDate!);
          const pairs = rawData
            .filter((i) => i.energy_wine_ratio != null)
            .map((i) => `${i.Month.substring(0, 3)}/${i.Year}`);
          labels = Array.from(new Set(pairs));
          setLabel(labels);
        } else if (yearselection === "M") {
          rawData = await import(
            year === "2025"
              ? "@/json/DV_EnergyWineIntensityM2025.json"
              : "@/json/DV_EnergyWineIntensity copy.json"
          ).then((m) => m.default);
          setLabel([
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
          ]);
        } else if (yearselection === "Q") {
          rawData = await import(
            year === "2025"
              ? "@/json/DV_EnergyWineIntensity20205 Q.json"
              : "@/json/DV_EnergyWineIntensityQ copy.json"
          ).then((m) => m.default);
          setLabel(["Q1", "Q2", "Q3", "Q4"]);
        } else if (isYearlySelection) {
          if (filters?.year == "2024") {
            rawData = await import(
              "@/json/DV_EnergyWineIntensityYearly copy.json"
            ).then((module) => module.default);
            labels = rawData
              .filter((item: any) => item.brand === "Argyle Winery")
              .map((item: any) => item.Year);
            setLabel(["2020", "2021", "2022", "2023", "2024"]);
          } else if (filters?.year == "2025") {
            rawData = await import(
              "@/json/DV_EnergyWineIntensity2025Yearly.json"
            ).then((module) => module.default);
            labels = rawData
              .filter((item: any) => item.brand === "Argyle Winery")
              .map((item: any) => item.Year);

            setLabel(["2021", "2022", "2023", "2024", "2025"]);
          }
        } else {
          rawData = await import(
            "@/json/DV_EnergyWineIntensity2021 copy.json"
          ).then((m) => m.default);
        }

        if (!Array.isArray(rawData)) {
          throw new Error("Data is not in expected format");
        }

        const argyleData = rawData
          .filter((i) => i.brand === "Argyle Winery")
          .map((i) => i.energy_wine_ratio);
        const macrostieData = rawData
          .filter((i) => i.brand === "Macrostie Winery")
          .map((i) => i.energy_wine_ratio);
        const markhamData = rawData
          .filter((i) => i.brand === "Markham Winery")
          .map((i) => i.energy_wine_ratio);

        const nameMap: Record<string, string> =
          currentUser?.tenantId !== 2
            ? {
                "Argyle Winery": "Winery 1",
                "Macrostie Winery": "Winery 2",
                "Markham Vineyards": "Vineyard 1",
              }
            : {
                "Argyle Winery": "Argyle Winery",
                "Macrostie Winery": "Macrostie Winery",
                "Markham Vineyards": "Markham Vineyards",
              };
        const remap = (orig: string) => nameMap[orig] ?? orig;

        if (rawData.length > 0) {
          setChartData([
            { name: remap("Argyle Winery"), data: argyleData },
            { name: remap("Macrostie Winery"), data: macrostieData },
            { name: remap("Markham Vineyards"), data: markhamData },
          ]);
        } else {
          setChartData(
            filters?.yearselection === "M"
              ? [
                  {
                    name: "Argyle Winery",
                    data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                  },
                  {
                    name: "Macrostie Winery",
                    data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                  },
                  {
                    name: "Markham Winery",
                    data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                  },
                ]
              : filters?.yearselection === "Q"
                ? [
                    {
                      name: "Argyle Winery",
                      data: [0, 0, 0, 0],
                    },
                    {
                      name: "Macrostie Winery",
                      data: [0, 0, 0, 0],
                    },
                    {
                      name: "Markham Winery",
                      data: [0, 0, 0, 0],
                    },
                  ]
                : [],
          );
        }
      } catch (err) {
        console.error("Error in data processing:", err);
        setError(
          err instanceof Error
            ? err.message
            : "An error occurred loading the data",
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [filters, showTypeChart, localFilters]);

  const chartOptions: ApexOptions = {
    chart: {
      type: "line",
      height: 350,
      toolbar: { show: false },
      zoom: { enabled: false },
    },
    dataLabels: { enabled: false },
    stroke: {
      curve: "smooth",
      width: 2,
    },
    markers: {
      size: 4,
      hover: { size: 6 },
    },
    xaxis: {
      categories: label,
      // // tickPlacement: "on", // Ensures proper spacing
      labels: {
        style: {
          fontSize: "12px", // Adjust font size if needed
        },
      },
    },
    yaxis: {
      title: {
        text: intl.formatMessage({ id: "Energy(KWh) / Wine(gallons)" }),
        offsetX: 6,
      },
    },
    // Define three colors for the three series
    colors: ["#FF9800", "#9C27B0", "#03A9F4"],
    legend: {
      position: "bottom",
      horizontalAlign: "center",
    },
    tooltip: {
      y: {
        formatter: (val: number) => (val !== null ? val.toFixed(1) : "N/A"),
      },
    },
    annotations:
      chartData[0]?.data?.length > 0
        ? {
            yaxis: [
              {
                y: chartData[0]?.data?.length < 0 ? 2.7 : 6,
                borderColor: "#FF4560",
                strokeDashArray: 4,
                label: {
                  text: "2.7",
                  borderColor: "#FF4560",
                  style: {
                    color: "#fff",
                    background: "#FF4560",
                  },
                  position: "left",
                  offsetX: -10,
                },
              },
              {
                y: 2.7,
                // No line drawn for the right-side label
                borderColor: "transparent",
                strokeDashArray: 0,
                label: {
                  text: "",
                  style: {
                    color: "#fff",
                    background: "#FF4560",
                  },
                  position: "right",
                  offsetX: 10,
                },
              },
            ],
          }
        : {
            yaxis: [{}],
          },
  };

  return (
    <div className="mixed-chart">
      {chartData.length > 0 ? (
        <ReactApexChart
          options={chartOptions}
          series={chartData}
          type={showTypeChart === "bar" ? "bar" : "line"}
          height={350}
        />
      ) : (
        <div
          className="d-flex justify-content-center align-items-center"
          style={{ height: "350px" }}
        >
          {intl.formatMessage({ id: "No data available" })}
        </div>
      )}
    </div>
  );
};

export default EnergyToWineRatioChart;
