import Chart from "react-apexcharts";
import { useQuery } from "@tanstack/react-query";
import { getEmployeeContractorFatalities } from "../api";
import { useMemo } from "react";
import { Loader } from "@/app/components/Loader";
import { EmptyState } from "@/app/components/Error";
import { getLabelByFilter } from "@/app/utils/getFilterLabel";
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

const CURRENT_YEAR = new Date().getFullYear();

export const EmployeeFatalities = ({
  filters,
}: {
  filters: BaseDashboardFilters;
}) => {
  const intl = useIntl();
  const { data, isLoading, isError } = useQuery({
    queryKey: ["employee-fatalities", filters],
    queryFn: () => getEmployeeContractorFatalities(filters),
    enabled: !!filters.year && !!filters.period,
    refetchOnWindowFocus: false,
  });

  const series = useMemo(() => {
    let employee: number[] = Array(5).fill(null);
    let contractor: number[] = Array(5).fill(null);
    let labels: string[] = [];
    // if (!data) {
    //   return { employee, contractor, labels };
    // }

    employee = [];
    contractor = [];

    data?.data
      ?.sort((a, b) => a.fromDate - b.fromDate)
      .forEach((item) => {
        labels.push(getLabelByFilter(item, filters));
        employee.push(item.employeeFatal);
        contractor.push(item.contractFatal);
      });

    if (filters.period === "Y") {
      const lastmonth = months.indexOf(labels[labels.length - 1]);
      if (labels.length > 0) {
        for (let i = 0; i < lastmonth; i++) {
          if (!labels.includes(months[i])) {
            labels.splice(i, 0, months[i]);
            employee.splice(i, 0, 0);
            contractor.splice(i, 0, 0);
          }
        }
      } else {
        console.log("else");
        labels = [...months];
        employee = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
      }
    } else if (filters.period === "Q") {
      if (filters.quarter === "Q1") {
        if (labels.length > 0) {
          const lastmonth = MonthsQ1.indexOf(labels[labels.length - 1]);
          for (let i = 0; i < 3; i++) {
            if (!labels.includes(MonthsQ1[i])) {
              labels.splice(i, 0, MonthsQ1[i]);
              employee.splice(i, 0, 0);
              contractor.splice(i, 0, 0);
            }
          }
        } else {
          labels = [...MonthsQ1];
          employee = [0, 0, 0];
        }
      } else if (filters.quarter === "Q2") {
        if (labels.length > 0) {
          const lastmonth = MonthsQ2.indexOf(labels[labels.length - 1]);
          for (let i = 0; i < 3; i++) {
            if (!labels.includes(MonthsQ2[i])) {
              labels.splice(i, 0, MonthsQ2[i]);
              employee.splice(i, 0, 0);
              contractor.splice(i, 0, 0);
            }
          }
        } else {
          labels = [...MonthsQ2];
          employee = [0, 0, 0];
        }
      } else if (filters.quarter === "Q3") {
        if (labels.length > 0) {
          const lastmonth = MonthsQ3.indexOf(labels[labels.length - 1]);
          for (let i = 0; i < 3; i++) {
            if (!labels.includes(MonthsQ3[i])) {
              labels.splice(i, 0, MonthsQ3[i]);
              employee.splice(i, 0, 0);
              contractor.splice(i, 0, 0);
            }
          }
        } else {
          labels = [...MonthsQ3];
          employee = [0, 0, 0];
        }
      } else if (filters.quarter === "Q4") {
        if (labels.length > 0) {
          const lastmonth = MonthsQ4.indexOf(labels[labels.length - 1]);
          console.log("lastmonth....", lastmonth);
          for (let i = 0; i < 3; i++) {
            if (!labels.includes(MonthsQ4[i])) {
              labels.splice(i, 0, MonthsQ4[i]);
              employee.splice(i, 0, 0);
              contractor.splice(i, 0, 0);
            }
          }
        } else {
          labels = [...MonthsQ4];
          employee = [0, 0, 0];
        }
      }
    }

    return { employee, contractor, labels };
  }, [data, filters]);

  console.log(series);

  if (isLoading) {
    return <Loader icon={false} />;
  }

  if (isError) {
    return <EmptyState isError />;
  }
  // if (!data || data.data.length === 0) return <EmptyState />;

  return (
    <Chart
      options={{
        chart: {
          type: "bar",
          stacked: true,
          toolbar: { show: false },
        },
        plotOptions: {
          bar: {
            horizontal: true,
            borderRadius: 6,
            barHeight: "50px",
            dataLabels: {
              position: "top",
            },
          },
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
        fill: {
          opacity: 1,
        },
        xaxis: {
          type: "category",
          categories: series.labels.length > 0 ? series.labels : [0],
        },
        yaxis: {
          title: {
            text: intl.formatMessage({ id: "Time Period" }),
            offsetX: 6,
          },
        },
        stroke: {
          // curve: "straight",
          show: false,
        },
        colors: ["#7CB5EC", "#434348"],
      }}
      series={[
        {
          name: intl.formatMessage({ id: "Employee Fatalities" }),
          data: series.employee.length > 0 ? series.employee : [0],
        },
        {
          name: intl.formatMessage({ id: "Contractor Fatalities" }),
          data: series.contractor,
        },
      ]}
      type="bar"
      height={350}
    />
  );
};
