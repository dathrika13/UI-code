import Chart from "react-apexcharts";
import { useLang } from "../../../../_metronic/i18n/Metronici18n";
import { useIsRTL } from "../../../hooks/useIsRTL";
import { useQuery } from "@tanstack/react-query";
// import { fetchScope } from "../api";
import { useMemo } from "react";
import { Loader } from "@/app/components/Loader";
import { EmptyState } from "@/app/components/Error";
import { getLabelByFilter } from "@/app/utils/getFilterLabel";
import { fetchGenderDiversity } from "../api";

const months = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const MonthsQ1 = ["Jan", "Feb", "Mar"];

const MonthsQ2 = ["Apr", "May", "Jun"];

const MonthsQ3 = ["Jul", "Aug", "Sep"];

const MonthsQ4 = ["Oct", "Nov", "Dec"];

export const GenderDiversity = ({
  filters,
}: {
  filters: BaseDashboardFilters;
}) => {
  const { selectedLang } = useLang();
  const isRTL = useIsRTL();
  const {
    data: genderData,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["Governance-Gender-Diversity", filters],
    queryFn: () => fetchGenderDiversity(filters),
    enabled: !!filters.period && !!filters.year,
    refetchOnWindowFocus: false,
  });

  const series = useMemo(() => {
    let scope1: number[] = [];
    let data: number[] = [];
    const scope3: number[] = [];
    let labels: string[] = [];
    // if (!emisionData?.data || emisionData.code !== "success") {
    //   return { scope1, scope2, scope3, labels };
    // }
    genderData
      ?.sort((a, b) => a.fromDate - b.fromDate)
      .forEach((item) => {
        labels = ["Male", "Prefer Not to Say", "Non-Binary", "Female"];
        data = [item.male, item.preferNotToSay, item.nonBinary, item.female];
      });

    return { labels, data };
  }, [genderData]);

  console.log(genderData);

  if (isLoading) return <Loader />;
  if (isError) return <EmptyState isError />;

  // if (!data || data.data.length === 0) return <EmptyState />;
  return (
    <>
      <Chart
        type="donut"
        options={{
          chart: { type: "donut", toolbar: { show: false } },
          colors: ["#2855C7", "#7E8299", "#03133C", "#7E56F0"],
          labels: series.labels,
          legend: { position: "right", horizontalAlign: "center" },
        }}
        series={series.data}
      />
    </>
  );
};
