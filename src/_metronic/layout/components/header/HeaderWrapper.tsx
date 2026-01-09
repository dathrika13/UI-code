/* eslint-disable react-hooks/exhaustive-deps */
import clsx from "clsx";
import { Link } from "react-router-dom";
import { KTIcon, toAbsoluteUrl } from "../../../helpers";
import { useLayout } from "../../core";
import { Header } from "./Header";
import { Navbar } from "./Navbar";
import { useAuth } from "@/app/modules/auth";
import { useContextService } from "@/app/hooks/useContextService";
import { usePermissions } from "@/app/hooks/usePermissions";
import { usePermissionsContext } from "@/app/context/permissions";
import { MAIN_MENU } from "../sidebar/sidebar-menu/menu";
import logo from "../../../../../public/media/logos/logo-light 2.png";

export function HeaderWrapper() {
  const { currentUser } = useAuth();
  const { config, classes } = useLayout();
  const { permissions } = usePermissionsContext();
  if (!config.app?.header?.display) {
    return null;
  }

  // const priorityRoutes = [
  //   { key: "HOME", path: "/dashboard/home" },
  //   { key: "ENVIRONMENT", path: "/dashboard/environment" },
  //   { key: "SOCIAL", path: "/dashboard/social" },
  //   { key: "GOV", path: "/dashboard/governance" },
  // ];

  // const firstAvailableRoute = priorityRoutes.find(
  //   (route) => route.key in permissions,
  // );

  const menus: any = MAIN_MENU(permissions, currentUser?.tenantId === 0).find(
    (ele) => ele.hidden == false,
  )?.to;
  // console.log(menus);

  return (
    <div id="kt_app_header" className="app-header">
      <div className="">
        {/* <div>
          {menus ? (
            <Link to={menus}>
              <img
                alt="Logo"
                src={toAbsoluteUrl("/media/logos/default.svg")}
                className="h-25px app-sidebar-logo-default theme-light-show m-4 mt-6"
              />
            </Link>
          ) : (
            <>
              <img
                alt="Logo"
                src={toAbsoluteUrl("/media/logos/default.svg")}
                className="h-25px app-sidebar-logo-default theme-light-show m-4 mt-6"
              />
            </>
          )}
        </div> */}
        <div className="">
          {currentUser?.logo ? (
            <div className="p-1 mx-2 d-flex justify-content-center align-item-center my-3">
              <img
                style={{ maxHeight: "40px", maxWidth: "140px", height: "auto" }}
                src={`data:image/jpeg;base64,${currentUser?.logo}`}
                alt=""
                className="mt-1"
              />
            </div>
          ) : (
            <div className="p-1 mx-2 d-flex justify-content-center align-item-center my-3">
              <img
                style={{ maxHeight: "40px", maxWidth: "140px", height: "auto" }}
                src={logo}
                alt=""
                className="mt-1"
              />
            </div>
          )}
        </div>
      </div>
      <div
        id="kt_app_header_container"
        className={clsx(
          "app-container",
          classes.headerContainer.join(" "),
          config.app?.header?.default?.containerClass,
        )}
      >
        {config.app.sidebar?.display && (
          <>
            <div
              className="d-flex align-items-center d-lg-none ms-n2"
              title="Show sidebar menu"
            >
              <div
                className="btn btn-icon btn-active-color-primary w-35px h-35px"
                id="kt_app_sidebar_mobile_toggle"
              >
                <KTIcon iconName="abstract-14" className=" fs-1" />
              </div>
              <div className="d-flex align-items-center flex-grow-1 flex-lg-grow-0">
                <Link to="/dashboard" className="d-lg-none">
                  {/* <img
                    alt="Logo"
                    src={toAbsoluteUrl("/media/logos/favicon.ico")}
                    className="h-30px"
                  /> */}
                </Link>
              </div>
            </div>
          </>
        )}

        {!(
          config.layoutType === "dark-sidebar" ||
          config.layoutType === "light-sidebar"
        ) && (
          <div className="d-flex align-items-center flex-grow-1 flex-lg-grow-0 me-lg-15 ">
            <Link to="/dashboard">
              {config.layoutType !== "dark-header" ? (
                <img
                  alt="Logo"
                  // src={toAbsoluteUrl("/media/logos/default.svg")}
                  className="h-20px h-lg-30px app-sidebar-logo-default"
                />
              ) : (
                <>
                  <img
                    alt="Logo"
                    // src={toAbsoluteUrl("/media/logos/default-dark.svg")}
                    className="h-20px h-lg-30px app-sidebar-logo-default theme-light-show"
                  />
                  <img
                    alt="Logo"
                    // src={toAbsoluteUrl("/media/logos/default-small-dark.svg")}
                    className="h-20px h-lg-30px app-sidebar-logo-default theme-dark-show"
                  />
                </>
              )}
            </Link>
          </div>
        )}

        <div
          id="kt_app_header_wrapper"
          className="d-flex align-items-stretch justify-content-end flex-lg-grow-1"
        >
          {config.app.header.default?.content === "menu" &&
            config.app.header.default.menu?.display && (
              <div
                className="app-header-menu app-header-mobile-drawer align-items-stretch"
                data-kt-drawer="true"
                data-kt-drawer-name="app-header-menu"
                data-kt-drawer-activate="{default: true, lg: false}"
                data-kt-drawer-overlay="true"
                data-kt-drawer-width="225px"
                data-kt-drawer-direction="end"
                data-kt-drawer-toggle="#kt_app_header_menu_toggle"
                data-kt-swapper="true"
                data-kt-swapper-mode="{default: 'append', lg: 'prepend'}"
                data-kt-swapper-parent="{default: '#kt_app_body', lg: '#kt_app_header_wrapper'}"
              >
                <Header />
              </div>
            )}

          <Navbar />
        </div>
      </div>
    </div>
  );
}
