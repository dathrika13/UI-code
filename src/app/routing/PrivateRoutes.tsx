import {
  Route,
  Routes,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { MasterLayout } from "../../_metronic/layout/MasterLayout";
import { SuspensedView } from "../components/SuspenseView";
import FoldersList from "../modules/documentRepository/FoldersList";
import { useRoutes } from "./RoutesWithPermissions";
import { useAuth } from "../modules/auth";
import { useEffect, useRef } from "react";
import { usePermissionsContext } from "../context/permissions";
import { MAIN_MENU } from "@/_metronic/layout/components/sidebar/sidebar-menu/menu";
import toast from "react-hot-toast";
import { useIntl } from "react-intl";

const screenToPath = {
  MYESGDATA: "/esg-data",
  MYCUSTOMERS: "/my-customers",
  MYASSESSMENTS: "/my-assessment",
  DASHBOARDS: "/dashboard",
  HOME: "/dashboard/home",
  ENVIRONMENT: "/dashboard/environment",
  SOCIAL: "/dashboard/social",
  GOVERNANCE: "/dashboard/governance",
  AIDASHBOARDS: "/search",
  INSIGHTS: "/insights",
  RECOMMENDATIONS: "/recommendations",
  SUPPLIERS: "/tenant/suppliers",
  MYCLIENTS: "/my-clients",
  MYREQUEST: "/my-request",
  METRICS: "/metrics",
  PROJECTTRACKER: "/project-tracker",
  REPORTS: "/reports",
  MEASURE: "/measure",
  MEASUREENV: "/measure/environmental",
  GHGCALCSCOPEGEN: "/measure/environmental/generic",
  GHGCALCSCOPE1: "/measure/environmental/scope1",
  GHGCALCSCOPE2: "/measure/environmental/scope2",
  GHGCALCSCOPE3: "/measure/environmental/scope3",
  MEASURESOC: "/measure/social",
  MEASURESOCHS: "/measure/social/healthSafety",
  MEASURESOCGE: "/measure/social/genderEquality",
  MEASUREGOV: "/measure/social/governance",
  SETUP: "/setup",
  USERMANAGEMENT: "/setup/user-management/list",
  MYORG: "/setup/my-organization",
  IMPEXP: "/setup/import-export",
  DOCUMENTREPOSITORY: "/setup/documents",
  ASSESSMENTS: "/setup/assessments/list",
  FORMDESIGNER: "/setup/form",
  NOTIFICATIONS: "/setup/notifications/list",
  ORGHIERARCHY: "/setup/organisation/hierarchy",
  WORKFLOWS: "/setup/bpmncomponent",
  RWADMIN: "/setup/others",
  CUSTOMERS: "/setup/tenant/customers",
  FILEATTACH: "/setup/attachments",
  SENDEMAILS: "/setup/send-email",
};

const PrivateRoutes = () => {
  const { currentUser } = useAuth();
  const location = useLocation();
  const routesToRender = useRoutes();
  const { permissions } = usePermissionsContext();
  const navigate = useNavigate();
  const intl = useIntl();

  const previousPathRef = useRef(location.pathname); // Store previous path
  // Get available screens from permissions
  const availableScreens = Object.keys(permissions);
  const currentPath = location.pathname.split("/")[1]?.toLowerCase();
  // Find the screen key in screenToPath that matches the current path
  const matchedScreenKey = Object.keys(screenToPath).find((key) =>
    screenToPath[key].toLowerCase().includes(currentPath),
  );
  useEffect(() => {
    if (!matchedScreenKey) {
      previousPathRef.current = location.pathname; // Update previous path if route is valid
    }
  }, [location.pathname]);
  useEffect(() => {
    const redirectUrl = localStorage.getItem("redirectUrl");
    if (redirectUrl) {
      localStorage.removeItem("redirectUrl"); // Remove the stored URL after redirecting
      window.location.href = decodeURIComponent(redirectUrl);
    }
  }, []);
  // If the current path is mapped but the user lacks permission, show an error & keep them on the same page
  if (matchedScreenKey && !availableScreens.includes(matchedScreenKey)) {
    toast.error(intl.formatMessage({ id: "Access Denied" }));
    navigate(previousPathRef.current, { replace: true });
    return null;
  }
  const menus = MAIN_MENU(permissions, currentUser?.tenantId === 0).find(
    (ele) => ele.hidden == false,
  )?.to;
  return (
    <Routes>
      <Route element={<MasterLayout />}>
        {/* Redirect to Dashboard after success login/registartion */}
        <Route path="auth/*" element={<Navigate to={`${menus}`} />} />
        {/* Pages */}
        {routesToRender.map((_route, finalPermissions) => {
          return _route.visible ? (
            <Route
              path={_route.path}
              key={_route.path}
              element={
                <SuspensedView>
                  {/*  eslint-disable-next-line react/jsx-pascal-case */}
                  <_route.route {...(_route.props! && { ..._route.props })} />
                </SuspensedView>
              }
            />
          ) : null;
        })}
        <Route
          path="/foldersList"
          element={
            <SuspensedView>
              <FoldersList />
            </SuspensedView>
          }
        />

        <Route path="*" element={<Navigate to="/error/404" />} />
      </Route>
    </Routes>
  );
};

export { PrivateRoutes };
