import Chart from "react-apexcharts";
import { useQuery } from "@tanstack/react-query";
import { getEmployeeCreation } from "../api";
import { useMemo } from "react";
import { Loader } from "@/app/components/Loader";
import { EmptyState } from "@/app/components/Error";
import { getLabelByFilter } from "@/app/utils/getFilterLabel";
import { formatNumbers } from "@/app/utils/formatNumber";
import { useIntl } from "react-intl";

export const NumberOfHires = ({
  filters,
}: {
  filters: BaseDashboardFilters;
}) => {
  const intl = useIntl();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["employee-hires", filters],
    queryFn: () => getEmployeeCreation(filters),
    enabled: !!filters.year && !!filters.period,
    refetchOnWindowFocus: false,
  });

  const series = useMemo(() => {
    const hires: number[] = [];
    const labels: string[] = [];
    if (!data || data.data.length === 0) return hires;
    if (typeof data === "string") return [];
    data.data.forEach((d: any) => {
      hires.push(d.numberOfHires);
      labels.push(getLabelByFilter(d, filters));
    });

    return {
      data: [
        {
          name: "Number of Hires",
          data: hires.length > 0 ? hires : [],
        },
      ],
      labels,
    };
  }, [data]);

  if (isLoading) {
    return <Loader icon={false} />;
  }

  if (isError) {
    return <EmptyState isError />;
  }

  return (
    <Chart
      type="bar"
      series={Array.isArray(series) ? [] : series.data}
      height={350}
      options={{
        chart: {
          type: "bar",
          stacked: true,
          toolbar: { show: false },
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
        // labels: [
        //   series.length > 0 ? "Number of Hires" : `${".... "} Number of Hires`,
        // ],
        colors: ["#008D32"],
        stroke: {
          show: true,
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
        yaxis: {
          title: {
            text: intl.formatMessage({ id: "Number of Hires" }),
            offsetX: 6,
          },
          labels: {
            formatter: (value: number) => {
              return formatNumbers(value);
            },
          },
        },
        xaxis: {
          type: "category",
          categories: Array.isArray(series) ? [] : series.labels,
        },
      }}
    />
  );
};
