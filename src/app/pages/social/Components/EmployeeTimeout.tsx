import Chart from "react-apexcharts";
import { useQuery } from "@tanstack/react-query";
import { getSocialEmployeeTimeout } from "../api";
import { useMemo } from "react";
import { Loader } from "@/app/components/Loader";
import { EmptyState } from "@/app/components/Error";
import { useIntl } from "react-intl";

export const EmployeeTimeout = ({
  filters,
}: {
  filters: BaseDashboardFilters;
}) => {
  const intl = useIntl();
  const { data, isLoading, isError } = useQuery({
    queryKey: ["employee-timeout", filters],
    queryFn: () => getSocialEmployeeTimeout(filters),
    enabled: !!filters.year && !!filters.period,
    refetchOnWindowFocus: false,
  });

  const series = useMemo(() => {
    if (!data || data.data.length === 0) return { injuries: [], illness: [] };
    if (typeof data === "string") return { injuries: [], illness: [] };
    const injuries: number[] = [];
    const illness: number[] = [];
    data.data.forEach((item) => {
      illness.push(item.illness);
      injuries.push(item.injuries);
    });
    return { injuries, illness };
  }, [data]);

  if (isLoading) {
    return <Loader icon={false} />;
  }

  if (isError) {
    return <EmptyState isError />;
  }
  // if (!data || data.data.length === 0) return <EmptyState />;

  return (
    <Chart
      type="scatter"
      series={[
        {
          data: series.illness.length > 0 ? series.illness : [],
          name: "Illness",
        },
        {
          data: series.injuries.length > 0 ? series.injuries : [],
          name: "Injuries",
        },
      ]}
      options={{
        chart: { type: "scatter", toolbar: { show: false } },
        xaxis: {
          title: {
            text: intl.formatMessage({
              id: "Timeout Due to Work Related Injuries or Illness",
            }),
          },
        },
        colors: ["#1F4DC1", "#CD3535"],
        yaxis: {
          title: {
            text: "Hours",
            offsetX: 6,
          },
        },
      }}
      height={350}
    />
  );
};
