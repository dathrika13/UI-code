import { useIntl } from "react-intl";
import { PageTitle } from "../../../_metronic/layout/core";
import { SendAssessment } from "./SendAssessment";

const CreateSupplier = () => {
  const intl = useIntl();
  return (
    <>
      <PageTitle
        breadcrumbs={[
          {
            title: intl.formatMessage({ id: "Supplier Assessment" }),
            path: "/supplier",
            isActive: false,
            isSeparator: false,
          },
        ]}
      >
        {intl.formatMessage({
          id: "New Supplier",
        })}
      </PageTitle>
      <SendAssessment />
    </>
  );
};

export default CreateSupplier;
