import { Route, Routes } from "react-router-dom";
import { PageTitle } from "../../../_metronic/layout/core";
import { ConnectorsList } from "./components/ConnectorsList";
import { UnderConstruction } from "../../modules/errors/components/Building";
import { useIntl } from "react-intl";

const ConnectorsPage = () => {
  const intl = useIntl();

  return (
    <Routes>
      <Route
        index
        element={
          <>
            <PageTitle
              breadcrumbs={[
                {
                  title: intl.formatMessage({ id: "Setup" }),
                  path: "/setup",
                  isSeparator: false,
                  isActive: false,
                },
              ]}
            >
              {intl.formatMessage({ id: "Connectors" })}
            </PageTitle>
            <ConnectorsList />
          </>
        }
      />
      <Route path="new" element={<UnderConstruction />} />
    </Routes>
  );
};

export default ConnectorsPage;
