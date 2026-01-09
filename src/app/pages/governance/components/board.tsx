import Chart from "react-apexcharts";
import { useLang } from "../../../../_metronic/i18n/Metronici18n";
import { useIsRTL } from "../../../hooks/useIsRTL";
import { useQuery } from "@tanstack/react-query";
// import { fetchScope } from "../api";
import { useMemo } from "react";
import { Loader } from "@/app/components/Loader";
import { EmptyState } from "@/app/components/Error";
import { getLabelByFilter } from "@/app/utils/getFilterLabel";
import { featchBoardData } from "../api";
import { useIntl } from "react-intl";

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

export const BoardChart = ({ filters }: { filters: BaseDashboardFilters }) => {
  const { selectedLang } = useLang();
  const isRTL = useIsRTL();
  const intl = useIntl();
  const {
    data: BoardData,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["governance-board-data", filters],
    queryFn: () => featchBoardData(filters),
    enabled: !!filters.period && !!filters.year,
    refetchOnWindowFocus: false,
  });

  const series = useMemo(() => {
    let data: number[] = [];

    let labels: string[] = [];
    // if (!emisionData?.data || emisionData.code !== "success") {
    //   return { scope1, scope2, scope3, labels };
    // }
    BoardData?.sort((a, b) => a.fromDate - b.fromDate).forEach((item) => {
      data.push(item.value);
      labels.push(getLabelByFilter(item, filters?.period));
    });

    //     // if (filters.period === "Y") {
    //     //   const lastmonth = months.indexOf(labels[labels.length - 1]);
    //     //   if (labels.length > 0) {
    //     //     // for (let i = 0; i < lastmonth; i++) {
    //     //     //   if (!labels.includes(months[i])) {
    //     //     //     labels.splice(i, 0, months[i]);
    //     //     //     scope1.splice(i, 0, 0);
    //     //     //     scope2.splice(i, 0, 0);
    //     //     //     scope3.splice(i, 0, 0);
    //     //     //   }
    //     //     // }
    //     //   } else {
    //     //     console.log("else");
    //     //     labels = [...months];
    //     //     scope1 = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    //     //   }
    //     // } else if (filters.period === "Q") {
    //     //   if (filters.quarter === "Q1") {
    //     //     if (labels.length > 0) {
    //     //       const lastmonth = MonthsQ1.indexOf(labels[labels.length - 1]);
    //     //       for (let i = 0; i < 3; i++) {
    //     //         if (!labels.includes(MonthsQ1[i])) {
    //     //           labels.splice(i, 0, MonthsQ1[i]);
    //     //           scope1.splice(i, 0, 0);
    //     //           scope2.splice(i, 0, 0);
    //     //           scope3.splice(i, 0, 0);
    //     //         }
    //     //       }
    //     //     } else {
    //     //       labels = [...MonthsQ1];
    //     //       scope1 = [0, 0, 0];
    //     //     }
    //     //   } else if (filters.quarter === "Q2") {
    //     //     if (labels.length > 0) {
    //     //       const lastmonth = MonthsQ2.indexOf(labels[labels.length - 1]);
    //     //       for (let i = 0; i < 3; i++) {
    //     //         if (!labels.includes(MonthsQ2[i])) {
    //     //           labels.splice(i, 0, MonthsQ2[i]);
    //     //           scope1.splice(i, 0, 0);
    //     //           scope2.splice(i, 0, 0);
    //     //           scope3.splice(i, 0, 0);
    //     //         }
    //     //       }
    //     //     } else {
    //     //       labels = [...MonthsQ2];
    //     //       scope1 = [0, 0, 0];
    //     //     }
    //     //   } else if (filters.quarter === "Q3") {
    //     //     if (labels.length > 0) {
    //     //       const lastmonth = MonthsQ3.indexOf(labels[labels.length - 1]);
    //     //       for (let i = 0; i < 3; i++) {
    //     //         if (!labels.includes(MonthsQ3[i])) {
    //     //           labels.splice(i, 0, MonthsQ3[i]);
    //     //           scope1.splice(i, 0, 0);
    //     //           scope2.splice(i, 0, 0);
    //     //           scope3.splice(i, 0, 0);
    //     //         }
    //     //       }
    //     //     } else {
    //     //       labels = [...MonthsQ3];
    //     //       scope1 = [0, 0, 0];
    //     //     }
    //     //   } else if (filters.quarter === "Q4") {
    //     //     if (labels.length > 0) {
    //     //       const lastmonth = MonthsQ4.indexOf(labels[labels.length - 1]);
    //     //       console.log("lastmonth....", lastmonth);
    //     //       for (let i = 0; i < 3; i++) {
    //     //         if (!labels.includes(MonthsQ4[i])) {
    //     //           labels.splice(i, 0, MonthsQ4[i]);
    //     //           scope1.splice(i, 0, 0);
    //     //           scope2.splice(i, 0, 0);
    //     //           scope3.splice(i, 0, 0);
    //     //         }
    //     //       }
    //     //     } else {
    //     //       labels = [...MonthsQ4];
    //     //       scope1 = [0, 0, 0];
    //     //     }
    //     //   }
    //     // }

    //     if (filters.period === "Y") {
    //       const lastmonth = months.indexOf(labels[labels.length - 1]);
    //       if (labels.length > 0) {
    //         // for (let i = 0; i < lastmonth; i++) {
    //         //   if (!labels.includes(months[i])) {
    //         //     labels.splice(i, 0, months[i]);
    //         //     scope1.splice(i, 0, 0);
    //         //     scope2.splice(i, 0, 0);
    //         //     scope3.splice(i, 0, 0);
    //         //   }
    //         // }
    //       } else {
    //         console.log("else");
    //         labels = [...months];
    //         scope1 = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    //       }
    //     } else if (filters.period === "Q") {
    //       if (filters.quarter === "Q1") {
    //         if (labels.length > 0) {
    //           const lastmonth = MonthsQ1.indexOf(labels[labels.length - 1]);
    //           for (let i = 0; i < 3; i++) {
    //             if (!labels.includes(MonthsQ1[i])) {
    //               labels.splice(i, 0, MonthsQ1[i]);
    //               scope1.splice(i, 0, 0);
    //               scope2.splice(i, 0, 0);
    //               scope3.splice(i, 0, 0);
    //             }
    //           }
    //         } else {
    //           labels = [...MonthsQ1];
    //           scope1 = [0, 0, 0];
    //         }
    //       } else if (filters.quarter === "Q2") {
    //         if (labels.length > 0) {
    //           const lastmonth = MonthsQ2.indexOf(labels[labels.length - 1]);
    //           for (let i = 0; i < 3; i++) {
    //             if (!labels.includes(MonthsQ2[i])) {
    //               labels.splice(i, 0, MonthsQ2[i]);
    //               scope1.splice(i, 0, 0);
    //               scope2.splice(i, 0, 0);
    //               scope3.splice(i, 0, 0);
    //             }
    //           }
    //         } else {
    //           labels = [...MonthsQ2];
    //           scope1 = [0, 0, 0];
    //         }
    //       } else if (filters.quarter === "Q3") {
    //         if (labels.length > 0) {
    //           const lastmonth = MonthsQ3.indexOf(labels[labels.length - 1]);
    //           for (let i = 0; i < 3; i++) {
    //             if (!labels.includes(MonthsQ3[i])) {
    //               labels.splice(i, 0, MonthsQ3[i]);
    //               scope1.splice(i, 0, 0);
    //               scope2.splice(i, 0, 0);
    //               scope3.splice(i, 0, 0);
    //             }
    //           }
    //         } else {
    //           labels = [...MonthsQ3];
    //           scope1 = [0, 0, 0];
    //         }
    //       } else if (filters.quarter === "Q4") {
    //         if (labels.length > 0) {
    //           const lastmonth = MonthsQ4.indexOf(labels[labels.length - 1]);
    //           console.log("lastmonth....", lastmonth);
    //           for (let i = 0; i < 3; i++) {
    //             if (!labels.includes(MonthsQ4[i])) {
    //               labels.splice(i, 0, MonthsQ4[i]);
    //               scope1.splice(i, 0, 0);
    //               scope2.splice(i, 0, 0);
    //               scope3.splice(i, 0, 0);
    //             }
    //           }
    //         } else {
    //           labels = [...MonthsQ4];
    //           scope1 = [0, 0, 0];
    //         }
    //       }
    //     }

    return { data, labels };
  }, [BoardData]);
  console.log(series);

  if (isLoading) return <Loader />;
  if (isError) return <EmptyState isError />;

  // if (!data || data.data.length === 0) return <EmptyState />;
  return (
    <Chart
      type="bar"
      options={{
        chart: { type: "bar", toolbar: { show: false } },
        yaxis: {
          title: {
            text: intl.formatMessage({ id: "Number of Board Members" }),
            offsetX: 6,
          },

          tickAmount: 4,
          min: 0,
          max: 20,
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
        colors: ["#8FD992"],
        plotOptions: {
          bar: {
            rangeBarGroupRows: true,
            dataLabels: {
              position: "top",
            },
          },
        },
        xaxis: {
          categories: series.labels,
          title: { text: intl.formatMessage({ id: "Timeline" }) },
        },
      }}
      height={350}
      series={[
        {
          data: series.data,
        },
      ]}
    />
  );
};
