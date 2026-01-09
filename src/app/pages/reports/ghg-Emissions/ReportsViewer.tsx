import { PageTitle } from "@/_metronic/layout/core";
import "@boldreports/javascript-reporting-controls/Content/v2.0/tailwind-light/bold.report-viewer.min.css";

import "@boldreports/javascript-reporting-controls/Scripts/v2.0/common/bold.reports.common.min";

import "@boldreports/javascript-reporting-controls/Scripts/v2.0/common/bold.reports.widgets.min";

import "@boldreports/javascript-reporting-controls/Scripts/v2.0/bold.report-viewer.min";
//Reports react base
import "@boldreports/react-reporting-components/Scripts/bold.reports.react.min";
import { useLocation, useParams } from "react-router-dom";
import { useAuth } from "@/app/modules/auth";

import { useIntl } from "react-intl";
const apiBaseUrl = import.meta.env.REACT_APP_API_URL;
const BASE_URL = import.meta.env.REACT_APP_API_BOLD_REPORTS_BASE_URL;
const REPORT_SERVICE_URL = import.meta.env
  .REACT_APP_API_BOLD_REPORTS_REPORT_SERVICE_URL;
const AUTH_TOKEN = import.meta.env.REACT_APP_API_BOLD_REPORTS_AUTH_TOKEN;
declare let BoldReportViewerComponent: any;
var viewerStyle = {
  height: "700px",
  width: "100%",
};
const breadcrumbs = [
  {
    title: "Reports List",
    path: "/reports",
    isSeparator: false,
    isActive: false,
  },
  {
    title: "",
    path: "",
    isSeparator: true,
    isActive: false,
  },
];
const ReportViewer = ({
  CategoryName,
  ReportName,
}: {
  CategoryName?: string;
  ReportName?: string;
}) => {
  const { name } = useParams();
  const { state } = useLocation();

  const intl = useIntl();

  const { currentUser } = useAuth();
  // console.log(name, state);
  const parameters = [
    {
      name: `apiUrl`,
      labels: ["apiUrl"],
      values: [apiBaseUrl],
      prompt: "Please select url",
      nullable: false,
    },
    {
      name: `tenantId`,
      labels: ["tenantId"],
      values: [currentUser?.tenantId],
      prompt: "Please Enter tenantId",
      nullable: false,
    },
    {
      name: `requestId`,
      labels: ["requestId"],
      values: [133],
      prompt: "Please Enter RequestId",
      nullable: false,
    },
    {
      name: `year`,
      labels: ["year"],
      values: [2025],
      prompt: "Please Enter RequestId",
      nullable: false,
    },
    {
      name: `Token`,
      labels: ["token"],
      values: [currentUser?.token],
      nullable: false,
    },
  ];
  return (
    <>
      <PageTitle breadcrumbs={breadcrumbs}>
        {intl.formatMessage({ id: "View Reports" })}
      </PageTitle>
      <div style={viewerStyle}>
        <BoldReportViewerComponent
          id="reportviewer-container"
          reportServiceUrl={REPORT_SERVICE_URL}
          reportServerUrl={
            currentUser?.boldReportsToken
              ? `${BASE_URL}site${currentUser.tenantId}`
              : `${BASE_URL}site1`
          }
          serviceAuthorizationToken={
            currentUser?.boldReportsToken
              ? "Bearer " + currentUser?.boldReportsToken
              : AUTH_TOKEN
          }
          // reportServerUrl={`${BASE_URL}site1`}
          // serviceAuthorizationToken={AUTH_TOKEN}
          reportPath={
            state
              ? `${(state as any)?.CategoryName}/${name}`
              : `${CategoryName}/${ReportName}`
          }
          parameters={parameters}
        ></BoldReportViewerComponent>
      </div>
    </>
  );
};

export default ReportViewer;
