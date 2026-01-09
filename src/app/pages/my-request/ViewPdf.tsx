import { PageTitle } from "@/_metronic/layout/core";
import reports from "/ACME BRSR Report.pdf";
import { useIntl } from "react-intl";
const PDFViewer = () => {
  const intl = useIntl();
  const breadcrumbs = [
    {
      title: intl.formatMessage({ id: "Reports List" }),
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
  return (
    <div>
      <PageTitle breadcrumbs={breadcrumbs}>
        {intl.formatMessage({ id: "Reports pdf" })}
      </PageTitle>
      <iframe
        src={reports}
        width="100%"
        height="500px"
        title="ACME BRSR Report.pdf"
      />
    </div>
  );
};
export default PDFViewer;
