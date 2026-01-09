import Chart from "react-apexcharts";
import { useQuery } from "@tanstack/react-query";
import { fetchEnergyUse } from "../api";
import { useMemo } from "react";
import { Loader } from "@/app/components/Loader";
import { EmptyState } from "../../../components/Error";

export const EnergyUseChart = ({
  filters,
}: {
  filters: BaseDashboardFilters;
}) => {
  const { data, isLoading, isError } = useQuery({
    queryKey: [
      "environment-energy-use",
      filters.fromDate,
      filters.period,
      filters.yearselection,
    ],
    queryFn: () => fetchEnergyUse(filters),
    enabled: !!filters.period && !!filters.year,
    refetchOnWindowFocus: false,
  });

  const series = useMemo(() => {
    let max: number[] = [];
    let average: number[] = [];
    let min: number[] = [];

    for (let d of data?.data || []) {
      if (d.maximum) {
        max.push(d.maximum);
      }
      if (d.average) {
        average.push(d.average);
      }
      if (d.minimum) {
        min.push(d.minimum);
      }
    }
    return [
      { name: "Maximum", data: max.length > 0 ? max : [] },
      { name: "Average", data: average.length > 0 ? average : [] },
      { name: "Minimum", data: min.length > 0 ? min : [] },
    ];
  }, [data]);

  if (isLoading) return <Loader />;
  if (isError) return <EmptyState isError />;
  // if (!data || data.data.length === 0) {
  //   return <EmptyState />;
  // }
  console.log(series);
  return (
    <Chart
      height={350}
      type="line"
      options={{
        chart: { type: "line", toolbar: { show: false } },
        // labels: ["Maximum", "Average", "Minimum"],
        colors: ["#FF0000", "#0000FF", "#008000"],
        // markers: { size: 5, shape: ["rect", "square", "circle"] },
      }}
      series={series}
    />
  );
};
