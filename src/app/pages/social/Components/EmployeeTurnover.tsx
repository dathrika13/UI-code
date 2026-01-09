import Chart from "react-apexcharts";
import { useQuery } from "@tanstack/react-query";
import { getEmployeeTurnoverDiversity } from "../api";
import { useMemo } from "react";
import { Loader } from "@/app/components/Loader";
import { EmptyState } from "@/app/components/Error";
import { useIntl } from "react-intl";

export const EmployeeTurnover = ({
  filters,
}: {
  filters: BaseDashboardFilters;
}) => {
  const intl = useIntl();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["employee-turn-over", filters],
    queryFn: () => getEmployeeTurnoverDiversity(filters),
    enabled: !!filters.year && !!filters.period,
    refetchOnWindowFocus: false,
  });

  const series = useMemo(() => {
    const hispanic: number[] = [];
    const asian: number[] = [];
    const white: number[] = [];
    const africanAmerican: number[] = [];

    const labels: string[] = [];

    if (!data || data.data.length === 0)
      return { hispanic, asian, white, africanAmerican, labels };

    data.data.forEach((item) => {
      labels.push(item.subCategory);
      hispanic.push(item.hispanic);
      asian.push(item.asian);
      white.push(item.white);
      africanAmerican.push(item.africanAmericans);
    });
    return { hispanic, asian, white, africanAmerican, labels };
  }, [data]);

  if (isLoading) {
    return <Loader icon={false} />;
  }
  if (isError) {
    return <EmptyState isError />;
  }
  // if (!data || data.data.length == 0) return <EmptyState />;

  return (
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
            horizontal: true,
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
          categories:
            series.labels.length > 0 ? series.labels : ["Male", "Female"],
          title: { text: intl.formatMessage({ id: "Allocated Resources" }) },
        },
        colors: ["#2CAFFE", "#544FC5", "#00E272", "#FF8916"],
        yaxis: {
          title: {
            text: intl.formatMessage({ id: "Employee Turnover by Gender" }),
            offsetX: 6,
          },
        },
        stroke: {
          // curve: "straight",
          show: false,
        },
        grid: {
          xaxis: {
            lines: {
              show: true,
            },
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
          name: intl.formatMessage({ id: "Hispanic" }),
          data: series.hispanic.length > 0 ? series.hispanic : [0],
        },
        {
          name: intl.formatMessage({ id: "African American" }),
          data:
            series.africanAmerican.length > 0 ? series.africanAmerican : [0],
        },
        {
          name: intl.formatMessage({ id: "Asian" }),
          data: series.asian.length > 0 ? series.asian : [0],
        },
        {
          name: intl.formatMessage({ id: "White" }),
          data: series.white.length > 0 ? series.white : [0],
        },
      ]}
      type="bar"
    />
  );
};
