import Chart from "react-apexcharts";
import { useQuery } from "@tanstack/react-query";
import { fetchSupplierAssessment } from "../api";
import { SupplierAssessment as Assessment } from "../types";
import { useMemo } from "react";
import { Loader } from "@/app/components/Loader";
import { EmptyState } from "@/app/components/Error";
import { useIntl } from "react-intl";

export const SupplierAssessment = ({
  filters,
}: {
  filters: BaseDashboardFilters;
}) => {
  const intl = useIntl();
  const { data, isLoading, isError } = useQuery({
    queryKey: [
      "environment-supplier-assessment",
      filters.fromDate,
      filters.period,
      filters.yearselection,
    ],
    queryFn: () => fetchSupplierAssessment(filters),
    enabled: !!filters.period && !!filters.year,
    refetchOnWindowFocus: false,
  });

  const series = useMemo(() => {
    if (typeof data === "string" || data?.data?.length === 0) return [];
    return data?.data?.reduce((b: number[], a: Assessment) => {
      b.push(a.completed);
      b.push(a.pending);
      b.push(a.noProgress);
      return b;
    }, []);
  }, [data]);

  if (isLoading) return <Loader />;
  if (isError) return <EmptyState isError />;
  // if (!data || data.data.length === 0) return <EmptyState />;

  return (
    <Chart
      height={350}
      options={{
        chart: { type: "pie", toolbar: { show: false } },
        labels: [
          intl.formatMessage({ id: "OVERDUE" }),
          intl.formatMessage({ id: "PENDING" }),
          intl.formatMessage({ id: "COMPLETED" }),
        ],
        colors: ["#1bc5bd", "#ffa800", "#f64e60"],
        legend: { position: "bottom" },
      }}
      type="pie"
      series={series}
    />
  );
};
