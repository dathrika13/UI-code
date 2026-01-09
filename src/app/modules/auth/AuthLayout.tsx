/* eslint-disable jsx-a11y/anchor-is-valid */
import { useEffect, useState } from "react";
import { Outlet, Link, useLocation } from "react-router-dom";
import { toAbsoluteUrl } from "../../../_metronic/helpers";
import logo1 from "../../../../public/AIFramework.gif";
import logo2 from "../../../../public/media/images/icare.png";
import { useIntl } from "react-intl";

const AuthLayout = () => {
  const intl = useIntl();

  const navigation = useLocation();
  const [isLoading, setIsLoading] = useState(true);

  // Preload images and set up layout
  useEffect(() => {
    // Preload images
    const img1 = new Image();
    img1.src = logo1;
    const img2 = new Image();
    img2.src = logo2;

    // Set root element height
    const root = document.getElementById("root");
    if (root) {
      root.style.height = "100%";
    }

    // Small delay to ensure images are loaded
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 100);

    return () => {
      if (root) {
        root.style.height = "auto";
      }
      clearTimeout(timer);
    };
  }, []);

  if (isLoading) {
    return null; // Or return a loading spinner here
  }

  const isRegistrationPage =
    navigation?.pathname.split("/")[2] === "registration";
  const isAuthPage = navigation?.pathname.split("/")[1] === "auth";

  return (
    <div className="d-flex flex-column flex-lg-row flex-column-fluid h-100">
      {/* Left Side Panel */}
      {isRegistrationPage ? (
        <div
          className="d-none d-md-flex flex-lg-row-fluid w-lg-50 bgi-size-cover bgi-position-center order-1 order-lg-1"
          style={{ borderRight: "0.1px solid #d0cdcd" }}
        >
          <div className="d-flex flex-column flex-center py-15 px-5 px-md-15 w-100">
            <img
              className="mx-auto rounded"
              src={logo1}
              alt="Redwoods AI Framework"
              style={{ maxWidth: "44vw" }}
            />
          </div>
        </div>
      ) : (
        isAuthPage && (
          <div
            className="d-none d-md-flex flex-lg-row-fluid w-lg-50 bgi-size-cover bgi-position-center order-1 order-lg-1"
            style={{
              backgroundImage: `url(${toAbsoluteUrl("/media/misc/auth-bg.png")})`,
            }}
          >
            <div className="d-flex flex-column flex-center py-15 px-5 px-md-15 w-100">
              <img
                className="mx-auto w-275px w-md-50 w-xl-500px mb-10 mb-lg-20"
                src={logo2}
                alt="Redwoods Logo"
              />
              <h1 className="text-white fs-1qx fw-bolder text-center mb-7">
                {intl.formatMessage({ id: "HERO.TITLE" })}
              </h1>
              <div className="row">
                <div className="col-2"></div>
                <div className="col-8">
                  <div className="text-white fs-base text-center">
                    {intl.formatMessage({ id: "HERO.SUBTITLE" })}
                  </div>
                </div>
                <div className="col-2"></div>
              </div>
            </div>
          </div>
        )
      )}

      {/* Right Side Content */}
      <div className="d-flex flex-column flex-lg-row-fluid w-lg-50 p-10 order-2 order-lg-2">
        <div className="d-flex flex-column flex-lg-row-fluid">
          <div className="p-10">
            <Outlet />
          </div>
        </div>

        {/* Footer */}
        {!isRegistrationPage && (
          <div className="d-flex flex-center flex-wrap mb-0">
            <div className="d-flex fw-semibold text-primary fs-base mb-5">
              <a
                href="https://redwoods.ai/#/page/terms-of-services"
                className="px-5"
                target="_blank"
                rel="noreferrer"
              >
                {intl.formatMessage({ id: "FOOTER.TERMS" })}
              </a>
              <a
                href="https://redwoods.ai/#/page/pricing"
                className="px-5"
                target="_blank"
                rel="noreferrer"
              >
                {intl.formatMessage({ id: "FOOTER.PLANS" })}
              </a>
              <a
                href="https://calendly.com/redwoods_terra/30min?month"
                className="px-5"
                target="_blank"
                rel="noreferrer"
              >
                {intl.formatMessage({ id: "FOOTER.CONTACT" })}
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export { AuthLayout };
