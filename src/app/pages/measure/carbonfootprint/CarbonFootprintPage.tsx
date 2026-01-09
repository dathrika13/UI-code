import { Route, Routes, Outlet, Navigate } from "react-router-dom";
import { PageLink, PageTitle } from "../../../../_metronic/layout/core";
import { Vertical } from "./components/Vertical";
import { useIntl } from "react-intl";

const carbonFootprintBreadCrumbs: Array<PageLink> = [
  {
    title: "Measure",
    path: "/measure/carbonfootprint/home",
    isSeparator: false,
    isActive: false,
  },
];

const CarbonFootprintPage = () => {
  const intl = useIntl();

  return (
    <Routes>
      <Route element={<Outlet />}>
        <Route
          path="home"
          element={
            <>
              <PageTitle breadcrumbs={carbonFootprintBreadCrumbs}>
                {intl.formatMessage({ id: "Carbon Footprint" })}
              </PageTitle>
              <Vertical />
            </>
          }
        />
        <Route
          index
          element={<Navigate to="/measure/carbonfootprint/home" />}
        />
      </Route>
    </Routes>
  );
};

export default CarbonFootprintPage;
