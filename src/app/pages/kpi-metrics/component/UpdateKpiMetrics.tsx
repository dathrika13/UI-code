import { PageTitle } from "@/_metronic/layout/core";
import React from "react";
import { FormattedMessage } from "react-intl";

const UpdateKpiMetrics = () => {
  return (
    <div>
      <PageTitle
        breadcrumbs={[
          {
            title: "Metric List",
            path: "/metrics/list",
            isActive: false,
            isSeparator: true,
          },
        ]}
      >
        <FormattedMessage id="Update_Metri" />
        {/* Update Metric */}
      </PageTitle>
    </div>
  );
};

export default UpdateKpiMetrics;
