import clsx from "clsx";
import { Link } from "react-router-dom";
import { useLayout } from "../../../core";
import { usePageData } from "../../../core/PageData";
import { IoMdArrowRoundBack } from "react-icons/io";

const PageTitle = () => {
  const { pageTitle, pageDescription, pageBreadcrumbs } = usePageData();
  const { config, classes } = useLayout();
  const appPageTitleDirection = config.app?.pageTitle?.direction;
  return (
    <div
      id="kt_page_title"
      data-kt-swapper="true"
      data-kt-swapper-mode="prepend"
      data-kt-swapper-parent="{default: '#kt_content_container', 'lg': '#kt_toolbar_container'}"
      className={clsx(
        "page-title d-flex flex-wrap me-3",
        classes.pageTitle.join(" "),
        config.app?.pageTitle?.class,
        {
          "flex-column justify-content-center":
            appPageTitleDirection === "column",
          "align-items-center": appPageTitleDirection !== "column",
        },
      )}
    >
      {/* begin::Title */}
      {config.app?.pageTitle?.display && pageTitle && (
        <h1
          className={clsx("page-heading d-flex text-dark fw-bold fs-3 my-0", {
            "flex-column justify-content-center": appPageTitleDirection,
            "align-items-center": !appPageTitleDirection,
          })}
        >
          {/* {pageBreadcrumbs?.length ? "" : pageTitle} */}
          {pageDescription &&
            config.app?.pageTitle &&
            config.app?.pageTitle?.description && (
              <span
                className={clsx("page-desc text-muted fs-7 fw-semibold", {
                  "pt-2": appPageTitleDirection === "column",
                })}
              >
                {config.app?.pageTitle?.direction === "row" && (
                  <span className="h-20px border-1 border-gray-300 border-start ms-3 mx-2"></span>
                )}
                {pageDescription}{" "}
              </span>
            )}
        </h1>
      )}
      {/* end::Title */}
      {pageBreadcrumbs &&
        pageBreadcrumbs.length > 0 &&
        config.app?.pageTitle &&
        config.app?.pageTitle?.breadCrumb && (
          <>
            {config.app?.pageTitle?.direction === "row" && (
              <span className="h-20px border-gray-300 border-start mx-4"></span>
            )}
            <ul className="breadcrumb breadcrumb-separatorless fw-semibold fs-7 my-0">
              {Array.from(pageBreadcrumbs).map((item, index) => (
                <li
                  className={clsx("breadcrumb-item", {
                    "text-dark": !item.isSeparator && item.isActive,
                    "text-muted": !item.isSeparator && !item.isActive,
                  })}
                  key={`${item.path}${index}`}
                >
                  {!item.isSeparator ? (
                    <Link
                      className="text-muted text-hover-primary fs-6"
                      to={item.path}
                      title="Back"
                    >
                      {/* {item.title} */}
                      {/* <IoMdArrowRoundBack
                        className="fs-1 mt-1"
                        style={{
                          fontSize: "1.5rem",
                          color: "#59636E",
                        }}
                      /> */}
                      <div
                        className="d-flex align-items-center justify-content-center"
                        style={{
                          cursor: "pointer",
                          backgroundColor: "#EBEBEB",
                          borderRadius: "50%",
                          width: "30px",
                          height: "30px",
                          marginRight: "6px",
                        }}
                      >
                        <IoMdArrowRoundBack
                          className="fs-1 mt-1"
                          style={{
                            fontSize: "1.5rem",
                            color: "#59636E",
                          }}
                        />
                      </div>
                    </Link>
                  ) : (
                    <span className="bullet bg-gray-400 w-5px h-2px"></span>
                  )}
                </li>
              ))}
              <li className="breadcrumb-item text-dark fs-6">
                <h3 className="m-0">{pageTitle}</h3>
              </li>
            </ul>
          </>
        )}
    </div>
  );
};

export { PageTitle };
