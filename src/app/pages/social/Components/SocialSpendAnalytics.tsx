import Chart from "react-apexcharts";
import { useQuery } from "@tanstack/react-query";
import { getSocialSpend } from "../api";
import { Loader } from "../../../components/Loader";
import { EmptyState } from "@/app/components/Error";
import { useMemo } from "react";
import { getLabelByFilter } from "@/app/utils/getFilterLabel";
import { useIntl } from "react-intl";

export const SocialSpendAnalytics = ({
  filters,
}: {
  filters: BaseDashboardFilters;
}) => {
  const intl = useIntl();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["social-spend", filters],
    queryFn: () => getSocialSpend(filters),
    enabled: !!filters.year && !!filters.period,
    refetchOnWindowFocus: false,
  });

  const series = useMemo(() => {
    let salaries: number[] = [];
    let csr: number[] = [];
    let benefits: number[] = [];
    let wellBeings: number[] = [];
    let other: number[] = [];
    const labels: string[] = [];
    if (!data || data.data.length === 0)
      return { salaries, csr, benefits, wellBeings, other, labels };
    if (typeof data === "string")
      return { salaries, csr, benefits, wellBeings, other, labels };

    // const _data = data?.[0];
    data.data.forEach((_data) => {
      salaries.push(_data.salaries);
      csr.push(_data.csr);
      benefits.push(_data.benefits);
      wellBeings.push(_data.wellBeings);
      other.push(_data.others);
      labels.push(getLabelByFilter(_data, filters));
    });

    return { salaries, csr, benefits, wellBeings, other, labels };
  }, [data, filters]);

  if (isLoading) {
    return <Loader />;
  }

  if (isError) {
    return <EmptyState isError />;
  }
  // if (!data || data.data.length === 0) return <EmptyState />;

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
            horizontal: false,
            borderRadius: 4,
            dataLabels: {
              position: "top",
            },
          },
        },
        fill: {
          opacity: 1,
        },
        noData: { text: "No Data available" },
        xaxis: {
          type: "category",
          categories: series.labels.length > 0 ? series.labels : [0],
          labels: {
            hideOverlappingLabels: true,
          },
        },
        colors: ["#77BD7A", "#FEB803", "#5E6278", "#FE6A35", "#6B8ABC"],
        yaxis: {
          title: {
            text: intl.formatMessage({ id: "Total Spending Amount ($)" }),
            offsetX: 6,
          },
        },
        stroke: {
          // curve: "straight",
          show: false,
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
          name: intl.formatMessage({ id: "Salaries" }),
          data: series.salaries,
        },
        {
          name: intl.formatMessage({ id: "Benefits" }),
          data: series.benefits.length > 0 ? series.benefits : [0],
        },
        { name: intl.formatMessage({ id: "CSR" }), data: series.csr },
        {
          name: intl.formatMessage({ id: "Well-Being" }),
          data: series.wellBeings,
        },
        { name: intl.formatMessage({ id: "Others" }), data: series.other },
      ]}
      type="bar"
    />
  );
};
