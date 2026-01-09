import Chart from "react-apexcharts";
import { useLang } from "../../../../_metronic/i18n/Metronici18n";
import { useIsRTL } from "../../../hooks/useIsRTL";
import { useQuery } from "@tanstack/react-query";
// import { fetchScope } from "../api";
import { useMemo } from "react";
import { Loader } from "@/app/components/Loader";
import { EmptyState } from "@/app/components/Error";
import { getLabelByFilter } from "@/app/utils/getFilterLabel";
import clsx from "clsx";
import { fetchTimeLine } from "../api";
import dayjs from "dayjs";
import { useGetColor } from "@/app/hooks/useGetColor";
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

const TIMELINE_DATA = [
  {
    title: "Annual General Meeting (AGM)",
    date: "Mar 2023",
    color: "text-success",
  },
  {
    title:
      "Regulatory Filings and Conduct a strategy retreat to review the past year's performance",
    date: "Apr 2023",
    color: "text-danger",
  },
  {
    title:
      "Review committee charters and make necessary adjustments for Board Self-Assessment",
    date: "Jun 2023",
    color: "text-primary",
  },
  {
    title: "Review risk management policies and procedures. ",
    date: "Aug 2023",
    color: "text-warning",
  },
];

export const GovernanceTimelineChart = ({
  filters,
}: {
  filters: BaseDashboardFilters;
}) => {
  const { selectedLang } = useLang();
  const isRTL = useIsRTL();
  const { data, isLoading, isError } = useQuery({
    queryKey: ["governance-timeLine", filters],
    queryFn: () => fetchTimeLine(filters),
    enabled: !!filters.period && !!filters.year,
    refetchOnWindowFocus: false,
  });

  const getColor = useGetColor();
  const timelineData = useMemo(() => {
    if (!data || data.length === 0) return [];
    if (typeof data === "string") return [];
    return data?.map((item) => ({
      date: dayjs.unix(item.timelineDate ?? Date.now()).format("MMM YYYY"),
      title: item.longDescription,
      link: item.link,
      description: item.shortDescription,
      id: item.id,
    }));
  }, [data]);
  console.log("timelineData...", timelineData);

  if (isLoading) return <Loader />;
  if (isError) return <EmptyState isError />;

  // if (!data || data.data.length === 0) return <EmptyState />;
  return (
    <div className="timeline-label">
      {timelineData.map((item) => {
        return (
          <div key={item.id} className="timeline-item">
            {/* begin::Label */}
            <div className="timeline-label text-break fw-bold text-gray-800 fs-6">
              {item.date}
            </div>
            {/* end::Label */}
            {/* begin::Badge */}
            <div className="timeline-badge">
              <i className={clsx("fa fa-genderless fs-1", getColor())}></i>
            </div>
            {/* end::Badge */}
            {/* begin::Content */}
            <div className="timeline-content d-flex">
              <div className="ps-3">
                <span className="fw-bold text-gray-800">{item.title}</span>
                <p className="d-block text-truncate fs-8 fw-bold text-muted">
                  {item.description}
                </p>
              </div>
            </div>
            {/* end::Content */}
          </div>
        );
      })}
    </div>
  );
};
