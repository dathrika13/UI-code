import clsx from "clsx";
import { KTIcon } from "../../../helpers";
import { HeaderUserMenu } from "../../../partials";
import { useLayout } from "../../core";
import { Languages } from "../../../partials/layout/header-menus/Languages";
import { useLang } from "../../../i18n/Metronici18n";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/app/modules/auth";
import { useContextService } from "@/app/hooks/useContextService";
import axios from "axios";
import { size } from "valibot";

const itemClass = "ms-1 ms-md-4";
const btnClass =
  "btn btn-icon btn-custom btn-icon-muted btn-active-light btn-active-color-primary w-50px h-35px";
const userAvatarClass = "symbol-35px";
const btnIconClass = "fs-2";

const Navbar = () => {
  const { config } = useLayout();
  const { currentUser } = useAuth();
  const { data } = useContextService(currentUser?.userName);

  const { selectedLang: lang, languages } = useLang();

  const currentLanguage = useMemo(
    () =>
      languages?.find((x) => {
        return x.lang === lang;
      }),
    [lang, languages],
  );

  return (
    <div className="app-navbar flex-shrink-0">
      {/* <div className={clsx("app-navbar-item align-items-stretch", itemClass)}>
        <Search />
      </div> */}

      {/* <div className={clsx("app-navbar-item", itemClass)}>
        <div
          data-kt-menu-trigger="{default: 'click'}"
          data-kt-menu-attach="parent"
          data-kt-menu-placement="bottom-end"
          className={btnClass}
        >
          <KTIcon iconName="notification-bing" className={btnIconClass} />
        </div>
        <HeaderNotificationsMenu />
      </div> */}

      {/* <div className={clsx("app-navbar-item", itemClass)}>
        <div
          className={clsx("position-relative", btnClass)}
          id="kt_drawer_chat_toggle"
        >
          <KTIcon iconName="message-text-2" className={btnIconClass} />
          <span className="bullet bullet-dot bg-success h-6px w-6px position-absolute translate-middle top-0 start-50 animation-blink" />
        </div>
      </div> */}

      <div className={clsx("app-navbar-item", itemClass)}>
        <div
          data-kt-menu-trigger="{default: 'hover'}"
          data-kt-menu-attach="parent"
          data-kt-menu-placement="bottom-end"
          className={`${btnClass}`}
        >
          <img
            className="w-20px h-20px rounded-1"
            src={currentLanguage?.flag}
            alt="metronic"
          />
          <div
            style={{ padding: "10px", textAlign: "center", marginTop: "12px" }}
          >
            <p>{currentLanguage?.name}</p>
          </div>
        </div>
        <Languages />
      </div>
      {/* <ThemeModeSwitcher
          toggleBtnClass={clsx("btn-active-light-primary btn-custom")}
        /> */}

      <div className={clsx("app-navbar-item", itemClass)}>
        <div
          className={clsx("cursor-pointer symbol", userAvatarClass)}
          data-kt-menu-trigger="{default: 'hover'}"
          data-kt-menu-attach="parent"
          data-kt-menu-placement="bottom-end"
        >
          {data?.picture ? (
            <img
              style={{ maxHeight: "60px", maxWidth: "100px", height: "auto" }}
              src={`data:image/jpeg;base64,${data?.picture}`}
              alt=""
            />
          ) : (
            <div className="text-ml text-center text-xl-start text-capitalize">
              {data?.firstName && (
                <>
                  <strong className="fs-1">
                    {data.firstName.charAt(0).toUpperCase()}
                  </strong>
                  <strong className="fs-1">
                    {data.lastName.charAt(0).toUpperCase()}
                  </strong>
                </>
              )}
              {/* Additional content or fallback behavior can be added here */}
            </div>
          )}
        </div>
        <HeaderUserMenu />
      </div>

      {/* {config.app?.header?.default?.menu?.display && (
        <div
          className="app-navbar-item d-lg-none ms-2 me-n3"
          title="Show header menu"
        >
          <div
            className="btn btn-icon btn-active-color-primary w-35px h-35px"
            id="kt_app_header_menu_toggle"
          >
            <KTIcon iconName="text-align-left" className={btnIconClass} />
          </div>
        </div>
      )} */}
    </div>
  );
};

export { Navbar };
