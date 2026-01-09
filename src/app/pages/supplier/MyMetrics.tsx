import { useKpiTableData } from "@/app/modules/apps/suppliers/api";
import { useAuth } from "@/app/modules/auth";
import { ProgressEmissionBar } from "@/app/modules/environment/components/ProgressEmissionBar";
import clsx from "clsx";
import React, { useEffect, useMemo, useState } from "react";
import { Button } from "react-bootstrap";
import { useGetCUstomerDetails } from "../Organisation-setup/api/api";
import MetricsAndRecomedationsSupplier from "@/app/modules/apps/suppliers/MetricsAndRecomedationsSupplier";
import { KTCard } from "@/_metronic/helpers";
import BerlinPackagingLogo from "@/assets/logo/Berlin_Packaging_Logo.png";
import { IoTvSharp } from "react-icons/io5";

const MyMetrics = () => {
  const allResponse = false;
  const { currentUser, setIsloader } = useAuth();
  const [showMetrics, setShowMetrics] = useState<boolean>(false);
  const [metricsInfo, setMetricsInfo] = useState<any>(null);
  const { data: dataKpi, isPending } = useKpiTableData(
    allResponse,
    true,
    currentUser?.tenantId,
  );
  const { data: supplierData } = useGetCUstomerDetails(currentUser?.tenantId);
  const percentage = useMemo(() => {
    if (!dataKpi) {
      return "";
    }
    const metricswithdata = dataKpi?.kpis?.filter(
      (item) => item.value[2023] !== null && item.kpiId > 79,
    );
    const percent = Math.ceil((metricswithdata?.length / 38) * 100);
    return percent;
  }, [dataKpi]);

  useEffect(() => {
    setIsloader(isPending);
    setMetricsInfo(supplierData?.data[0]);
  }, [isPending, setIsloader, supplierData]);
  return (
    <>
      {!isPending && !showMetrics && (
        <div className="mb-3 text-left">
          <h1 className="fw-bold">Welcome!</h1>
          <p className="fs-1 mt-6">
            <i>
              Click on “Continue” to Review &amp; Complete the Sustainability
              Assessment
            </i>
          </p>
        </div>
      )}
      {!isPending && !showMetrics && (
        <div key={10000} className="card col-12 col-md-5 mx-auto p-4 my-8">
          <div className="d-flex w-100 pt-2 align-items-center justify-content-between">
            <div>
              <h3>Metrics Data</h3>
            </div>
            <div
              className={clsx(
                "text-black ms-auto bg-secondary p-2 fs-8 rounded-pill",
                //   assessment.dueColor
              )}
              style={{ width: "max-content" }}
            >
              Due Date: {lastDayOfCurrentMonth()}
            </div>
          </div>

          <div className="d-flex w-100 mt-7 align-items-center justify-content-between">
            <div>
              <img
                // src={`data:image/jpeg;base64,${currentUser?.logo}`}
                src={BerlinPackagingLogo}
                alt="company logo"
                style={{ height: "110px", width: "180px" }}
              />
            </div>
            <div style={{ width: "45%" }}>
              <ProgressEmissionBar
                title={`Status`}
                value={percentage ? percentage : 0}
                color="#4CAF50"
              />
            </div>
          </div>
          {/* {assessment.redwoods && ( */}
          <div className="d-flex align-items-center">
            <div className="w-50 ms-auto d-flex align-items-center ">
              <Button
                onClick={() => setShowMetrics(true)}
                size="sm"
                className="ms-auto fs-4"
                variant="primary"
              >
                Continue
              </Button>
            </div>
          </div>
          {/* )} */}
        </div>
      )}

      {showMetrics && (
        <KTCard>
          <MetricsAndRecomedationsSupplier
            metricsInfo={metricsInfo}
            setShowMetrics={setShowMetrics}
          />
        </KTCard>
      )}
    </>
  );
};

export default MyMetrics;
function lastDayOfCurrentMonth(): string {
  const today = new Date();
  const firstDayNextMonth = new Date(
    today.getFullYear(),
    today.getMonth() + 1,
    1,
  );
  const lastDay = new Date(firstDayNextMonth.getTime() - 1);
  const day = String(lastDay.getDate()).padStart(2, "0");
  const month = String(lastDay.getMonth() + 1).padStart(2, "0");
  const year = lastDay.getFullYear();

  return `${month}/${day}/${year}`;
}
