import Chart from "react-apexcharts";
import { useLang } from "../../../../_metronic/i18n/Metronici18n";
import { useIsRTL } from "../../../hooks/useIsRTL";
import { useQuery } from "@tanstack/react-query";
import { fetchScope } from "../api";
import { useMemo } from "react";
import { Loader } from "@/app/components/Loader";
import { EmptyState } from "@/app/components/Error";
import { getLabelByFilter } from "@/app/utils/getFilterLabel";
import { formatNumbers } from "@/app/utils/formatNumber";
import { usePermissionsContext } from "@/app/context/permissions";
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

export const EmissionsChart = ({
  availableScreens,
  filters,
  showTypeChart,
}: {
  availableScreens?: any;
  showTypeChart?: string;
  filters: BaseDashboardFilters;
}) => {
  const { permissions } = usePermissionsContext();
  const { selectedLang } = useLang();
  const permission = Object.keys(permissions);
  const isRTL = useIsRTL();
  console.log(filters);

  const intl = useIntl();

  const {
    data: emisionData,
    isLoading,
    isError,
  } = useQuery({
    queryKey: [
      "environment-scope",
      filters.fromDate,
      filters.period,
      filters.yearselection,
      showTypeChart,
    ],
    queryFn: () => fetchScope(filters),
    enabled: !!filters.period && !!filters.year,
    refetchOnWindowFocus: false,
  });

  const series = useMemo(() => {
    let scope1: number[] = [];
    let scope2: number[] = [];
    let scope3: number[] = [];
    let labels: string[] = [];
    // if (!emisionData?.data || emisionData.code !== "success") {
    //   return { scope1, scope2, scope3, labels };
    // }
    emisionData?.data
      ?.sort((a, b) => a.fromDate - b.fromDate)
      .forEach((item) => {
        if (item.category === "Scope 1") {
          scope1.push(item.value);
        }
        if (item.category === "Scope 2") {
          scope2.push(item.value);
        }
        if (item.category === "Scope 3") {
          scope3.push(item.value);
        }

        labels.push(getLabelByFilter(item, filters));
      });

    console.log(scope1, scope2, scope3);

    if (filters.period === "C") {
      labels = [];
      if (emisionData && emisionData?.data.length > 0) {
        emisionData?.data
          ?.sort((a, b) => a.fromDate - b.fromDate)
          .forEach((d) => {
            if (d.value > 0) {
              const date = new Date(d.fromDate);
              const month = months[date.getUTCMonth()];
              const year = date.getUTCFullYear();
              labels.push(`${month}/${year}`);
            }
          });
      } else {
      }
    } else if (filters.period === "Y") {
      if (
        emisionData &&
        emisionData?.data?.length > 0 &&
        filters.yearselection === "M"
      ) {
        const lastmonth = months.indexOf(labels[labels.length - 1]);
        for (let i = 0; i < lastmonth; i++) {
          if (!labels.includes(months[i])) {
            labels.splice(i, 0, months[i]);
            scope1.splice(i, 0, 0);
            scope2.splice(i, 0, 0);
            scope3.splice(i, 0, 0);
          }
        }
      } else if (filters.yearselection === "Q") {
        labels = [...Quaters];
        if (emisionData && emisionData?.data?.length > 0) {
          for (let i = 0; i < 4; i++) {
            if (!labels.includes(Quaters[i])) {
              labels.splice(i, 0, Quaters[i]);
              scope1.splice(i, 0, 0);
              scope2.splice(i, 0, 0);
              scope3.splice(i, 0, 0);
            }
          }
        } else {
          labels = [...Quaters];
          scope1 = [0, 0, 0, 0];
          scope2 = [0, 0, 0, 0];
          scope3 = [0, 0, 0, 0];
        }
      } else if (filters.yearselection === "L3") {
        let year: any = Number(filters.year); // Convert to a number
        labels = [year - 4, year - 3, year - 2, year - 1, year]; // Last 5 years

        // Create separate maps for each scope
        let scope1Map = new Map<number, number>();
        let scope2Map = new Map<number, number>();
        let scope3Map = new Map<number, number>();

        // Populate the maps with data from emisionData
        (emisionData?.data || []).forEach((item) => {
          const yearNum = Number(item.esgYear);

          if (item.category === "Scope 1") {
            scope1Map.set(yearNum, item.value);
          } else if (item.category === "Scope 2") {
            scope2Map.set(yearNum, item.value);
          } else if (item.category === "Scope 3") {
            scope3Map.set(yearNum, item.value);
          }
        });

        // Generate the final data arrays, filling missing years with 0
        scope1 = labels.map((y) => scope1Map.get(Number(y)) ?? 0);
        scope2 = labels.map((y) => scope2Map.get(Number(y)) ?? 0);
        scope3 = labels.map((y) => scope3Map.get(Number(y)) ?? 0);

        console.log("Scopes for L3:", { scope1, scope2, scope3 });
      } else {
        labels = [...months];
        scope1 = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
        scope2 = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
        scope3 = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
      }
    } else if (filters.period === "Q") {
      if (filters.quarter === "Q1") {
        if (labels.length > 0) {
          const lastmonth = MonthsQ1.indexOf(labels[labels.length - 1]);
          for (let i = 0; i < 3; i++) {
            if (!labels.includes(MonthsQ1[i])) {
              labels.splice(i, 0, MonthsQ1[i]);
              scope1.splice(i, 0, 0);
              scope2.splice(i, 0, 0);
              scope3.splice(i, 0, 0);
            }
          }
        } else {
          labels = [...MonthsQ1];
          scope1 = [0, 0, 0];
          scope2 = [0, 0, 0];
          scope3 = [0, 0, 0];
        }
      } else if (filters.quarter === "Q2") {
        if (labels.length > 0) {
          const lastmonth = MonthsQ2.indexOf(labels[labels.length - 1]);
          for (let i = 0; i < 3; i++) {
            if (!labels.includes(MonthsQ2[i])) {
              labels.splice(i, 0, MonthsQ2[i]);
              scope1.splice(i, 0, 0);
              scope2.splice(i, 0, 0);
              scope3.splice(i, 0, 0);
            }
          }
        } else {
          labels = [...MonthsQ2];
          scope1 = [0, 0, 0];
          scope2 = [0, 0, 0];
          scope3 = [0, 0, 0];
        }
      } else if (filters.quarter === "Q3") {
        if (labels.length > 0) {
          const lastmonth = MonthsQ3.indexOf(labels[labels.length - 1]);
          for (let i = 0; i < 3; i++) {
            if (!labels.includes(MonthsQ3[i])) {
              labels.splice(i, 0, MonthsQ3[i]);
              scope1.splice(i, 0, 0);
              scope2.splice(i, 0, 0);
              scope3.splice(i, 0, 0);
            }
          }
        } else {
          labels = [...MonthsQ3];
          scope1 = [0, 0, 0];
          scope2 = [0, 0, 0];
          scope3 = [0, 0, 0];
        }
      } else if (filters.quarter === "Q4") {
        if (labels.length > 0) {
          const lastmonth = MonthsQ4.indexOf(labels[labels.length - 1]);
          for (let i = 0; i < 3; i++) {
            if (!labels.includes(MonthsQ4[i])) {
              labels.splice(i, 0, MonthsQ4[i]);
              scope1.splice(i, 0, 0);
              scope2.splice(i, 0, 0);
              scope3.splice(i, 0, 0);
            }
          }
        } else {
          labels = [...MonthsQ4];
          scope1 = [0, 0, 0];
          scope2 = [0, 0, 0];
          scope3 = [0, 0, 0];
        }
      }
    }
    console.log(availableScreens?.includes("GHGCALCSCOPE3"));
    return {
      scope1,
      scope2,
      ...(availableScreens?.includes("GHGCALCSCOPE3") && { scope3 }),
      labels,
    };
  }, [emisionData?.data, filters]);
  if (isLoading) return <Loader />;
  if (isError) return <EmptyState isError />;
  console.log(series, "series");

  return (
    <>
      {showTypeChart === "bar" ? (
        <Chart
          key={showTypeChart}
          type="bar"
          height={350}
          options={{
            chart: {
              type: "bar",
              stacked: true,
              defaultLocale: selectedLang,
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
              type: "category",
              // TO-DO Need to update labels here.
              categories:
                series.labels.length > 0
                  ? series.labels.filter(
                      (month, index) => series.labels.indexOf(month) === index,
                    )
                  : ["."],
            },
            colors: ["#FF8A80", "#64B5F6", "#FFB74D"],
            yaxis: {
              labels: {
                formatter: (value: number) => {
                  return formatNumbers(value);
                },
              },
              title: {
                text: intl?.formatMessage({
                  id: "Metric tons of CO2 equivalent",
                }),
                offsetX: 7,
              },
              opposite: isRTL,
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
              enabled: false,
              style: {
                colors: ["#000"],
                fontSize: "12px",
                fontWeight: "",
              },
              offsetY: -20,
              formatter: (val: number) => (val !== 0 ? val : ""),
            },
            tooltip: {
              y: {
                formatter: (value: number) =>
                  `${value?.toLocaleString(undefined, {
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 2,
                  })} tCO2e`,
              },
            },
          }}
          series={[
            {
              name: intl?.formatMessage({ id: "SCOPE 1" }),
              data: series?.scope1,
            },
            {
              name: intl?.formatMessage({ id: "SCOPE 2" }),
              data: series?.scope2,
            },
            ...(permission?.includes("GHGCALCSCOPE3")
              ? [
                  {
                    name: intl?.formatMessage({ id: "SCOPE 3" }),
                    data: series?.scope3,
                  },
                ]
              : []),
          ]}
        />
      ) : (
        // <Chart
        //   key={showTypeChart}
        //   type="line" // Set line chart
        //   height={350}
        //   options={{
        //     chart: {
        //       type: "line", // Ensure type is correct
        //       stacked: false,
        //     },
        //     stroke: {
        //       curve: "smooth", // Smooth line
        //       width: 2,
        //       show: true,
        //     },
        //     markers: {
        //       size: 5, // Show data points
        //     },
        //     xaxis: {
        //       categories: series.labels.length > 0
        //         ? series.labels.filter(
        //           (month, index) => series.labels.indexOf(month) === index,
        //         )
        //         : ["."],
        //     },
        //     colors: ["#FE9999", "#042E96", "#FEB803"],
        //     yaxis: {
        //       labels: {
        //         formatter: formatNumbers,
        //       },
        //       title: { text: "Metric tons of CO2 equivalent" },
        //     },
        //     legend: {
        //       markers: { radius: 20 },
        //     },
        //     dataLabels: { enabled: false },
        //   }}
        //   series={[
        //     { name: "Scope 1", data: series?.scope1 },
        //     { name: "Scope 2", data: series?.scope2 },
        //     { name: "Scope 3", data: series?.scope3 },
        //   ]}
        // </>
        <Chart
          type="line" // Set line chart
          height={350}
          options={{
            chart: {
              type: "line", // Ensure type is correct
              stacked: false,
              toolbar: { show: false },
            },
            stroke: {
              curve: "smooth", // Smooth line
              width: 2,
              show: true,
            },
            markers: {
              size: 5, // Show data points
            },
            xaxis: {
              categories:
                series.labels.length > 0
                  ? series.labels.filter(
                      (month, index) => series.labels.indexOf(month) === index,
                    )
                  : ["."],
            },
            colors: ["#FF8A80", "#64B5F6", "#FFB74D"],
            yaxis: {
              labels: {
                formatter: formatNumbers,
              },
              title: {
                text: intl.formatMessage({
                  id: "Metric tons of CO2 equivalent",
                }),
                offsetX: 7,
              },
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
          series={[
            {
              name: intl.formatMessage({ id: "SCOPE 1" }),
              data: series?.scope1,
            },
            {
              name: intl.formatMessage({ id: "SCOPE 2" }),
              data: series?.scope2,
            },
            ...(permission.includes("GHGCALCSCOPE3")
              ? [
                  {
                    name: intl.formatMessage({ id: "SCOPE 3" }),
                    data: series?.scope3,
                  },
                ]
              : []),
          ]}
        />
      )}
    </>
  );
};
