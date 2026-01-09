import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import dayjs from "dayjs";
import { Loader } from "../../components/Loader";
import { getDashboardHomeTimeline } from "./apis";
import clsx from "clsx";
import { useGetColor } from "../../hooks/useGetColor";
import { EmptyState } from "@/app/components/Error";

export const HomeTimeline = ({
  filters,
}: {
  filters: BaseDashboardFilters;
}) => {
  const {
    data: homtim,
    isLoading: homtimlod,
    isError: ishomtim,
  } = useQuery({
    queryKey: ["home-timeline", filters],
    queryFn: () => getDashboardHomeTimeline(filters),
    enabled: !!filters.period && !!filters.year,
    refetchOnWindowFocus: false,
  });

  const getColor = useGetColor();

  const timelineData = useMemo(() => {
    if (!homtim) return [];
    if (typeof homtim === "string") {
      return [];
    }

    return homtim.data?.map((item) => ({
      date: dayjs.unix(item.timelineDate ?? Date.now()).format("MMM YYYY"),
      title: item.longDescription,
      link: item.link,
      description: item.shortDescription,
      id: item.id,
    }));
  }, [homtim]);

  if (homtimlod) {
    return <Loader />;
  }

  if (ishomtim) {
    return <EmptyState isError />;
  }
  // if (!homtim || homtim.data.length === 0) {
  //   return <EmptyState />;
  // }
  return (
    <div className="timeline-label">
      {timelineData.reverse().map((item) => {
        return (
          <div key={item?.id} className="timeline-item">
            {/* begin::Label */}
            <div className="timeline-label text-break fw-bold text-gray-800 fs-6">
              {item?.date}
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
                <span className="fw-bold text-gray-800">{item?.title}</span>
                <p className="d-block text-truncate fs-8 fw-bold text-muted">
                  {item?.description}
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
