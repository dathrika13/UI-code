import { useQuery } from "@tanstack/react-query";
import Chart from "react-apexcharts";
import { fetchWaste } from "../api";
import { useMemo } from "react";
import { Loader } from "@/app/components/Loader";
import { EmptyState } from "@/app/components/Error";
import { getLabelByFilter } from "@/app/utils/getFilterLabel";
import { formatNumbers } from "@/app/utils/formatNumber";
import { value } from "valibot";
import { useIntl } from "react-intl";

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

export const WasteManagement = ({
  filters,
  showTypeChart,
}: {
  filters: BaseDashboardFilters;
  showTypeChart?: string;
}) => {
  const intl = useIntl();

  const { data, isLoading, isError } = useQuery({
    queryKey: [
      "environment-waste-management",
      filters.fromDate,
      filters.period,
      filters.yearselection,
      showTypeChart,
    ],
    queryFn: () => fetchWaste(filters),
    enabled: !!filters.period && !!filters.year,
    refetchOnWindowFocus: false,
  });

  const wasteData = useMemo(() => {
    let wasteRecycledData: number[] = [];
    let nonHazardousWasteData: number[] = [];
    let labels: string[] = [];
    for (let d of data?.data?.sort((a, b) => a.fromDate - b.fromDate) || []) {
      if ("wasteRecycled" in d) {
        wasteRecycledData.push(d.wasteRecycled);
      }
      if ("nonHazardousWaste" in d) {
        nonHazardousWasteData.push(d.nonHazardousWaste);
      }
      labels.push(getLabelByFilter(d, filters));
    }

    if (filters.period === "C") {
      wasteRecycledData = [];
      nonHazardousWasteData = [];
      labels = [];

      // Sort data by fromDate
      const sortedData = (data?.data || []).sort(
        (a, b) => a.fromDate - b.fromDate,
      );

      // Process each data point
      for (let d of sortedData) {
        if ("wasteRecycled" in d && "nonHazardousWaste" in d) {
          // Only include months with valid data
          wasteRecycledData.push(d.wasteRecycled);
          nonHazardousWasteData.push(d.nonHazardousWaste);

          // Convert epoch fromDate to month/year format (e.g., Jan/2021)
          const date = new Date(d.fromDate);
          const month = date.toLocaleString("default", { month: "short" });
          const year = date.getFullYear();
          labels.push(`${month}/${year}`);
        }
      }

      // If no data, return empty arrays to avoid empty dashboard
      if (labels.length === 0) {
        wasteRecycledData = [0];
        nonHazardousWasteData = [0];
        labels = [];
      }
    } else if (filters.period === "Y") {
      const lastmonth = months.indexOf(labels[labels.length - 1]);
      if (labels.length > 0 && filters.yearselection === "M") {
        // for (let i = 0; i < lastmonth; i++) {
        //   if (!labels.includes(months[i])) {
        //     labels.splice(i, 0, months[i]);
        //     wasteRecycledData.splice(i, 0, 0);
        //     nonHazardousWasteData.splice(i, 0, 0);
        //   }
        // }
      } else if (labels.length > 0 && filters.yearselection === "Q") {
        labels = [...Quaters];
        if (labels.length > 0) {
          for (let i = 0; i < 4; i++) {
            if (!labels.includes(Quaters[i])) {
              labels.splice(i, 0, Quaters[i]);
              wasteRecycledData.splice(i, 0, 0);
              nonHazardousWasteData.splice(i, 0, 0);
            }
          }
        } else {
          console.log("Quaters");
          labels = [...Quaters];
          wasteRecycledData = [0, 0, 0, 0];
        }
      } else if (filters.yearselection === "L3") {
        let year: any = Number(filters.year); // Convert to a number
        labels = [year - 4, year - 3, year - 2, year - 1, year]; // Last 5 years

        console.log(data?.data, "_data");
        // Create a map from the response data
        let dataMap = new Map<any, any>();
        // Ensure you're using the correct response variable
        (data?.data || []).forEach((item) => {
          dataMap.set(Number(item.esgYear), item.wasteRecycled); // Convert esgYear to number & store value
        });

        // Generate the final data array, filling missing years with 0
        wasteRecycledData = labels.map((y) => dataMap.get(y) ?? 0);
      } else {
        console.log("else");
        labels = [...months];
        wasteRecycledData = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
      }
    } else if (filters.period === "Q") {
      if (filters.quarter === "Q1") {
        if (labels.length > 0) {
          const lastmonth = MonthsQ1.indexOf(labels[labels.length - 1]);
          for (let i = 0; i < 3; i++) {
            if (!labels.includes(MonthsQ1[i])) {
              labels.splice(i, 0, MonthsQ1[i]);
              wasteRecycledData.splice(i, 0, 0);
              nonHazardousWasteData.splice(i, 0, 0);
            }
          }
        } else {
          labels = [...MonthsQ1];
          wasteRecycledData = [0, 0, 0];
        }
      } else if (filters.quarter === "Q2") {
        if (labels.length > 0) {
          const lastmonth = MonthsQ2.indexOf(labels[labels.length - 1]);
          for (let i = 0; i < 3; i++) {
            if (!labels.includes(MonthsQ2[i])) {
              labels.splice(i, 0, MonthsQ2[i]);
              wasteRecycledData.splice(i, 0, 0);
              nonHazardousWasteData.splice(i, 0, 0);
            }
          }
        } else {
          labels = [...MonthsQ2];
          wasteRecycledData = [0, 0, 0];
        }
      } else if (filters.quarter === "Q3") {
        if (labels.length > 0) {
          const lastmonth = MonthsQ3.indexOf(labels[labels.length - 1]);
          for (let i = 0; i < 3; i++) {
            if (!labels.includes(MonthsQ3[i])) {
              labels.splice(i, 0, MonthsQ3[i]);
              wasteRecycledData.splice(i, 0, 0);
              nonHazardousWasteData.splice(i, 0, 0);
            }
          }
        } else {
          labels = [...MonthsQ3];
          wasteRecycledData = [0, 0, 0];
        }
      } else if (filters.quarter === "Q4") {
        if (labels.length > 0) {
          const lastmonth = MonthsQ4.indexOf(labels[labels.length - 1]);
          console.log("lastmonth....", lastmonth);
          for (let i = 0; i < 3; i++) {
            if (!labels.includes(MonthsQ4[i])) {
              labels.splice(i, 0, MonthsQ4[i]);
              wasteRecycledData.splice(i, 0, 0);
              nonHazardousWasteData.splice(i, 0, 0);
            }
          }
        } else {
          labels = [...MonthsQ4];
          wasteRecycledData = [0, 0, 0];
        }
      }
    }
    return {
      data: [
        {
          name: intl.formatMessage({ id: "waste_recycled" }),
          data: wasteRecycledData.length > 0 ? wasteRecycledData : [0],
        },
        {
          name: intl.formatMessage({ id: "non_hazardous_waste" }),
          data: nonHazardousWasteData.length > 0 ? nonHazardousWasteData : [0],
        },
      ],
      labels,
    };
  }, [data, filters, showTypeChart]);
  if (isLoading) return <Loader />;
  if (isError) return <EmptyState isError />;
  // if (!data || data.data.length === 0) {
  //   return <EmptyState />;
  // }

  return (
    <>
      {showTypeChart === "bar" ? (
        <Chart
          key={showTypeChart}
          options={{
            chart: {
              type: "bar",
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
            fill: {
              opacity: 1,
            },
            xaxis: {
              categories: wasteData.labels.length > 0 ? wasteData.labels : [0],
            },

            yaxis: {
              labels: {
                formatter: (value: number) => {
                  return formatNumbers(value);
                },
              },
              title: {
                text: intl.formatMessage({
                  id: "Metric tons of CO2 equivalent",
                }),
                offsetX: 7,
              },
            },
            colors: ["#93C40C", "#CE763A"],
            // legend: { markers: { radius: 20 } },
            legend: {
              position: "bottom",
              horizontalAlign: "center",
              offsetX: 40,
              showForZeroSeries: false, // Important: hide zero series in legend
            },
            dataLabels: {
              enabled: true,
              style: {
                colors: ["#000"],
                fontSize: "10px",
                fontWeight: "",
              },
              offsetY: -20,
              formatter: (val: number) => (val !== 0 ? val : ""),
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
          series={wasteData.data}
          type="bar"
          height={350}
        />
      ) : (
        <Chart
          key={showTypeChart}
          options={{
            chart: {
              type: "line",
              toolbar: { show: false },
            },
            plotOptions: {
              bar: {
                horizontal: false,
                borderRadius: 0,
              },
            },
            fill: {
              opacity: 1,
            },
            xaxis: {
              categories: wasteData.labels.length > 0 ? wasteData.labels : [0],
            },

            yaxis: {
              labels: {
                formatter: (value: number) => {
                  return formatNumbers(value);
                },
              },
              title: {
                text: intl.formatMessage({
                  id: "Metric tons of CO2 equivalent",
                }),
                offsetX: 6,
              },
            },
            colors: ["#93C40C", "#CE763A"],
            // legend: { markers: { radius: 20 } },
            legend: {
              position: "bottom",
              horizontalAlign: "center",
              offsetX: 40,
              showForZeroSeries: false, // Important: hide zero series in legend
            },
            dataLabels: { enabled: false },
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
          series={wasteData.data}
          type="line"
          height={350}
        />
      )}
    </>
  );
};
