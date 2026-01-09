import Chart from "react-apexcharts";
import { useIntl } from "react-intl";

export const SpendAnalytics = () => {
  const intl = useIntl();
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
          categories: [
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
          ],
        },
        colors: ["#77BD7A", "#FEB803", "#5E6278", "#FE6A35", "#6B8ABC"],
        yaxis: {
          title: {
            text: intl.formatMessage({ id: "Total Spending Amount ($)" }),
            offsetX: 6,
          },
          min: 0,
          max: 20000,
          labels: {
            formatter: (value) => {
              return `${value}k`;
            },
          },
          tickAmount: 4,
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
          name: intl.formatMessage({ id: "Directors' Compensation" }),
          data: [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 200, 300],
        },
        {
          name: intl.formatMessage({ id: "Legal Fees" }),
          data: [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 200, 300],
        },
        {
          name: intl.formatMessage({ id: "Audit Services" }),
          data: [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 200, 300],
        },
        {
          name: intl.formatMessage({ id: "Risk Management" }),
          data: [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 200, 300],
        },
        {
          name: intl.formatMessage({ id: "Others" }),
          data: [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 200, 300],
        },
      ]}
      type="bar"
    />
  );
};
