import Chart from "react-apexcharts";
import { useQuery } from "@tanstack/react-query";
import { getSocialImpact } from "../api";
import { useMemo } from "react";
import { Loader } from "@/app/components/Loader";
import { EmptyState } from "@/app/components/Error";
import { useIntl } from "react-intl";

export const SocialImpact = ({
  filters,
}: {
  filters: BaseDashboardFilters;
}) => {
  const intl = useIntl();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["social-impact", filters],
    queryFn: () => getSocialImpact(filters),
    enabled: !!filters.year && !!filters.period,
    refetchOnWindowFocus: false,
  });

  const series = useMemo(() => {
    if (!data || data.data.length === 0) return [];
    if (typeof data === "string") return [];
    const _data: number[] = [];

    _data.push(data.data?.[0].alcohol);
    _data.push(data.data?.[0].gambling);
    _data.push(data.data?.[0].tobacco);
    _data.push(data.data?.[0].armaments);
    _data.push(data.data?.[0].firearms);
    _data.push(data.data?.[0].forceLabour);
    return _data;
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
      type="radar"
      series={[{ data: series.length > 0 ? series : [0, 0, 0, 0, 0] }]}
      options={{
        chart: { type: "radar", toolbar: { show: false } },
        stroke: { show: true, width: 4, colors: [], dashArray: 0 },
        fill: { opacity: 0 },
        plotOptions: { radar: { size: 150 } },
        xaxis: { title: { text: intl.formatMessage({ id: "Organization" }) } },
        labels: [
          "Alcohol",
          "Gambling",
          "Tobacco",
          "Armaments",
          "Firearms",
          "Force Labour",
        ],
        dataLabels: { enabled: false },
        colors: ["#007703"],
        // legend: { markers: { width: 30, radius: 1 } },
        legend: {
          position: "bottom",
          horizontalAlign: "center",
          offsetX: 40,
          showForZeroSeries: false, // Important: hide zero series in legend
        },
      }}
      height={350}
    />
  );
};
