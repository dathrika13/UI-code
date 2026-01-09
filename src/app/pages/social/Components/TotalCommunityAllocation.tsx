import Chart from "react-apexcharts";
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { getSocialTotalCommunityAllocations } from "../api";

import { Loader } from "@/app/components/Loader";
import { EmptyState } from "@/app/components/Error";
import { getLabelByFilter } from "@/app/utils/getFilterLabel";
import { useIntl } from "react-intl";

export const CommunityAllocation = ({
  filters,
}: {
  filters: BaseDashboardFilters;
}) => {
  const intl = useIntl();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["total-community-spend", filters],
    queryFn: () => getSocialTotalCommunityAllocations(filters),
    enabled: !!filters.year && !!filters.period,
    refetchOnWindowFocus: false,
  });

  const series = useMemo(() => {
    const vPrograms: number[] = [];
    const cDonations: number[] = [];
    const eInitiatives: number[] = [];
    const labels: string[] = [];
    if (!data || data.data.length === 0)
      return { vPrograms, cDonations, eInitiatives, labels };
    if (typeof data === "string")
      return { vPrograms, cDonations, eInitiatives, labels };

    data.data?.forEach((_data: any) => {
      vPrograms.push(_data.volunteerPrograms);
      cDonations.push(_data.charitableDonations);
      eInitiatives.push(_data.educationalInitiatives);
      labels.push(getLabelByFilter(_data, filters["period"]));
    });
    // salaries.push(initalData.salaries);
    // csr.push(initalData.csr);
    // benefits.push(initalData.benefits);
    // wellBeings.push(initalData.wellBeings);
    // other.push(initalData.others);

    return { vPrograms, cDonations, eInitiatives, labels };
  }, [data, filters]);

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
        xaxis: {
          type: "category",
          categories: series.labels.length > 0 ? series.labels : [0],
          title: { text: intl.formatMessage({ id: "Allocated Resources" }) },
        },
        colors: ["#90ED7D", "#434348", "#7CB5EC"],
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
          name: intl.formatMessage({ id: "Volunteer Programs" }),
          data: series.vPrograms.length > 0 ? series.vPrograms : [0],
        },
        {
          name: intl.formatMessage({ id: "Charitable Donations" }),
          data: series.cDonations,
        },
        {
          name: intl.formatMessage({ id: "Educational Initiatives" }),
          data: series.eInitiatives,
        },
      ]}
      type="bar"
    />
  );
};
