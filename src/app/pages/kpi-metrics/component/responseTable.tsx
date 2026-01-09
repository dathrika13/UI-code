import MetricsAndRecomedationsSupplier from "@/app/modules/apps/suppliers/MetricsAndRecomedationsSupplier";
import { useState } from "react";

export function ResponseTable() {
  const [showMetrics, setShowMetrics] = useState<boolean>(false);

  return (
    <>
      <MetricsAndRecomedationsSupplier
        allResponse={true}
        setShowMetrics={setShowMetrics}
      />
    </>
  );
}
