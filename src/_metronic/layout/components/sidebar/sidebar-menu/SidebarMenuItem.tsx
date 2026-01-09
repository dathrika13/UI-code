// import { FC } from "react";
// import clsx from "clsx";
// import { Link } from "react-router-dom";
// import { useLocation } from "react-router-dom";
// import { checkIsActive, KTIcon, WithChildren } from "../../../../helpers";
// import { useLayout } from "../../../core";

// type Props = {
//   to: string;
//   title: React.ReactNode;
//   icon?: string;
//   fontIcon?: string;
//   hasBullet?: boolean;
// };

// const SidebarMenuItem: FC<Props & WithChildren> = ({
//   children,
//   to,
//   title,
//   icon,
//   fontIcon,
//   hasBullet = false,
// }) => {
//   const { pathname } = useLocation();
//   const isActive = checkIsActive(pathname, to);
//   const { config } = useLayout();
//   const { app } = config;

//   return (
//     <div className="menu-item">
//       <Link
//         className={clsx("menu-link without-sub", { active: isActive })}
//         to={to}
//       >
//         {hasBullet && (
//           <span className="menu-bullet">
//             <span className="bullet bullet-dot"></span>
//           </span>
//         )}
//         {icon && app?.sidebar?.default?.menu?.iconType === "svg" && (
//           <span className="menu-icon">
//             {" "}
//             <KTIcon iconName={icon} className="fs-2" />
//           </span>
//         )}
//         {fontIcon && app?.sidebar?.default?.menu?.iconType === "font" && (
//           <i className={clsx("bi fs-3", fontIcon)}></i>
//         )}
//         <span className="menu-title">{title}</span>
//       </Link>
//       {children}
//     </div>
//   );
// };

// export { SidebarMenuItem };

// ------------------------------------------------------------------------------------------------------------------------

// import React from "react";
// import { Link, useLocation } from "react-router-dom";
// import clsx from "clsx";
// import { KTIcon } from "@/_metronic/helpers";

// type Props = {
//   title: React.ReactNode;
//   to: string;
//   icon?: string;
//   fontIcon?: string; // Added to match the original style for font-based icons
//   hasBullet?: boolean;
// };

// const SidebarMenuItem: React.FC<Props> = ({
//   title,
//   to,
//   icon,
//   fontIcon,
//   hasBullet,
// }) => {
//   const { pathname } = useLocation();
//   const isActive = pathname === to; // Active state logic

//   return (
//     <div className="menu-item">
//       <Link
//         className={clsx("menu-link without-sub", { active: isActive })}
//         to={to}
//       >
//         {hasBullet && (
//           <span className="menu-bullet">
//             <span className="bullet bullet-dot"></span>
//           </span>
//         )}

//         {/* Apply the SVG or font icon based on the provided icon type */}
//         {icon && (
//           <span className="menu-icon">
//             {/* Assuming that KTIcon is used for SVG icons */}
//             <KTIcon iconName={icon} className="fs-2" />
//           </span>
//         )}
//         {fontIcon && (
//           <i className={clsx("bi fs-3", fontIcon)}></i> // Font-based icons
//         )}

//         <span className="menu-title">{title}</span>
//       </Link>
//     </div>
//   );
// };

// export { SidebarMenuItem };

// -------------------------------------------------------------------------------------------------------
import React from "react";
import { Link, useLocation } from "react-router-dom";
import clsx from "clsx";
import { checkIsActive, KTIcon } from "@/_metronic/helpers";
import toast from "react-hot-toast";
import { useIntl } from "react-intl";

type Props = {
  title: React.ReactNode;
  to: string;
  icon?: string;
  fontIcon?: string; // Added to match the original style for font-based icons
  hasBullet?: boolean;
  onClick?: any;
  restricted?: boolean;
};

const SidebarMenuItem: React.FC<Props> = ({
  title,
  to,
  icon,
  fontIcon,
  hasBullet,
  onClick,
  restricted,
}) => {
  const { pathname } = useLocation();
  const isActive = checkIsActive(pathname, to);
  const intl = useIntl();
  return (
    <div className="menu-item">
      <Link
        className={clsx("menu-link without-sub", { active: isActive })}
        to={icon === "lock" || restricted ? "#" : to}
        onClick={() => {
          if (restricted) {
            toast.error(intl.formatMessage({ id: "Access Restricted" }));
            return;
          }
          onClick();
        }}
      >
        {hasBullet && (
          <span className="menu-bullet">
            <span className="bullet bullet-dot"></span>
          </span>
        )}
        {icon && (
          <span className="menu-icon">
            <KTIcon
              iconName={icon}
              className={clsx("fs-1", { "text-danger": icon === "lock" })}
            />
          </span>
        )}
        {fontIcon && <i className={clsx("bi fs-3", fontIcon)}></i>}
        <span className="menu-title">
          {title}
          {restricted && (
            <span className="menu-icon ps-lg-3">
              <KTIcon
                iconName={"lock"}
                className={clsx("fs-1", {
                  "text-danger": icon === "lock" || restricted,
                })}
              />
            </span>
          )}
        </span>
      </Link>
    </div>
  );
};

export { SidebarMenuItem };
