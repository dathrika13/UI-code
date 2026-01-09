import Chart from "react-apexcharts";
import { useQuery } from "@tanstack/react-query";
import { fetchElectricityWaterPurchased, fetchGeneric } from "../api";
import { useMemo } from "react";
import { EmptyState } from "@/app/components/Error";
import { getLabelByFilter } from "@/app/utils/getFilterLabel";
import { useIntl } from "react-intl";
import { formatNumbers } from "@/app/utils/formatNumber";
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

export const ElectricityPurchasedEmission = ({
  filters,
  showTypeChart,
}: {
  filters: BaseDashboardFilters;
  showTypeChart?: string;
}) => {
  const intl = useIntl();

  const params = {
    ...filters,
    category: "Electricity",
    subCategory: "Purchased Electricity",
    scopeList: ["Scope1", "Scope2"],
  };

  const { data, isLoading, isError } = useQuery({
    queryKey: [
      "Electricity" + filters?.year,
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

  const res = useMemo(() => {
    let waterConsumptionData: number[] = [];

    let labels: string[] = [];

    if (filters.period === "C") {
      if (data?.data && data?.data.length > 0) {
        data?.data
          ?.sort((a, b) => a.fromDate - b.fromDate)
          .forEach((d) => {
            if (d.value > 0) {
              waterConsumptionData.push(d.value);
              const date = new Date(d.fromDate);
              const month = months[date.getUTCMonth()];
              const year = date.getUTCFullYear();
              labels.push(`${month}/${year}`);
            }
          });
      } else {
      }
    } else if (filters.period === "Y" && filters.yearselection === "Q") {
      data?.data
        ?.sort((a, b) => a.fromDate - b.fromDate)
        .forEach((d: any) => {
          waterConsumptionData.push(d.value);
        });
      labels = Quaters;
    } else {
      data?.data
        ?.sort((a, b) => a.fromDate - b.fromDate)
        .forEach((d: any) => {
          waterConsumptionData.push(d.value);
          labels.push(getLabelByFilter(d, filters));
        });
    }

    // for (let d of data?.data?.sort((a, b) => a.fromDate - b.fromDate) || []) {
    //   if (d.value) {
    //     waterConsumptionData.push(d.value);
    //   }

    // }

    if (filters.period === "Y") {
      const lastmonth = months.indexOf(labels[labels.length - 1]);
      if (labels.length > 0 && filters.yearselection === "M") {
        for (let i = 0; i < months.length; i++) {
          if (!labels.includes(months[i])) {
            labels.splice(i, 0, months[i]);
            waterConsumptionData.splice(i, 0, 0);
          }
        }
      } else if (labels.length > 0 && filters.yearselection === "Q") {
        if (labels.length > 0 && filters.yearselection === "Q") {
          const Quarters = ["Q1", "Q2", "Q3", "Q4"];

          // Create a map for quarter data
          let quarterMap: any = new Map(Quarters.map((q) => [q, 0]));

          // Populate actual data into the map
          data?.data?.forEach((d: any) => {
            const quarterLabel = getQuarterFromDate(d.fromDate); // Extract quarter correctly
            if (Quarters.includes(quarterLabel)) {
              quarterMap.set(quarterLabel, d.value);
            }
          });

          // Convert map to arrays while maintaining order
          labels = [];
          waterConsumptionData = [];

          Quarters.forEach((q) => {
            labels.push(q);
            waterConsumptionData.push(quarterMap.get(q)); // No default `0` since we pre-filled
          });
        }

        // Function to derive the quarter from the timestamp
        else {
          waterConsumptionData = [0, 0, 0, 0];
        }
      }
      //  else if (filters.yearselection === "L3") {
      //   if (labels.length > 0) {
      //     // for (let i = 0; i < labels.length; i++) {
      //     //     _data.splice(i, 1, 0);
      //     // }
      //   } else {
      //     let year: any = filters.year;
      //     labels = [year - 2, year - 1, year];
      //     waterWithdrawalData = [0, 0, 0];
      //   }
      // }
      else if (filters.yearselection === "L3") {
        let year: any = Number(filters.year); // Convert to a number
        labels = [year - 4, year - 3, year - 2, year - 1, year]; // Last 5 years

        console.log(data?.data, "_data");
        // Create a map from the response data
        let dataMap = new Map<any, any>();
        // Ensure you're using the correct response variable
        (data?.data || []).forEach((item) => {
          dataMap.set(Number(item.esgYear), item.value); // Convert esgYear to number & store value
        });

        // Generate the final data array, filling missing years with 0
        waterConsumptionData = labels.map((y) => dataMap.get(y) ?? 0);
      } else {
        console.log("else");
        labels = [...months];
        waterConsumptionData = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
      }
    } else if (filters.period === "Q") {
      if (filters.quarter === "Q1") {
        if (labels.length > 0) {
          const lastmonth = MonthsQ1.indexOf(labels[labels.length - 1]);
          for (let i = 0; i < 3; i++) {
            if (!labels.includes(MonthsQ1[i])) {
              labels.splice(i, 0, MonthsQ1[i]);
              waterConsumptionData.splice(i, 0, 0);
            }
          }
        } else {
          labels = [...MonthsQ1];
          waterConsumptionData = [0, 0, 0];
        }
      } else if (filters.quarter === "Q2") {
        if (labels.length > 0) {
          const lastmonth = MonthsQ2.indexOf(labels[labels.length - 1]);
          for (let i = 0; i < 3; i++) {
            if (!labels.includes(MonthsQ2[i])) {
              labels.splice(i, 0, MonthsQ2[i]);
              waterConsumptionData.splice(i, 0, 0);
            }
          }
        } else {
          labels = [...MonthsQ2];
          waterConsumptionData = [0, 0, 0];
        }
      } else if (filters.quarter === "Q3") {
        if (labels.length > 0) {
          const lastmonth = MonthsQ3.indexOf(labels[labels.length - 1]);
          for (let i = 0; i < 3; i++) {
            if (!labels.includes(MonthsQ3[i])) {
              labels.splice(i, 0, MonthsQ3[i]);
              waterConsumptionData.splice(i, 0, 0);
            }
          }
        } else {
          labels = [...MonthsQ3];
          waterConsumptionData = [0, 0, 0];
        }
      } else if (filters.quarter === "Q4") {
        if (labels.length > 0) {
          const lastmonth = MonthsQ4.indexOf(labels[labels.length - 1]);
          console.log("lastmonth....", lastmonth);
          for (let i = 0; i < 3; i++) {
            if (!labels.includes(MonthsQ4[i])) {
              labels.splice(i, 0, MonthsQ4[i]);
              waterConsumptionData.splice(i, 0, 0);
            }
          }
        } else {
          labels = [...MonthsQ4];
          waterConsumptionData = [0, 0, 0];
        }
      }
    }

    return {
      data: [
        {
          name: intl.formatMessage({ id: "Emissions" }),
          data: waterConsumptionData.length > 0 ? waterConsumptionData : [0],
        },
      ],
      labels,
    };
  }, [data, filters, showTypeChart, intl]);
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
            colors: ["#3E97FF", "#FE6A35", "#FEB803", "#4CAF50"],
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
                offsetX: 8,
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
            colors: ["#3E97FF", "#FE6A35", "#FEB803", "#4CAF50"],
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
