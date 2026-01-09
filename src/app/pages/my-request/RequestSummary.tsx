import React from "react";
import Chart from "react-apexcharts";
import { useAuth } from "@/app/modules/auth";
import { useQuery } from "@tanstack/react-query";

import noRecordsImg from "/No Records Found.svg";
import { fetchRequestList } from "./api";
import { fetchRequestCategories } from "../projecttracker/api";
import { useIntl } from "react-intl";

function RequestsSummary() {
  const intl = useIntl();
  const { currentUser, setIsloader } = useAuth();

  //Fetch all requests
  const payload = {
    tenantid: currentUser?.tenantId,
    pageNo: -1,
    pageSize: 0,
  };
  const {
    data: requestData,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["requests-summary"],
    queryFn: () => fetchRequestList(payload),
    refetchOnWindowFocus: false,
    retry: 0,
  });

  const {
    data: reqCategoriesData,
    isLoading: categoriesLoading,
    isError: categoriesError,
    error: categoriesErrorInfo,
  } = useQuery({
    queryKey: ["request-categories", currentUser?.tenantId],
    queryFn: () => fetchRequestCategories(currentUser?.tenantId as number),
    enabled: !!currentUser?.tenantId,
    retry: 0,
  });

  React.useEffect(() => {
    setIsloader(isLoading);
  }, [isLoading, setIsloader]);

  if (isError) {
    return (
      <div className="text-center">
        <img src={noRecordsImg} alt="No Records" />
        <h3>{intl.formatMessage({ id: "No Requests Found" })}</h3>
      </div>
    );
  }

  const dynamicCategories: string[] =
    reqCategoriesData && Array.isArray(reqCategoriesData)
      ? reqCategoriesData.map((item: any) => item.categoryValue)
      : [];

  // Fallback categories if dynamic data is empty
  const fallbackCategories = ["Other"];

  // Use dynamic labels if available, otherwise use fallback
  const knownCategories = dynamicCategories.length
    ? dynamicCategories
    : fallbackCategories;

  console.log(requestData, "reqCategoriesData");

  //Calculate Completed (status == 100) and Pending (status < 100)
  const allRequests = requestData || [];

  const completedCount = allRequests.filter(
    (r: any) => +r.status === 100,
  ).length;
  const pendingCount = allRequests?.length - completedCount;

  //Donut chart for “Requests by Category”
  // const knownCategories = ["Risk Assessment", "Sustainability", "RFP", "Other"];
  // const categoryCounts: Record<string, number> = {};

  // allRequests.forEach((req: any) => {
  //   const cat = req.category || "Other";
  //   categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
  // });

  const categoryCounts: Record<string, number> = allRequests.reduce(
    (acc, item) => {
      const cat = item?.category || "Other";
      acc[cat] = (acc[cat] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );

  const apexSeries = knownCategories.map((cat) => categoryCounts[cat] ?? 0);

  const apexOptions = {
    labels: knownCategories,
    legend: {
      show: true,
      position: "bottom" as const,
    },
    colors: [
      "#00E396",
      "#FEB019",
      "#FF4560",
      "#775DD0", // Purple
      "#3F51B5", // Indigo
      "#546E7A", // Blue Gray
      "#D4526E", // Rose
      "#8D5B4C", // Brown
      "#F86624", // Orange
      "#008FFB",
      "#2E294E", // Dark Indigo
      "#1FAB89", // Teal
      "#9C27B0", // Deep Purple
      "#4CAF50", // Green
      "#FFC107", // Amber
      "#E91E63", // Pink
      "#607D8B", // Slate Gray
      "#00B8D9", // Sky Blue
      "#6A1B9A", // Deep Violet
      "#C62828", // Dark Red
    ],
  };

  return (
    <div className="card rounded">
      <div className="tab-content p-3 border rounded bg-light">
        <div className="row align-items-stretch">
          {/* Left side: Completed & Pending Cards */}
          <div className="col-md-6">
            <div className="row h-100">
              {/* Completed Requests */}
              <div className="col-md-6 mb-3 d-flex">
                <div className="card flex-fill p-4">
                  <h3 className="mt-4 mb-10 text-left px-4">
                    {intl.formatMessage({ id: "COMPLETED_REQUESTS" })}
                  </h3>
                  <h1 className="mb-2 text-center" style={{ fontSize: "6rem" }}>
                    {completedCount}
                  </h1>
                  <p className="text-muted text-center">
                    {intl.formatMessage({ id: "COMPLETED" })}
                  </p>
                </div>
              </div>
              {/* Pending Requests */}
              <div className="col-md-6 mb-3 d-flex">
                <div className="card flex-fill p-4">
                  <h3 className="mt-4 mb-10 text-left px-4">
                    {intl.formatMessage({ id: "PENDING_REQUESTS" })}
                  </h3>
                  <h1 className="mb-2 text-center" style={{ fontSize: "6rem" }}>
                    {pendingCount}
                  </h1>
                  <p className="text-muted text-center">
                    {intl.formatMessage({ id: "IN_PROGRESS" })}
                  </p>
                </div>
              </div>
            </div>
          </div>
          {/* Right side: Donut Chart of Requests by Category */}
          <div className="col-md-6 mb-3 d-flex">
            <div className="card flex-fill p-4">
              <h3 className="mt-4 mb-3 px-4">
                {intl.formatMessage({ id: "REQUESTS_BY_CATEGORY" })}
              </h3>
              <Chart
                options={apexOptions}
                series={apexSeries}
                type="donut"
                width="100%"
                height="250"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RequestsSummary;
