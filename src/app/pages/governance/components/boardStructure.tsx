import Chart from "react-apexcharts";
import { useLang } from "../../../../_metronic/i18n/Metronici18n";
import { useIsRTL } from "../../../hooks/useIsRTL";
import { useQuery } from "@tanstack/react-query";
import { fetchboardStructure } from "../api";
import { useMemo } from "react";
import { Loader } from "@/app/components/Loader";
import { EmptyState } from "@/app/components/Error";
import { getLabelByFilter } from "@/app/utils/getFilterLabel";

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
type BoardDataItem = {
  key: string; // Label for the metric (e.g., "Independent Directors")
  value: number; // The value associated with the metric (e.g., 42)
};

export const BoardStructure = ({
  filters,
}: {
  filters: BaseDashboardFilters;
}) => {
  const { selectedLang } = useLang();
  const isRTL = useIsRTL();
  const {
    data: structreData,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["Governance-BoardStructure", filters],
    queryFn: () => fetchboardStructure(filters),
    enabled: !!filters.period && !!filters.year,
    refetchOnWindowFocus: false,
  });

  const series = useMemo(() => {
    let boardData: any = [{}];
    // if (!emisionData?.data || emisionData.code !== "success") {
    //   return { scope1, scope2, scope3, labels };
    // }
    structreData
      ?.sort((a, b) => a.fromDate - b.fromDate)
      .forEach((item) => {
        boardData = [
          { key: "Independent Directors", value: item.independentDirectors },
          {
            key: "Minority Corporate Officers",
            value: item.minorityCorporateOfficers,
          },
          {
            key: "Female Corporate Officers",
            value: item.femaleCorporateOfficers,
          },
          { key: "Women Directors", value: item.womenDirectors },
        ];
      });

    return { boardData };
  }, [structreData]);
  console.log(series);

  if (isLoading) return <Loader />;
  if (isError) return <EmptyState isError />;

  // if (!data || data.data.length === 0) return <EmptyState />;
  return (
    <div className="row">
      {series.boardData.map((ele) => (
        <div className="col-6">
          <Chart
            type="radialBar"
            options={{
              chart: { type: "radialBar", toolbar: { show: false } },
              plotOptions: {
                radialBar: {
                  dataLabels: {
                    name: {
                      show: false,
                    },
                  },
                },
              },
              stroke: { lineCap: "round" },
              colors: [
                `${ele.value > 40 ? "#509953" : ele.value > 25 ? "#CD3535" : ele.value > 15 ? "#F070EB" : ele.value > 5 ? "#3367E5" : "#509953"}`,
              ],
            }}
            series={[ele.value]}
            height={"100%"}
          />
        </div>
      ))}

      <div className="row  mx-20">
        {series.boardData.map((ele) => (
          <span className="col-6 d-block my-2">
            <i
              className="me-1 rounded-circle"
              style={{
                width: 10,
                height: 10,
                background: `${ele.value > 40 ? "#509953" : ele.value > 25 ? "#CD3535" : ele.value > 15 ? "#F070EB" : ele.value > 5 ? "#3367E5" : "#509953"}`,

                display: "inline-block",
              }}
            />
            {ele.key}
          </span>
        ))}

        {/* <div className="col-6">
          <span className="d-block my-2">
            <i
              className="me-1 rounded-circle"
              style={{
                width: 10,
                height: 10,
                background: "#509953",
                display: "inline-block",
              }}
            />
            Independent Directors
          </span>
          <span className="d-block my-2">
            <i
              className="me-1 rounded-circle"
              style={{
                width: 10,
                height: 10,
                background: "#F070EB",
                display: "inline-block",
              }}
            />
            Female Corporate Officers
          </span>
        </div>
        <div className="col-6">
          <span className="d-block my-2">
            <i
              className="me-1 rounded-circle"
              style={{
                width: 10,
                height: 10,
                background: "#CD3535",
                display: "inline-block",
              }}
            />
            Minorities Corporate Officers
          </span>
          <span className="d-block my-2">
            <i
              className="me-1 rounded-circle"
              style={{
                width: 10,
                height: 10,
                background: "#3367E5",
                display: "inline-block",
              }}
            />
            Women Directors
          </span>
        </div> */}
      </div>
    </div>
  );
};
