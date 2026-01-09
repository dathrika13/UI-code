import Chart from "react-apexcharts";
import { fetchBuilding, fetchEmissionByScope3Categories } from "../api";
import { useQuery } from "@tanstack/react-query";
import { Loader } from "@/app/components/Loader";
import { useMemo } from "react";
import { EmptyState } from "@/app/components/Error";

export const EnergyChart = ({ filters }: { filters: BaseDashboardFilters }) => {
  console.log(filters, "fil");
  const { data, isLoading, isError } = useQuery({
    queryKey: ["EmissionByScope3", filters],
    queryFn: () => fetchEmissionByScope3Categories(filters),
    enabled: !!filters.period && !!filters.year,
    refetchOnWindowFocus: false,
  });

  // const labels = useMemo(() => {
  //   if (typeof data === "string" || data.length === 0) return [];
  //   data?.map((d) => d.companyName);
  // }, [data]);
  // const values = useMemo(() => {
  //   if (typeof data === "string") return [];
  //   return data?.map((d) => d.value);
  // }, [data]);

  const data1 = [
    {
      id: 37869,
      esgYear: 2024,
      tenantId: 2087,
      period: "M",
      fromDate: 1711909800000,
      toDate: 1719772199999,
      value: 45440,
      category: "Purchased Goods and Services",
    },
    {
      id: 37870,
      esgYear: 2024,
      tenantId: 2087,
      period: "M",
      fromDate: 1711909800000,
      toDate: 1719772199999,
      value: 30000,
      category: "Waste Generated in Operations",
    },
    {
      id: 37871,
      esgYear: 2024,
      tenantId: 2087,
      period: "M",
      fromDate: 1711909800000,
      toDate: 1719772199999,
      value: 20000,
      category: "Upstream Transportation and Distribution",
    },
    {
      id: 37872,
      esgYear: 2024,
      tenantId: 2087,
      period: "M",
      fromDate: 1711909800000,
      toDate: 1719772199999,
      value: 15000,
      category: "Business Travel",
    },
    {
      id: 37873,
      esgYear: 2024,
      tenantId: 2087,
      period: "M",
      fromDate: 1711909800000,
      toDate: 1719772199999,
      value: 10000,
      category: "Upstream Leased Assets",
    },
    {
      id: 37874,
      esgYear: 2024,
      tenantId: 2087,
      period: "M",
      fromDate: 1711909800000,
      toDate: 1719772199999,
      value: 5000,
      category: "Downstream Transportation and Distribution",
    },
    {
      id: 37875,
      esgYear: 2024,
      tenantId: 2087,
      period: "M",
      fromDate: 1711909800000,
      toDate: 1719772199999,
      value: 7500,
      category: "End-of-Life Treatment of Sold Products",
    },
    {
      id: 37876,
      esgYear: 2024,
      tenantId: 2087,
      period: "M",
      fromDate: 1711909800000,
      toDate: 1719772199999,
      value: 6000,
      category: "Franchises",
    },
    {
      id: 37877,
      esgYear: 2024,
      tenantId: 2087,
      period: "M",
      fromDate: 1711909800000,
      toDate: 1719772199999,
      value: 8000,
      category: "Employee Commuting",
    },
    {
      id: 37876,
      esgYear: 2024,
      tenantId: 2087,
      period: "M",
      fromDate: 1711909800000,
      toDate: 1719772199999,
      value: 6000,
      category: "Franchises",
    },
    {
      id: 37877,
      esgYear: 2024,
      tenantId: 2087,
      period: "M",
      fromDate: 1711909800000,
      toDate: 1719772199999,
      value: 8000,
      category: "Employee Commuting",
    },
    {
      id: 37878,
      esgYear: 2024,
      tenantId: 2087,
      period: "M",
      fromDate: 1711909800000,
      toDate: 1719772199999,
      value: 9000,
      category: "Capital Goods",
    },
    {
      id: 37879,
      esgYear: 2024,
      tenantId: 2087,
      period: "M",
      fromDate: 1711909800000,
      toDate: 1719772199999,
      value: 5500,
      category: "Downstream Leased Assets",
    },
  ];
  const seriesData = useMemo(() => {
    const labels: any[] = [];
    const values: number[] = [];
    if (data?.data?.length === 0) {
      return { labels, values };
    }

    data?.data?.forEach((item) => {
      labels.push(item?.category);
      values.push(item.value);
    });

    return { labels, values };
  }, [data]);

  if (isLoading) return <Loader />;
  if (isError) return <EmptyState isError />;

  if (!data?.data.length) {
    return <EmptyState />;
  }
  // const seriesData = useMemo(() => {
  //   const labels: any[] = [];
  //   const values: number[] = [];
  //   if (data1?.length === 0) {
  //     return { labels, values };
  //   }

  //   data1?.forEach((item) => {
  //     console.log(item);
  //     labels.push(item?.category);
  //     values.push(item.value);
  //   });

  //   return { labels, values };
  // }, [data1]);

  // if (isLoading) return <Loader />;
  // if (isError) return <EmptyState isError />;

  // if (!data1.length) {
  //   return <EmptyState />;
  // }
  // console.log(seriesData.values, "guio");
  // console.log(seriesData.labels);

  return (
    <Chart
      type="pie"
      options={{
        chart: { type: "pie", width: "auto" },
        labels: seriesData.labels,
        colors: [
          "#FF5733",
          "#33FF57",
          "#3357FF",
          "#FF33A8",
          "#33FFF5",
          "#FF8333",
          "#8D33FF",
          "#FF3380",
          "#33FFB8",
          "#FFD133",
          "#33A1FF",
          "#FF336B",
          "#5AFF33",
          "#FF5733",
          "#33FF83",
        ],
        legend: {
          position: "bottom",
          horizontalAlign: "left",
          offsetY: 0,
          floating: false,
          height: 70,
        },
        // legend: {
        //   position: "right",
        //   horizontalAlign: "left",
        //   offsetY: 0,
        //   floating: false,
        //   height:350
        // },
      }}
      height={400}
      width={"100%"}
      series={seriesData.values}
    />
  );
};
