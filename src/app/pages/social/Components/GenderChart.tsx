import Chart from "react-apexcharts";
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchGender } from "../api";
import { Loader } from "@/app/components/Loader";
import { EmptyState } from "@/app/components/Error";

export const GenderChart = ({ filters }: { filters: BaseDashboardFilters }) => {
  console.log("filters.....", filters);
  const { isError, isLoading, data } = useQuery({
    queryKey: ["get-gender-data", filters],
    queryFn: () => fetchGender(filters),
    enabled: !!filters.year && !!filters.period,
    refetchOnWindowFocus: false,
  });

  const filterData = useMemo(() => {
    if (!data || data.data.length === 0) return [];
    if (typeof data === "string") return [];
    return data.data?.map((item) => {
      const d: number[] = [];
      d.push(item.female);
      d.push(item.nonBinary);
      d.push(item.preferNotToSay);
      d.push(item.male);
      return d;
    });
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
      type="donut"
      series={filterData[0] ?? ["0"]}
      height={350}
      options={{
        chart: {
          type: "donut",
          width: 600,
          toolbar: { show: false },
        },
        plotOptions: {
          pie: {
            customScale: 1,
            donut: { size: "55px" },
          },
        },
        // stroke: { },
        colors: ["#9428C7", "#7E8299", "#03133C", "#1F4DC1"],
        labels: ["Female", "Non-Binary", "Prefer Not to Say", "Male"],
        legend: { position: "bottom" },
      }}
    />
  );
};
