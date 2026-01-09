import Chart from "react-apexcharts";
import { useQuery } from "@tanstack/react-query";
import { fetchWater } from "../api";
import { Loader } from "../loader";
import { useMemo } from "react";
import { EmptyState } from "@/app/components/Error";
import { getLabelByFilter } from "@/app/utils/getFilterLabel";
import { useIntl } from "react-intl";
import { formatNumbers } from "@/app/utils/formatNumber";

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

export const WaterManagement = ({
  filters,
  showTypeChart,
}: {
  filters: BaseDashboardFilters;
  showTypeChart?: string;
}) => {
  const intl = useIntl();

  const { data, isLoading, isError } = useQuery({
    queryKey: [
      "environment-water",
      filters.fromDate,
      filters.period,
      filters.yearselection,
      showTypeChart,
    ],
    queryFn: () => fetchWater(filters),
    enabled: !!filters.period && !!filters.year,
    refetchOnWindowFocus: false,
  });

  const res = useMemo(() => {
    let waterWithdrawalData: number[] = [];
    let recycledWaterData: number[] = [];

    let labels: string[] = [];
    for (let d of data?.data?.sort((a, b) => a.fromDate - b.fromDate) || []) {
      if (d.waterWithdrawal) {
        waterWithdrawalData.push(d.waterWithdrawal);
      }
      if (d.recycledWater) {
        recycledWaterData.push(d.recycledWater);
      }

      labels.push(getLabelByFilter(d, filters));
    }

    // if (filters.period === "C") {
    //   labels = [];
    //   waterWithdrawalData = [];
    //   recycledWaterData = [];

    //   if (data && data?.data.length > 0) {
    //     data?.data
    //       ?.sort((a, b) => a.fromDate - b.fromDate)
    //       .forEach((d) => {
    //         if (d.waterWithdrawal >= 0 || d.recycledWater >= 0) {
    //           const date = new Date(d.fromDate);
    //           const month = months[date.getUTCMonth()];
    //           const year = date.getUTCFullYear();
    //           labels.push(`${month}/${year}`);
    //           waterWithdrawalData.push(d.waterWithdrawal || 0);
    //           recycledWaterData.push(d.recycledWater || 0);
    //         }
    //       });
    //   }
    // }
    if (filters.period === "C") {
      labels = [];
      waterWithdrawalData = [];
      recycledWaterData = [];

      if (data && data?.data.length > 0) {
        data?.data
          ?.sort((a, b) => a.fromDate - b.fromDate)
          .forEach((d) => {
            const date = new Date(d.fromDate);
            const month = months[date.getUTCMonth()];
            const year = date.getUTCFullYear();
            const label = `${month}/${year}`;
            labels.push(label);
            waterWithdrawalData.push(d.waterWithdrawal || 0);
            recycledWaterData.push(d.recycledWater || 0);
          });

        // Ensure all months in the range are included
        if (labels.length > 0) {
          const firstDate = new Date(data.data[0].fromDate);
          const lastDate = new Date(data.data[data.data.length - 1].fromDate);
          const startMonth = firstDate.getUTCMonth();
          const startYear = firstDate.getUTCFullYear();
          const endMonth = lastDate.getUTCMonth();
          const endYear = lastDate.getUTCFullYear();

          let currentDate = new Date(Date.UTC(startYear, startMonth, 1));
          const endDate = new Date(Date.UTC(endYear, endMonth, 1));

          while (currentDate <= endDate) {
            const month = months[currentDate.getUTCMonth()];
            const year = currentDate.getUTCFullYear();
            const label = `${month}/${year}`;
            const index = labels.indexOf(label);

            if (index === -1) {
              const insertIndex = labels.findIndex((l) => {
                const [lMonth, lYear] = l.split("/");
                const labelDate = new Date(
                  Date.UTC(Number(lYear), months.indexOf(lMonth), 1),
                );
                return labelDate > currentDate;
              });

              labels.splice(
                insertIndex === -1 ? labels.length : insertIndex,
                0,
                label,
              );
              waterWithdrawalData.splice(
                insertIndex === -1 ? labels.length : insertIndex,
                0,
                0,
              );
              recycledWaterData.splice(
                insertIndex === -1 ? labels.length : insertIndex,
                0,
                0,
              );
            }

            currentDate.setUTCMonth(currentDate.getUTCMonth() + 1);
          }
        }
      }
    } else if (filters.period === "Y") {
      const lastmonth = months.indexOf(labels[labels.length - 1]);
      if (labels.length > 0 && filters.yearselection === "M") {
        for (let i = 0; i < lastmonth; i++) {
          if (!labels.includes(months[i])) {
            labels.splice(i, 0, months[i]);
            waterWithdrawalData.splice(i, 0, 0);
            recycledWaterData.splice(i, 0, 0);
          }
        }
      } else if (filters.yearselection === "Q") {
        labels = [...Quaters];
        if (waterWithdrawalData.length > 0) {
          for (let i = 0; i < Quaters.length; i++) {
            if (!labels.includes(Quaters[i])) {
              labels.splice(i, 0, Quaters[i]);
              waterWithdrawalData.splice(i, 0, 0);
              recycledWaterData.splice(i, 0, 0);
            }
          }
        } else {
          labels = [...Quaters];
          waterWithdrawalData = [0, 0, 0, 0];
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
          dataMap.set(Number(item.esgYear), item.waterWithdrawal); // Convert esgYear to number & store value
        });

        // Generate the final data array, filling missing years with 0
        waterWithdrawalData = labels.map((y) => dataMap.get(y) ?? 0);
      } else {
        console.log("else");
        labels = [...months];
        waterWithdrawalData = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
      }
    } else if (filters.period === "Q") {
      if (filters.quarter === "Q1") {
        if (labels.length > 0) {
          const lastmonth = MonthsQ1.indexOf(labels[labels.length - 1]);
          for (let i = 0; i < 3; i++) {
            if (!labels.includes(MonthsQ1[i])) {
              labels.splice(i, 0, MonthsQ1[i]);
              waterWithdrawalData.splice(i, 0, 0);
              recycledWaterData.splice(i, 0, 0);
            }
          }
        } else {
          labels = [...MonthsQ1];
          waterWithdrawalData = [0, 0, 0];
        }
      } else if (filters.quarter === "Q2") {
        if (labels.length > 0) {
          const lastmonth = MonthsQ2.indexOf(labels[labels.length - 1]);
          for (let i = 0; i < 3; i++) {
            if (!labels.includes(MonthsQ2[i])) {
              labels.splice(i, 0, MonthsQ2[i]);
              waterWithdrawalData.splice(i, 0, 0);
              recycledWaterData.splice(i, 0, 0);
            }
          }
        } else {
          labels = [...MonthsQ2];
          waterWithdrawalData = [0, 0, 0];
        }
      } else if (filters.quarter === "Q3") {
        if (labels.length > 0) {
          const lastmonth = MonthsQ3.indexOf(labels[labels.length - 1]);
          for (let i = 0; i < 3; i++) {
            if (!labels.includes(MonthsQ3[i])) {
              labels.splice(i, 0, MonthsQ3[i]);
              waterWithdrawalData.splice(i, 0, 0);
              recycledWaterData.splice(i, 0, 0);
            }
          }
        } else {
          labels = [...MonthsQ3];
          waterWithdrawalData = [0, 0, 0];
        }
      } else if (filters.quarter === "Q4") {
        if (labels.length > 0) {
          const lastmonth = MonthsQ4.indexOf(labels[labels.length - 1]);
          console.log("lastmonth....", lastmonth);
          for (let i = 0; i < 3; i++) {
            if (!labels.includes(MonthsQ4[i])) {
              labels.splice(i, 0, MonthsQ4[i]);
              waterWithdrawalData.splice(i, 0, 0);
              recycledWaterData.splice(i, 0, 0);
            }
          }
        } else {
          labels = [...MonthsQ4];
          waterWithdrawalData = [0, 0, 0];
        }
      }
    }

    return {
      data: [
        {
          name: intl.formatMessage({ id: "Water Withdrawal" }),
          data: waterWithdrawalData.length > 0 ? waterWithdrawalData : [0],
        },
        {
          name: intl.formatMessage({ id: "Recycled Water" }),
          data: recycledWaterData.length > 0 ? recycledWaterData : [0],
        },
      ],
      labels,
    };
  }, [data?.data, filters, intl]);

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
            colors: ["#2CAFFE", "#544FC5"],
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
            // legend: {
            //   markers: { radius: 20 },
            // },
            legend: {
              position: "bottom",
              horizontalAlign: "center",
              offsetX: 40,
              showForZeroSeries: false, // Important: hide zero series in legend
            },
            yaxis: {
              title: {
                text: intl.formatMessage({
                  id: "Water (in millions of liters)",
                }),
                offsetX: 6,
              },
              labels: {
                formatter: (value: number) => {
                  return formatNumbers(value);
                },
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
            colors: ["#2CAFFE", "#544FC5"],
            dataLabels: { enabled: false },
            // legend: {
            //   markers: { radius: 20 },
            // },
            legend: {
              position: "bottom",
              horizontalAlign: "center",
              offsetX: 40,
              showForZeroSeries: false, // Important: hide zero series in legend
            },
            yaxis: {
              title: {
                text: intl.formatMessage({
                  id: "Water (in millions of liters)",
                }),
              },
              labels: {
                formatter: (value: number) => {
                  return formatNumbers(value);
                },
              },
            },
          }}
        />
      )}
    </>
  );
};
