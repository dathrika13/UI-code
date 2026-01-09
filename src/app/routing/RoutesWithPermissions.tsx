import { lazy, useMemo } from "react";
import { UnderConstruction } from "../modules/errors/components/Building";
import { CommunityPage } from "../pages/community";
import { WhatIfPage } from "../pages/whatif";
import { Navigate } from "react-router-dom";
import { usePermissionsContext } from "../context/permissions";
import InviteSupplier from "../modules/apps/suppliers/inviteSupplier";
import { Capacitor } from "@capacitor/core";
import { useAuth } from "../modules/auth";
import { current } from "immer";
const GlobalSearchAndAsk = lazy(() => import("../pages/globalSearchAndAsk"));
const Dashboard = lazy(() => import("../pages/dashboard/index"));
const ReportsPage = lazy(() => import("../pages/reports/index"));
const ImportExport = lazy(() => import("../pages/import-export"));
const Suppliers = lazy(() => import("../modules/apps/suppliers"));
const MyClientsPage = lazy(() => import("../pages/myclient"));
const InsightsPage = lazy(() => import("../pages/insights"));
const ProjectTrackerPage = lazy(() => import("../pages/projecttracker/index"));
const Recomandation = lazy(() => import("../pages/recommendations/recommend"));
const IncidentsPage = lazy(() => import("../pages/incidents"));
const SupplierPage = lazy(() => import("../pages/supplier"));
const RegulatoryFramework = lazy(() => import("../pages/regulatory-framework"));
const MyESGData = lazy(() => import("../pages/esg-data/MyEsgMain"));
const Setup = lazy(() => import("../pages/setup"));
const Measure = lazy(() => import("../pages/measure"));
const UsersPage = lazy(() => import("../pages/users-management"));
const inviteSupplier = lazy(
  () => import("../modules/apps/suppliers/inviteSupplier"),
);
const MyOrganization = lazy(
  () => import("../modules/apps/suppliers/myOrganization"),
);
const MyMetrics = lazy(() => import("../pages/supplier/MyMetrics"));
const KpiMetrics = lazy(() => import("../pages/kpi-metrics"));
const History = lazy(() => import("../components/history"));
const request = lazy(() => import("../pages/my-request/request"));

export const useRoutes = () => {
  const isMobile = Capacitor.getPlatform() !== "web";
  const { permissions } = usePermissionsContext();
  const availableScreens = useMemo(
    () => Object.keys(permissions),
    [permissions],
  );
  const isDashboardVisible = useMemo(() => {
    const screens = ["HOME", "DASHBOARDS", "ENVIRONMENT", "SOCIAL"];
    const _isAllowed = screens.some((screen) =>
      availableScreens.includes(screen),
    );

    return _isAllowed;
  }, [availableScreens]);

  const isSupplierVisible = useMemo(() => {
    const supplierScreenNames = [
      "FORMDESIGNER",
      "USERMANAGEMENT",
      "DOCUMENTREPOSITORY",
      "MYCUSTOMERS",
      "NOTIFICATIONS",
      "CUSTOMERS",
    ];
    const _isAllowed = supplierScreenNames.some((screen) =>
      availableScreens.includes(screen),
    );

    return _isAllowed;
  }, [availableScreens]);
  const { currentUser } = useAuth();

  return [
    {
      path: "dashboard/*",
      route: Dashboard,
      visible: availableScreens.includes("DASHBOARDS"),
    },
    {
      path: "search/*",
      route: GlobalSearchAndAsk,
      visible: availableScreens.includes("AIDASHBOARDS"),
    },
    {
      path: "insights",
      route: InsightsPage,
      visible: availableScreens.includes("INSIGHTS"),
    },
    {
      path: "project-tracker/*",
      route: ProjectTrackerPage,
      visible: availableScreens.includes("PROJECTTRACKER"),
    },
    {
      path: "recommendations/*",
      route: Recomandation,
      visible: availableScreens.includes("RECOMMENDATIONS"),
    },
    {
      path: "tenant/suppliers/*",
      route: Suppliers,
      visible: availableScreens.includes("SUPPLIERS"),
    },
    {
      path: "metrics/*",
      route: KpiMetrics,
      visible: availableScreens.includes("METRICS"),
    },
    { path: "history/*", route: History, visible: true },
    {
      path: "my-request/*",
      route: request,
      visible: availableScreens.includes("MYREQUEST"),
    },
    {
      path: "my-assessment/*",
      route: SupplierPage,
      visible: availableScreens.includes("MYASSESSMENTS"),
    },
    {
      path: "esg-data/*",
      route: MyESGData,
      visible: availableScreens.includes("MYESGDATA"),
    },
    {
      path: "invite-supplier",
      route: inviteSupplier,
      visible: availableScreens.includes("SUPPLIERS"),
    },
    {
      path: "tenant/suppliers/invite-supplier",
      route: InviteSupplier,
      visible: availableScreens.includes("SUPPLIERS"),
    },
    {
      path: "incidents/incidents-management-list/*",
      route: IncidentsPage,
      visible: true,
    },
    {
      path: "regulatory-framework/*",
      route: RegulatoryFramework,
      visible: true,
    },
    { path: "certification", route: UnderConstruction, visible: true },
    { path: "community", route: CommunityPage, visible: true },
    {
      path: "reports/*",
      route: ReportsPage,
      visible: availableScreens.includes("REPORTS"),
    },
    { path: "what-if-analysis/*", route: WhatIfPage, visible: true },
    // { path: "my-assessment/*", route: SupplierPage, visible: true },
    {
      path: "setup/*",
      route: Setup,
      visible: availableScreens.includes("SETUP"),
    },
    {
      path: "measure/*",
      route: Measure,
      visible: availableScreens.includes("MEASURE"),
    },
    {
      path: "my-clients/*",
      route: MyClientsPage,
      visible: availableScreens.includes("MYCLIENTS"),
    },

    { path: "*", route: Navigate, props: { to: "/error/404" }, visible: true },
  ];
};

/**
 *
 * Missing - folderList - FolderListss
 * Missing - setup/calculator - CalculatorList
 * Missing - measure/carbonfootprint - CarbonFootprintPage
 * Missing - supplier/* - SupplierPage
 * Missing - reports/ghg-emissions - GHGEmissions
 * Missing - /esg-score-calculator - EsgScoreCalculator
 * Missing - /projecttracker/add-new-project - NewProject
 * Missing - /projecttracker/edit-project - NewProject
 */
