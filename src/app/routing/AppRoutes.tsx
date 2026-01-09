/**
 * High level router.
 *
 * Note: It's recommended to compose related routes in internal router
 * components (e.g: `src/app/modules/Auth/pages/AuthPage`, `src/app/BasePage`).
 */

import { FC, useMemo } from "react";
import {
  Routes,
  Route,
  HashRouter as Router,
  Navigate,
} from "react-router-dom";
import { PrivateRoutes } from "./PrivateRoutes";
import { ErrorsPage } from "../modules/errors/ErrorsPage";
import { Logout, AuthPage, useAuth } from "../modules/auth";
import { App } from "../App";
import {
  PermissionsProvider,
  usePermissionsContext,
} from "../context/permissions";
import MyChatBot from "../ChatBoat";
import { Loader } from "../components/Loader";
import { MAIN_MENU } from "@/_metronic/layout/components/sidebar/sidebar-menu/menu";

/**
 * Base URL of the website.
 *
 * @see https://facebook.github.io/create-react-app/docs/using-the-public-folder
 */
const { PUBLIC_URL } = import.meta.env;
// const ceibaSupplierUser = [
//   "tweadmin",
//   "twgadmin",
//   "cbrandsadmin",
//   "galloadmin",
//   "dvwpadmin",
// ];

const AppRoutes: FC = () => {
  const { currentUser } = useAuth();
  // const { permissions } = usePermissionsContext();
  // const menuItem = MAIN_MENU(permissions ,currentUser?.tenantId === 0);
  // console.log(menuItem)
  return (
    <PermissionsProvider>
      <Router>
        {currentUser?.tenantId && <MyChatBot />}
        <Routes>
          <Route element={<App />}>
            <Route path="logout" element={<Logout />} />
            {currentUser ? (
              <>
                <Route path="/*" element={<PrivateRoutes />} />
                <Route index element={<Navigate to="/auth" />} />
              </>
            ) : (
              <>
                <Route path="auth/*" element={<AuthPage />} />
                <Route path="*" element={<Navigate to="/auth" />} />
              </>
            )}
            <Route path="error/*" element={<ErrorsPage />} />
          </Route>
        </Routes>
      </Router>
    </PermissionsProvider>
  );
};

export { AppRoutes };
