import { useQuery } from "@tanstack/react-query";
import { fetchArea } from "../api";
import { Loader } from "../../../components/Loader";
import { AREA } from "../types";
import { Fragment } from "react";
import { EmissionBar } from "./EmissionBar";
import { EmptyState } from "@/app/components/Error";

export const EachAreaProgress = ({
  filters,
}: {
  filters: BaseDashboardFilters;
}) => {
  const areaResult = useQuery({
    queryKey: ["environment-area", filters],
    queryFn: () => fetchArea(filters),
    enabled: Boolean(filters.period && filters.year),
    refetchOnWindowFocus: false,
  });

  console.log(filters);

  return (
    <div className="row h-100">
      {areaResult.isLoading && <Loader icon={false} />}
      {areaResult.isError && <EmptyState isError />}
      {/* {areaResult.data?.data.length === 0 && <EmptyState />} */}
      {areaResult?.data && (
        <div className="row">
          {areaResult?.data?.data?.map((d: AREA) => {
            return (
              <div className="col-6">
                <Fragment key={d.category}>
                  <EmissionBar title={d.category} value={d.value} />
                </Fragment>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
