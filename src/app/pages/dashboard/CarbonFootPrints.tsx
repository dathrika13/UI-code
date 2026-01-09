import { useQuery } from "@tanstack/react-query";
import { getDashboardHomeFootprints } from "./apis";
import { Loader } from "../../components/Loader";
import Chart from "react-apexcharts";
import { useMemo } from "react";
import { EmptyState } from "@/app/components/Error";
import { getLabelByFilter } from "@/app/utils/getFilterLabel";
import { useIntl } from "react-intl";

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

export const CarbonFootPrints = ({
  filters,
}: {
  filters: BaseDashboardFilters;
}) => {
  const intl = useIntl();
  const {
    isError: isgetfotdata,
    isLoading: getfotdataLoad,
    data: getfotdata,
  } = useQuery({
    queryKey: ["get-footprints-data", filters],
    queryFn: () => getDashboardHomeFootprints(filters),
    enabled: !!filters.period && !!filters.year,
    refetchOnWindowFocus: false,
  });
  const series = useMemo(() => {
    let vehicles: number[] = [];
    const technology: number[] = [];
    const building: number[] = [];
    const others: number[] = [];
    let labels: string[] = [];
    // if (!getfotdata || getfotdata.data.length === 0) {
    //   return { vehicles, technology, building, others, labels };
    // }
    if (typeof getfotdata === "string") {
      return { vehicles, technology, building, others, labels };
    }
    getfotdata?.data
      .sort((a, b) => a.fromDate - b.fromDate)
      .forEach((_data, index) => {
        vehicles.push(_data.scope1);
        technology.push(_data.scope2);
        building.push(_data.scope3);
        others.push(_data.others);
        console.log(_data);
        console.log(filters["period"]);
        labels.push(getLabelByFilter(_data, filters["period"]));
      });

    if (filters.period === "Y") {
      const lastmonth = months.indexOf(labels[labels.length - 1]);
      if (labels.length > 0) {
        for (let i = 0; i < lastmonth; i++) {
          if (!labels.includes(months[i])) {
            labels.splice(i, 0, months[i]);
            vehicles.splice(i, 0, 0);
            building.splice(i, 0, 0);
            others.splice(i, 0, 0);
            technology.splice(i, 0, 0);
          }
        }
      } else {
        labels = [...months];
        vehicles = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
      }
    } else if (filters.period === "Q") {
      if (filters.quarter === "Q1") {
        if (labels.length > 0) {
          const lastmonth = MonthsQ1.indexOf(labels[labels.length - 1]);
          for (let i = 0; i < 3; i++) {
            if (!labels.includes(MonthsQ1[i])) {
              labels.splice(i, 0, MonthsQ1[i]);
              vehicles.splice(i, 0, 0);
              building.splice(i, 0, 0);
              others.splice(i, 0, 0);
              technology.splice(i, 0, 0);
            }
          }
        } else {
          labels = [...MonthsQ1];
          vehicles = [0, 0, 0];
        }
      } else if (filters.quarter === "Q2") {
        if (labels.length > 0) {
          const lastmonth = MonthsQ2.indexOf(labels[labels.length - 1]);
          for (let i = 0; i < 3; i++) {
            if (!labels.includes(MonthsQ2[i])) {
              labels.splice(i, 0, MonthsQ2[i]);
              vehicles.splice(i, 0, 0);
              building.splice(i, 0, 0);
              others.splice(i, 0, 0);
              technology.splice(i, 0, 0);
            }
          }
        } else {
          labels = [...MonthsQ2];
          vehicles = [0, 0, 0];
        }
      } else if (filters.quarter === "Q3") {
        if (labels.length > 0) {
          const lastmonth = MonthsQ3.indexOf(labels[labels.length - 1]);
          for (let i = 0; i < 3; i++) {
            if (!labels.includes(MonthsQ3[i])) {
              labels.splice(i, 0, MonthsQ3[i]);
              vehicles.splice(i, 0, 0);
              building.splice(i, 0, 0);
              others.splice(i, 0, 0);
              technology.splice(i, 0, 0);
            }
          }
        } else {
          labels = [...MonthsQ3];
          vehicles = [0, 0, 0];
        }
      } else if (filters.quarter === "Q4") {
        if (labels.length > 0) {
          const lastmonth = MonthsQ4.indexOf(labels[labels.length - 1]);
          console.log("lastmonth....", lastmonth);
          for (let i = 0; i < 3; i++) {
            if (!labels.includes(MonthsQ4[i])) {
              labels.splice(i, 0, MonthsQ4[i]);
              vehicles.splice(i, 0, 0);
              building.splice(i, 0, 0);
              others.splice(i, 0, 0);
              technology.splice(i, 0, 0);
            }
          }
        } else {
          labels = [...MonthsQ4];
          vehicles = [0, 0, 0];
        }
      }
    }

    if (filters.period === "Y") {
      const lastmonth = months.indexOf(labels[labels.length - 1]);
      if (labels.length > 0) {
        for (let i = 0; i < lastmonth; i++) {
          if (!labels.includes(months[i])) {
            labels.splice(i, 0, months[i]);
            vehicles.splice(i, 0, 0);
            building.splice(i, 0, 0);
            others.splice(i, 0, 0);
            technology.splice(i, 0, 0);
          }
        }
      } else {
        console.log("else");
        labels = [...months];
        vehicles = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
      }
    } else if (filters.period === "Q") {
      if (filters.quarter === "Q1") {
        if (labels.length > 0) {
          const lastmonth = MonthsQ1.indexOf(labels[labels.length - 1]);
          for (let i = 0; i < 3; i++) {
            if (!labels.includes(MonthsQ1[i])) {
              labels.splice(i, 0, MonthsQ1[i]);
              vehicles.splice(i, 0, 0);
              building.splice(i, 0, 0);
              others.splice(i, 0, 0);
              technology.splice(i, 0, 0);
            }
          }
        } else {
          labels = [...MonthsQ1];
          vehicles = [0, 0, 0];
        }
      } else if (filters.quarter === "Q2") {
        if (labels.length > 0) {
          const lastmonth = MonthsQ2.indexOf(labels[labels.length - 1]);
          for (let i = 0; i < 3; i++) {
            if (!labels.includes(MonthsQ2[i])) {
              labels.splice(i, 0, MonthsQ2[i]);
              vehicles.splice(i, 0, 0);
              building.splice(i, 0, 0);
              others.splice(i, 0, 0);
              technology.splice(i, 0, 0);
            }
          }
        } else {
          labels = [...MonthsQ2];
          vehicles = [0, 0, 0];
        }
      } else if (filters.quarter === "Q3") {
        if (labels.length > 0) {
          const lastmonth = MonthsQ3.indexOf(labels[labels.length - 1]);
          for (let i = 0; i < 3; i++) {
            if (!labels.includes(MonthsQ3[i])) {
              labels.splice(i, 0, MonthsQ3[i]);
              vehicles.splice(i, 0, 0);
              building.splice(i, 0, 0);
              others.splice(i, 0, 0);
              technology.splice(i, 0, 0);
            }
          }
        } else {
          labels = [...MonthsQ3];
          vehicles = [0, 0, 0];
        }
      } else if (filters.quarter === "Q4") {
        if (labels.length > 0) {
          const lastmonth = MonthsQ4.indexOf(labels[labels.length - 1]);
          console.log("lastmonth....", lastmonth);
          for (let i = 0; i < 3; i++) {
            if (!labels.includes(MonthsQ4[i])) {
              labels.splice(i, 0, MonthsQ4[i]);
              vehicles.splice(i, 0, 0);
              building.splice(i, 0, 0);
              others.splice(i, 0, 0);
              technology.splice(i, 0, 0);
            }
          }
        } else {
          labels = [...MonthsQ4];
          vehicles = [0, 0, 0];
        }
      }
    }

    return { vehicles, technology, building, others, labels };
  }, [getfotdata, filters]);

  if (getfotdataLoad) {
    return <Loader />;
  }

  if (isgetfotdata) {
    return <EmptyState isError />;
  }
  // if (!getfotdata || getfotdata.data.length === 0) {
  //   return <EmptyState />;
  // }

  return (
    <div className="row ">
      <div>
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

              categories: series.labels.length >= 1 ? series.labels : ["."],

              labels: {
                hideOverlappingLabels: true,
                style: { fontSize: "10px" },
              },
              tickPlacement: "between",
              axisTicks: {
                show: true,
                borderType: "solid",
                color: "#78909C",
                height: 6,
                offsetX: 0,
                offsetY: 0,
              },
            },
            colors: ["#FE6A35", "#3E97FF", "#FEB803", "#376939"],
            yaxis: {
              title: {
                text: intl.formatMessage({
                  id: "Metric tons of CO2 equivalent",
                }),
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
              name: intl.formatMessage({
                id: "Scope 1",
              }),
              data: series?.vehicles.length > 0 ? series?.vehicles : [0],
            },
            {
              name: intl.formatMessage({
                id: "Scope 2",
              }),
              data: series?.technology.length > 0 ? series?.technology : [0],
            },
            {
              name: intl.formatMessage({
                id: "Scope 3",
              }),
              data: series?.building.length > 0 ? series?.building : [0],
            },
            // {
            //   name: "Others",
            //   data: series?.others.length > 0 ? series?.others : [0],
            // },
          ]}
          type="bar"
        />
      </div>
    </div>
  );
};
