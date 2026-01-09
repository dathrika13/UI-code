import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import { I18nProvider } from "../_metronic/i18n/i18nProvider";
import { LayoutProvider, LayoutSplashScreen } from "../_metronic/layout/core";
import { MasterInit } from "../_metronic/layout/MasterInit";
import { AuthInit } from "./modules/auth";
import { ThemeModeProvider } from "../_metronic/partials";

import "./app.css";
import "./components/surveyjs";
import { DashboardFilterProvider } from "./pages/dashboard/dashboardFilterContext";

const App = () => {
  return (
    <Suspense fallback={<LayoutSplashScreen />}>
      <AuthInit>
        <DashboardFilterProvider>
          <I18nProvider>
            <LayoutProvider>
              <ThemeModeProvider>
                <Outlet />
                <MasterInit />
              </ThemeModeProvider>
            </LayoutProvider>
          </I18nProvider>
        </DashboardFilterProvider>
      </AuthInit>
    </Suspense>
  );
};

export { App };
