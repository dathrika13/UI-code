import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader } from "../../components/Loader";
import { getDashboardHomeRecommendations } from "./apis";
import { EmptyState } from "@/app/components/Error";
import { useIntl } from "react-intl";

export const Recommendations = ({
  filters,
}: {
  filters: BaseDashboardFilters;
}) => {
  const intl = useIntl();
  const {
    isError: isgetrecerror,
    isLoading: getrecload,
    data: getrecdata,
  } = useQuery({
    queryKey: ["get-recommendations-data", filters],
    queryFn: () => getDashboardHomeRecommendations(filters),
    enabled: !!filters.period && !!filters.year,
    refetchOnWindowFocus: false,
  });
  if (getrecload) {
    return <Loader icon={false} />;
  }

  if (isgetrecerror) {
    return <EmptyState isError />;
  }
  // if (!getrecdata || getrecdata.data.length === 0) {
  //   return <EmptyState />;
  // }

  return (
    <div className="row">
      {getrecdata?.data?.map((recommendation, index) => {
        return (
          <React.Fragment key={index}>
            <div
              key={index}
              className="d-flex justify-content-between w-100 align-items-center "
            >
              <div className="mw-75">
                <p className="fs-4 fw-bold">
                  {recommendation.shortDescription}
                </p>
                <p className="text-muted">{recommendation.longDescription}</p>
              </div>
              <button className="btn btn-success fs-5 fs-bold rounded-pill mx-4">
                {intl.formatMessage({ id: " Take Action " })}
              </button>
            </div>
            <div className="separator my-4" />
          </React.Fragment>
        );
      })}
    </div>
  );
};
