import Chart from "react-apexcharts";
import { fetchBuilding } from "../api";
import { useQuery } from "@tanstack/react-query";
import { Loader } from "@/app/components/Loader";
import { useMemo } from "react";
import { EmptyState } from "@/app/components/Error";

export const EnergyChart = ({ filters }: { filters: BaseDashboardFilters }) => {
  const { data, isLoading, isError } = useQuery({
    queryKey: [
      "environment-building",
      filters.fromDate,
      filters.period,
      filters.yearselection,
    ],
    queryFn: () => fetchBuilding(filters),
    enabled: !!filters.period && !!filters.year,
    refetchOnWindowFocus: false,
  });
  console.log(data, "data");
  // const labels = useMemo(() => {
  //   if (typeof data === "string" || data.length === 0) return [];
  //   data?.map((d) => d.companyName);
  // }, [data]);
  // const values = useMemo(() => {
  //   if (typeof data === "string") return [];
  //   return data?.map((d) => d.value);
  // }, [data]);

  const seriesData = useMemo(() => {
    const labels: any[] = [];
    const values: number[] = [];
    if (data?.data.length === 0) {
      return { labels, values };
    }

    data?.data.forEach((item) => {
      console.log(item);
      labels.push(item?.buildingName);
      values.push(item.value);
    });

    return { labels, values };
  }, [data]);

  if (isLoading) return <Loader />;
  if (isError) return <EmptyState isError />;

  // if (!data?.data.length) {
  //   return <EmptyState />;
  // }
  console.log(seriesData.values);
  return (
    <Chart
      type="pie"
      options={{
        chart: { type: "pie" },
        labels: seriesData.labels,
        colors: [
          "#2CAFFE",
          "#544FC5",
          "#00E272",
          "#FE6A35",
          "#6B8ABC",
          "#D568FB",
          "#2EE0CA",
        ],
      }}
      height={350}
      series={seriesData.values}
    />
  );
};
