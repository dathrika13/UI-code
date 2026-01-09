import { useQuery } from "@tanstack/react-query";
import { getDashboardTopEmissionSuppliers } from "./apis";
import { Loader } from "../../components/Loader";
import React from "react";
import { EmptyState } from "@/app/components/Error";

export const TopEmissions = ({
  filters,
}: {
  filters: BaseDashboardFilters;
}) => {
  const {
    data: suplierdata,
    isLoading: suplierdataloading,
    isError: issuplierdataError,
  } = useQuery({
    queryKey: ["suppliers", "top", filters],
    queryFn: () => getDashboardTopEmissionSuppliers(filters),
    enabled: !!filters.period && !!filters.year,
    refetchOnWindowFocus: false,
  });

  if (suplierdataloading) {
    return <Loader />;
  }

  if (issuplierdataError) {
    return <EmptyState isError />;
  }

  // if (suplierdata?.data.length === 0) {
  //   return <EmptyState />;
  // }
  // if (!Array.isArray(suplierdata?.data) || suplierdata.data.length === 0) {
  //   return <EmptyState />;
  // }

  return (
    <>
      {suplierdata?.data?.map((supplier, index) => {
        const isLast = index === suplierdata.data.length - 1;
        return (
          <React.Fragment key={index}>
            <div className="px-4">
              <div className="d-flex fs-4 align-items-center ">
                <div
                  style={{ width: 70, height: 70, backgroundColor: "#F5F8FA" }}
                  className="d-flex align-items-center justify-content-center rounded-circle border me-4"
                >
                  <div
                    style={{
                      width: 60,
                      height: 60,
                      borderRadius: 31,
                      backgroundImage: `url(${supplier.logo})`,
                      backgroundPosition: "center",
                      backgroundRepeat: "no-repeat",
                      backgroundSize: "cover",
                      position: "relative",
                    }}
                  />
                </div>
                <div>
                  <p className="fw-bold">{supplier?.supplierName}</p>
                  <p className="fw-bold text-muted fs-7">
                    {supplier?.description}
                  </p>
                </div>
              </div>
            </div>
            {!isLast && <div className="separator my-4" />}
          </React.Fragment>
        );
      })}
    </>
  );
};
