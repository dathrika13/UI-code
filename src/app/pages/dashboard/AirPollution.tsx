import { useQuery } from "@tanstack/react-query";
import Chart from "react-apexcharts";
import { getAirPollution } from "../social/api";
import { Loader } from "@/app/components/Loader";
import { EmptyState } from "@/app/components/Error";
import { useMemo } from "react";

import "./airpollution.css";

export const AirPollution = ({
  filters,
}: {
  filters: BaseDashboardFilters;
}) => {
  const { data, isLoading, isError } = useQuery({
    queryFn: () => getAirPollution(filters),
    queryKey: [
      "get-social-air-pollution",
      filters.fromDate,
      filters.period,
      filters.yearselection,
    ],
    enabled: !!filters.period && !!filters.year,
    refetchOnWindowFocus: false,
  });

  const seriesData = useMemo(() => {
    const co2Data: number[] = [];
    const pm2Data: number[] = [];
    const vocsData: number[] = [];
    const so2Data: number[] = [];
    const noxData: number[] = [];
    const nh3Data: number[] = [];

    if (!data) {
      return { co2Data, pm2Data, vocsData, so2Data, noxData, nh3Data };
    }

    data.data.forEach((item: any) => {
      const _data = [
        item.fuelSupply,
        item.nonEnergy,
        item.buildings,
        item.transport,
        item.industry,
        item.power,
      ];
      if (item.emissionType === "co2") {
        co2Data.push(..._data);
      } else if (item.emissionType === "pm2") {
        pm2Data.push(..._data);
      } else if (item.emissionType === "vocs") {
        vocsData.push(..._data);
      } else if (item.emissionType === "so2") {
        so2Data.push(..._data);
      } else if (item.emissionType === "nox") {
        noxData.push(..._data);
      } else if (item.emissionType === "nh3") {
        nh3Data.push(..._data);
      }
    });

    return { co2Data, pm2Data, vocsData, so2Data, noxData, nh3Data };
  }, [data]);

  if (isLoading) {
    return <Loader />;
  }
  if (isError) {
    return <EmptyState isError />;
  }

  // if (!data?.data.length) {
  //   return <EmptyState />;
  // }

  return (
    <div className="d-flex align-items-center flex-wrap ">
      {seriesData.pm2Data.length > 0 && (
        <Chart
          height={200}
          type="donut"
          options={{
            chart: { type: "donut", toolbar: { show: false } },

            //   colors: ["#4CAF50", "#F1F1F2"],
            plotOptions: {
              pie: {
                donut: {
                  labels: {
                    show: true,
                    value: { show: false },
                    total: {
                      show: true,
                      label: "PM2.5",
                      fontSize: "20px",
                      showAlways: true,
                    },
                  },
                },
              },
            },
            labels: [
              "Fuel Supply",
              "Non-Energy",
              "Buildings",
              "Transport",
              "Industry",
              "Power",
            ],
            dataLabels: {
              enabled: false,
            },
            legend: { show: false },
            //   labels: ["Environment"],
            tooltip: { enabled: true },
          }}
          series={seriesData.pm2Data}
        />
      )}
      {seriesData.co2Data.length > 0 && (
        <Chart
          height={200}
          type="donut"
          options={{
            chart: { type: "donut", toolbar: { show: false } },
            dataLabels: {
              enabled: false,
            },
            legend: { show: false },
            tooltip: { enabled: true },
            plotOptions: {
              pie: {
                donut: {
                  labels: {
                    show: true,
                    value: { show: false },
                    total: {
                      show: true,
                      label: "CO",
                      fontSize: "20px",
                      showAlways: true,
                    },
                  },
                },
              },
            },
            labels: [
              "Fuel Supply",
              "Non-Energy",
              "Buildings",
              "Transport",
              "Industry",
              "Power",
            ],
          }}
          series={seriesData.co2Data}
        />
      )}
      {seriesData.vocsData.length > 0 && (
        <Chart
          height={200}
          type="donut"
          options={{
            chart: { type: "donut", toolbar: { show: false } },
            dataLabels: {
              enabled: false,
            },
            legend: { show: false },
            //   labels: ["Environment"],
            tooltip: { enabled: true },
            plotOptions: {
              pie: {
                donut: {
                  labels: {
                    show: true,
                    value: { show: false },
                    total: {
                      show: true,
                      label: "VOCs",
                      fontSize: "20px",
                      showAlways: true,
                    },
                  },
                },
              },
            },
            labels: [
              "Fuel Supply",
              "Non-Energy",
              "Buildings",
              "Transport",
              "Industry",
              "Power",
            ],
          }}
          series={seriesData.vocsData}
        />
      )}
      {seriesData.so2Data.length > 0 && (
        <Chart
          height={200}
          type="donut"
          options={{
            chart: { type: "donut", toolbar: { show: false } },
            dataLabels: {
              enabled: false,
            },
            legend: { show: false },
            tooltip: { enabled: true },
            plotOptions: {
              pie: {
                donut: {
                  labels: {
                    show: true,
                    value: { show: false },
                    total: {
                      show: true,
                      label: "SO2",
                      fontSize: "20px",
                      showAlways: true,
                    },
                  },
                },
              },
            },
            labels: [
              "Fuel Supply",
              "Non-Energy",
              "Buildings",
              "Transport",
              "Industry",
              "Power",
            ],
          }}
          series={seriesData.so2Data}
        />
      )}
      {seriesData.noxData.length > 0 && (
        <Chart
          height={200}
          type="donut"
          options={{
            chart: { type: "donut", toolbar: { show: false } },
            dataLabels: {
              enabled: false,
            },
            legend: { show: false },
            tooltip: { enabled: true },
            plotOptions: {
              pie: {
                donut: {
                  labels: {
                    show: true,
                    value: { show: false },
                    total: {
                      show: true,
                      label: "NOx",
                      fontSize: "20px",
                      showAlways: true,
                    },
                  },
                },
              },
            },
            labels: [
              "Fuel Supply",
              "Non-Energy",
              "Buildings",
              "Transport",
              "Industry",
              "Power",
            ],
          }}
          series={seriesData.noxData}
        />
      )}
      {seriesData.nh3Data.length > 0 && (
        <Chart
          height={200}
          type="donut"
          options={{
            chart: { type: "donut", toolbar: { show: false } },
            dataLabels: {
              enabled: false,
            },
            legend: { show: false },
            tooltip: { enabled: true },
            plotOptions: {
              pie: {
                donut: {
                  labels: {
                    show: true,
                    value: { show: false },
                    name: { show: true },
                    total: {
                      show: true,
                      label: "NX3",
                      fontSize: "20px",
                      showAlways: true,
                    },
                  },
                },
              },
            },
            labels: [
              "Fuel Supply",
              "Non-Energy",
              "Buildings",
              "Transport",
              "Industry",
              "Power",
            ],
          }}
          series={seriesData.nh3Data}
        />
      )}
    </div>
  );
};
