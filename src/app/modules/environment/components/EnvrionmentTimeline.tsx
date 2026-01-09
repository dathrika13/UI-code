import { useQuery } from "@tanstack/react-query";
import { fetchEnvironmentTimeline } from "../api";
import { useMemo } from "react";
import dayjs from "dayjs";
import { useGetColor } from "../../../hooks/useGetColor";
import clsx from "clsx";
import { Loader } from "@/app/components/Loader";
import { EmptyState } from "@/app/components/Error";

export const EnvironmentTimeline = ({
  filters,
}: {
  filters: BaseDashboardFilters;
}) => {
  const { data, isLoading, isError } = useQuery({
    queryKey: [
      "environment-timeline",
      filters.fromDate,
      filters.period,
      filters.yearselection,
    ],
    queryFn: () => fetchEnvironmentTimeline(filters),
    enabled: !!filters.period && !!filters.year,
    refetchOnWindowFocus: false,
  });

  const getColor = useGetColor();
  const timelineData = useMemo(() => {
    if (!data || data.data.length === 0) return [];
    if (typeof data === "string") return [];
    return data.data?.map((item) => ({
      date: dayjs.unix(item.timelineDate ?? Date.now()).format("MMM YYYY"),
      title: item.longDescription,
      link: item.link,
      description: item.shortDescription,
      id: item.id,
    }));
  }, [data]);

  if (isLoading) {
    return <Loader />;
  }

  if (isError) {
    return <EmptyState isError />;
  }

  // if (!data || data?.data?.length === 0) {
  //   return <EmptyState />;
  // }
  return (
    <div className="timeline-label">
      {timelineData?.map((item) => {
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
