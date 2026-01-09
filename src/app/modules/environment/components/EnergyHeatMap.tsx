import { useQuery } from "@tanstack/react-query";
import Chart from "react-apexcharts";
import { fetchEnergyHeatMap } from "../api";
import { useMemo } from "react";
import { EnergyHeatMap } from "../types";
import { Loader } from "@/app/components/Loader";
import { EmptyState } from "@/app/components/Error";
import { useIntl } from "react-intl";

type EnergeyHeatMapActualData = {
  name: string;
  data: number[];
};

export const EnergyHeatMapComponent = ({
  filters,
}: {
  filters: BaseDashboardFilters;
}) => {
  const intl = useIntl();

  const { data, isLoading, isError } = useQuery({
    queryKey: [
      "environment-energyHeatMap",
      filters.fromDate,
      filters.period,
      filters.yearselection,
    ],
    queryFn: () => fetchEnergyHeatMap(filters),
    enabled: !!filters.period && !!filters.year,
    refetchOnWindowFocus: false,
  });

  const energyHeatMapData = useMemo(() => {
    if (!data) return [];
    return data?.data?.reduce(
      (b: EnergeyHeatMapActualData[], a: EnergyHeatMap) => {
        const obj = {
          name: a.period,
          data: [a.electricity, a.naturalGas, a.renewableEnergy],
        };
        b.push(obj);
        return b;
      },
      [],
    );
  }, [data, filters]);

  if (isLoading) return <Loader />;
  if (isError) return <EmptyState isError />;
  //commented for now
  // if (!data || data.data.length === 0) {
  //   return <EmptyState />;
  // }

  return (
    <>
      {/* {energyHeatMapResult.isLoading && <Loader />}
      {energyHeatMapResult.isError && <EmptyState isError />}
      {!energyHeatMapResult.isLoading && !energyHeatMapResult.isError && ( */}

      <Chart
        height={350}
        type="heatmap"
        options={{
          chart: { type: "heatmap", toolbar: { show: false } },
          tooltip: { enabled: false },
          xaxis: {
            categories: [
              intl.formatMessage({ id: "ELECTRICITY" }),
              intl.formatMessage({ id: "natural_gas" }),
              intl.formatMessage({ id: "renewable_energy" }),
            ],
            title: { text: intl.formatMessage({ id: "Energy Type" }) },
          },
          plotOptions: {
            heatmap: {
              useFillColorAsStroke: true,
              colorScale: {
                ranges: [
                  { from: 0, to: 31, color: "#DDDB4E" },
                  { from: 30, to: 50, color: "#FFE633" },
                  { from: 50, to: 60, color: "#D66F29" },
                  { from: 70, color: "#F74422", to: 80 },
                ],
              },
            },
          },
          yaxis: {
            title: {
              text: intl.formatMessage({ id: "Time Period" }),
              offsetX: 6,
            },

            labels: {
              formatter: (value) => {
                if (!value) return "";
                return "";
              },
            },
          },
          // colors: ["#E2752B"]
          legend: { show: true },
        }}
        series={
          energyHeatMapData.length > 0
            ? energyHeatMapData
            : [
                {
                  name: "Y",
                  data: [0, 0, 0],
                },
              ]
        }
      />
      {/* } */}
    </>
  );
};
