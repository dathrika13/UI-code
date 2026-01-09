import { useContextService } from "@/app/hooks/useContextService";
import MetricsAndRecomedationsSupplier from "@/app/modules/apps/suppliers/MetricsAndRecomedationsSupplier";
import { useAuth } from "@/app/modules/auth";
import React, { useMemo, useState } from "react";
import { useParams } from "react-router-dom";

const AutoFilledAssessmentsWithGroup = ({
  requestId,
}: {
  requestId?: number;
}) => {
  const { currentUser } = useAuth();
  const { id } = useParams();
  const { data: UserDetails } = useContextService(currentUser?.userName);
  const PARAMS = useMemo(() => {
    return {
      id: currentUser?.tenantId,
      displayName: UserDetails?.companyName,
      requestId: id || requestId,
      year: 2025,
    };
  }, [UserDetails?.companyName, currentUser?.tenantId, id, requestId]);
  console.log(id, "search control", PARAMS, requestId);
  const [showMetrics, setShowMetrics] = useState<boolean>(false);
  return (
    <div>
      <MetricsAndRecomedationsSupplier
        metricsInfo={{ ...PARAMS }}
        setShowMetrics={setShowMetrics}
      />
    </div>
  );
};

export default AutoFilledAssessmentsWithGroup;
