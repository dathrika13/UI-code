import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import Chart from "react-apexcharts";
import { fetchSpend } from "../api";
import { Loader } from "@/app/components/Loader";
import { EmptyState } from "@/app/components/Error";
import { getLabelByFilter } from "@/app/utils/getFilterLabel";
import { indexOf } from "lodash";
import { formatNumbers } from "@/app/utils/formatNumber";
import { useIntl } from "react-intl";

// Sort the data based on fromDate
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

export const SpendAnalytics = ({
  filters,
  showTypeChart,
}: {
  showTypeChart?: string;
  filters: BaseDashboardFilters;
}) => {
  const intl = useIntl();
  const { data, isLoading, isError } = useQuery({
    queryKey: [
      "environment-spend",
      filters.fromDate,
      filters.period,
      filters.yearselection,
      showTypeChart,
    ],
    queryFn: () => fetchSpend(filters),
    enabled: !!filters.period && !!filters.year,
    refetchOnWindowFocus: false,
  });

  const series = useMemo(() => {
    let energy: number[] = [];
    const water: number[] = [];
    const waste: number[] = [];
    const others: number[] = [];
    let labels: string[] = [];
    // if (!data || data.data.length === 0)
    //   return { energy, water, waste, others, labels };
    if (typeof data === "string")
      return { energy, water, waste, others, labels };

    data?.data
      ?.sort((a, b) => a.fromDate - b.fromDate)
      .forEach((_data) => {
        energy.push(_data.envEnergy);
        water.push(_data.envWater);
        waste.push(_data.envWaste);
        others.push(_data.envOthers);
        labels.push(getLabelByFilter(_data, filters));
      });
    if (filters.period === "Y") {
      const lastmonth = months.indexOf(labels[labels.length - 1]);
      if (labels.length > 0) {
        for (let i = 0; i < lastmonth; i++) {
          if (!labels.includes(months[i])) {
            labels.splice(i, 0, months[i]);
            energy.splice(i, 0, 0);
            water.splice(i, 0, 0);
            waste.splice(i, 0, 0);
            others.splice(i, 0, 0);
          }
        }
      } else {
        labels = [...months];
        energy = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
      }
    } else if (filters.period === "Q") {
      if (filters.quarter === "Q1") {
        if (labels.length > 0) {
          const lastmonth = MonthsQ1.indexOf(labels[labels.length - 1]);
          for (let i = 0; i < 3; i++) {
            if (!labels.includes(MonthsQ1[i])) {
              labels.splice(i, 0, MonthsQ1[i]);
              energy.splice(i, 0, 0);
              water.splice(i, 0, 0);
              waste.splice(i, 0, 0);
              others.splice(i, 0, 0);
            }
          }
        } else {
          labels = [...MonthsQ1];
          energy = [0, 0, 0];
        }
      } else if (filters.quarter === "Q2") {
        if (labels.length > 0) {
          const lastmonth = MonthsQ2.indexOf(labels[labels.length - 1]);
          for (let i = 0; i < 3; i++) {
            if (!labels.includes(MonthsQ2[i])) {
              labels.splice(i, 0, MonthsQ2[i]);
              energy.splice(i, 0, 0);
              water.splice(i, 0, 0);
              waste.splice(i, 0, 0);
              others.splice(i, 0, 0);
            }
          }
        } else {
          labels = [...MonthsQ2];
          energy = [0, 0, 0];
        }
      } else if (filters.quarter === "Q3") {
        if (labels.length > 0) {
          const lastmonth = MonthsQ3.indexOf(labels[labels.length - 1]);
          for (let i = 0; i < 3; i++) {
            if (!labels.includes(MonthsQ3[i])) {
              labels.splice(i, 0, MonthsQ3[i]);
              energy.splice(i, 0, 0);
              water.splice(i, 0, 0);
              waste.splice(i, 0, 0);
              others.splice(i, 0, 0);
            }
          }
        } else {
          labels = [...MonthsQ3];
          energy = [0, 0, 0];
        }
      } else if (filters.quarter === "Q4") {
        if (labels.length > 0) {
          const lastmonth = MonthsQ4.indexOf(labels[labels.length - 1]);
          for (let i = 0; i < 3; i++) {
            if (!labels.includes(MonthsQ4[i])) {
              labels.splice(i, 0, MonthsQ4[i]);
              energy.splice(i, 0, 0);
              water.splice(i, 0, 0);
              waste.splice(i, 0, 0);
              others.splice(i, 0, 0);
            }
          }
        } else {
          labels = [...MonthsQ4];
          energy = [0, 0, 0];
        }
      }
    }

    return { energy, water, waste, others, labels };
  }, [data, filters, showTypeChart]);
  // if (isLoading) {
  //   return <Loader />;
  // }

  // if (isError) {
  //   return <EmptyState isError />;
  // }
  // if (!data) {
  //   <EmptyState />;
  // }

  if (isLoading) return <Loader />;
  if (isError) return <EmptyState isError />;
  // if (!data || data.data.length === 0) {
  //   return <EmptyState />;
  // }
  return (
    <>
      {showTypeChart === "bar" ? (
        <Chart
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
                borderRadius: 4,
                dataLabels: {
                  position: "top",
                },
              },
            },
            fill: {
              opacity: 1,
            },
            xaxis: {
              type: "category",
              categories: series.labels.length > 0 ? series.labels : [],
            },
            colors: ["#544FC5", "#00E272", "#FE6A35", "#6B8ABC"],
            yaxis: {
              title: {
                text: intl.formatMessage({ id: "Total Spending Amount ($)" }),
                offsetX: 6,
              },
              labels: {
                formatter: (value: number) => {
                  return formatNumbers(value);
                },
              },
            },
            stroke: {
              // curve: "straight",
              show: false,
            },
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
          }}
          series={[
            {
              name: intl.formatMessage({ id: "Energy" }),
              data: series.energy,
            },
            {
              name: intl.formatMessage({ id: "Water" }),
              data: series.water.length > 0 ? series.water : [],
            },
            {
              name: intl.formatMessage({ id: "Waste" }),
              data: series.waste.length > 0 ? series.waste : [],
            },
            {
              name: intl.formatMessage({ id: "Others" }),
              data: series.others.length > 0 ? series.others : [],
            },
          ]}
          type="bar"
        />
      ) : (
        <Chart
          height={350}
          options={{
            chart: {
              type: "line",
              toolbar: { show: false },
            },
            stroke: {
              curve: "smooth",
              show: true,
              width: 2,
            },
            markers: {
              size: 5, // Show data points
            },
            fill: {
              opacity: 1,
            },
            xaxis: {
              type: "category",
              categories: series.labels.length > 0 ? series.labels : [],
            },
            colors: ["#544FC5", "#00E272", "#FE6A35", "#6B8ABC"],
            yaxis: {
              title: {
                text: intl.formatMessage({ id: "Total Spending Amount ($)" }),
              },
              labels: {
                formatter: (value: number) => {
                  return formatNumbers(value);
                },
              },
            },
            legend: {
              position: "bottom",
              horizontalAlign: "center",
              offsetX: 40,
              showForZeroSeries: false, // Important: hide zero series in legend
            },
            dataLabels: { enabled: false },
          }}
          series={[
            {
              name: intl.formatMessage({ id: "Energy" }),
              data: series.energy,
            },
            {
              name: intl.formatMessage({ id: "Water" }),
              data: series.water.length > 0 ? series.water : [],
            },
            {
              name: intl.formatMessage({ id: "Waste" }),
              data: series.waste.length > 0 ? series.waste : [],
            },
            {
              name: intl.formatMessage({ id: "Others" }),
              data: series.others.length > 0 ? series.others : [],
            },
          ]}
          type="line"
        />
      )}
    </>
  );
};
