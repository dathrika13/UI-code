import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { SuspensedView } from "../../components/SuspenseView";
import { lazy, useEffect, useMemo, useState } from "react";
import DashboardWrapper from "./DashboardWrapper";
import { useDashboardFilter } from "./dashboardFilterContext";
import { MAIN_MENU } from "@/_metronic/layout/components/sidebar/sidebar-menu/menu";
import { usePermissionsContext } from "@/app/context/permissions";
import { useAuth } from "@/app/modules/auth";

interface LocationState {
  filters?: BaseDashboardFilters;
}

const Dashboard = () => {
  const location = useLocation() as { state?: LocationState };
  const EnvironmentPage = lazy(() => import("../../modules/environment"));
  const SocialPage = lazy(() => import("../social"));
  const GovernancePage = lazy(() => import("../governance"));
  const { allFilterValues, setAllFilterValues } = useDashboardFilter();
  const { permissions } = usePermissionsContext();
  const { currentUser } = useAuth();

  // const initialFilterState: BaseDashboardFilters = {
  //   month: "",
  //   period: "Y",
  //   year: "",
  //   quarter: "",
  // };

  // // const [allFilterValues, setAllFilterValues] =
  // //   useState<BaseDashboardFilters>(initialFilterState);

  // const [allFilterValues, setAllFilterValues] = useState<BaseDashboardFilters>(
  //   location.state?.filters || initialFilterState,
  // );

  useEffect(() => {
    if (location.state?.filters) {
      // setAllFilterValues(location.state.filters); // Retain previous filter values
    }
  }, [location.state]);

  const priorityRoutes = [
    { key: "HOME", path: "/dashboard/home" },
    { key: "ENVIRONMENT", path: "/dashboard/environment" },
    { key: "SOCIAL", path: "/dashboard/social" },
    { key: "GOV", path: "/dashboard/governance" },
  ];

  const firstAvailableRoute = priorityRoutes.find(
    (route) => route.key in permissions,
  );

  return (
    <Routes>
      <Route
        path="home"
        element={
          <DashboardWrapper
          // allFilterValues={allFilterValues}
          // setAllFilterValues={setAllFilterValues}
          />
        }
      />
      <Route
        path="environment"
        element={
          <SuspensedView>
            <EnvironmentPage
            // allFilterValues={allFilterValues}
            // setAllFilterValues={setAllFilterValues}
            />
          </SuspensedView>
        }
      />
      <Route
        path="social"
        element={
          <SuspensedView>
            <SocialPage
            // allFilterValues={allFilterValues}
            // setAllFilterValues={setAllFilterValues}
            />
          </SuspensedView>
        }
      />
      <Route
        path="governance"
        element={
          <SuspensedView>
            <GovernancePage
            // allFilterValues={allFilterValues}
            // setAllFilterValues={setAllFilterValues}
            />
          </SuspensedView>
        }
      />
      <Route index element={<Navigate to={`${firstAvailableRoute?.path}`} />} />
    </Routes>
  );
};

export default Dashboard;
