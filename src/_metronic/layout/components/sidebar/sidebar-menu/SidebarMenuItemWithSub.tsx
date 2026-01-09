// import React from "react";
// import clsx from "clsx";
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

// const SidebarMenuItemWithSub: React.FC<Props & WithChildren> = ({
//   children,
//   to,
//   title,
//   icon,
//   fontIcon,
//   hasBullet,
// }) => {
//   const { pathname } = useLocation();
//   const isActive = checkIsActive(pathname, to);
//   const { config } = useLayout();
//   const { app } = config;

//   return (
//     <div
//       className={clsx("menu-item", { "here show": isActive }, "menu-accordion")}
//       data-kt-menu-trigger="click"
//     >
//       <span className="menu-link">
//         {hasBullet && (
//           <span className="menu-bullet">
//             <span className="bullet bullet-dot"></span>
//           </span>
//         )}
//         {icon && app?.sidebar?.default?.menu?.iconType === "svg" && (
//           <span className="menu-icon">
//             <KTIcon iconName={icon} className="fs-2" />
//           </span>
//         )}
//         {fontIcon && app?.sidebar?.default?.menu?.iconType === "font" && (
//           <i className={clsx("bi fs-3", fontIcon)}></i>
//         )}
//         <span className="menu-title">{title}</span>
//         <span className="menu-arrow"></span>
//       </span>
//       <div
//         className={clsx("menu-sub menu-sub-accordion", {
//           "menu-active-bg": isActive,
//         })}
//       >
//         {children}
//       </div>
//     </div>
//   );
// };

// export { SidebarMenuItemWithSub };

// ------------------------------------------------------------------------------------------------------------

// import React, { useEffect, useState } from "react";
// import clsx from "clsx";
// import { useLocation } from "react-router-dom";
// import { checkIsActive, KTIcon, WithChildren } from "../../../../helpers";
// import { useLayout } from "../../../core";

// type Props = {
//   to: string;
//   title: React.ReactNode;
//   icon?: string;
//   fontIcon?: string;
//   hasBullet?: boolean;
//   isActive: boolean; // Prop to determine if this parent is active
//   onClick: () => void; // Prop to handle click event
// };

// const SidebarMenuItemWithSub: React.FC<Props & WithChildren> = ({
//   children,
//   to,
//   title,
//   icon,
//   fontIcon,
//   hasBullet,
//   isActive,
//   onClick, // Use the passed click handler
// }) => {
//   const { pathname } = useLocation();
//   const isActivePath = checkIsActive(pathname, to);
//   const [showChildren, setShowChildren] = useState(isActivePath); // State to control dropdown visibility
//   const { config } = useLayout();
//   const { app } = config;

//   // Ensure the dropdown opens/closes when isActive changes
//   useEffect(() => {
//     setShowChildren(isActive);
//     console.log("Show Children:", isActive); // Log the active state
//   }, [isActive]);

//   const handleMenuClick = () => {
//     console.log("Menu Clicked:", title); // Log the clicked menu item
//     setShowChildren((prev) => !prev);
//     if (onClick) onClick(); // Call the passed click handler
//   };

//   return (
//     <div
//       className={clsx("menu-item", { "here show": isActive }, "menu-accordion")} // Adjust class based on active state
//     >
//       <span className="menu-link" onClick={handleMenuClick}>
//         {hasBullet && (
//           <span className="menu-bullet">
//             <span className="bullet bullet-dot"></span>
//           </span>
//         )}
//         {icon && app?.sidebar?.default?.menu?.iconType === "svg" && (
//           <span className="menu-icon">
//             <KTIcon iconName={icon} className="fs-2" />
//           </span>
//         )}
//         {fontIcon && app?.sidebar?.default?.menu?.iconType === "font" && (
//           <i className={clsx("bi fs-3", fontIcon)}></i>
//         )}
//         <span className="menu-title">{title}</span>
//         <span className="menu-arrow"></span>
//       </span>
//       {showChildren && (
//         <div
//           className={clsx("menu-sub menu-sub-accordion", {
//             "menu-active-bg": isActive,
//           })}
//         >
//           {children}
//         </div>
//       )}
//     </div>
//   );
// };

// export { SidebarMenuItemWithSub };
// ------------------------------------------------------------------------------------------------------------
import React, { useEffect, useState } from "react";
import clsx from "clsx";
import { useLocation } from "react-router-dom";
import { checkIsActive, KTIcon, WithChildren } from "../../../../helpers";
import { useLayout } from "../../../core";
import toast from "react-hot-toast";
import { useIntl } from "react-intl";

type Props = {
  to: string;
  title: React.ReactNode;
  icon?: string;
  fontIcon?: string;
  hasBullet?: boolean;
  isActive: boolean; // Prop to determine if this parent is active
  onClick: () => void; // Prop to handle click event
  restricted?: boolean;
};

const SidebarMenuItemWithSub: React.FC<Props & WithChildren> = ({
  children,
  to,
  title,
  icon,
  fontIcon,
  hasBullet,
  isActive,
  onClick,
  restricted,
}) => {
  const { pathname } = useLocation();
  const isActivePath = checkIsActive(pathname, to);
  const [showChildren, setShowChildren] = useState(isActivePath); // State to control dropdown visibility
  const intl = useIntl();
  useEffect(() => {
    setShowChildren(isActive);
  }, [isActive]);
  const handleMenuClick = () => {
    if (icon === "lock" || restricted) {
      toast.error(intl.formatMessage({ id: "Access Restricted" }));
      return;
    }
    setShowChildren((prev) => !prev);
    if (onClick) onClick(); // Call the passed click handler
  };
  return (
    <div
      className={clsx("menu-item", { "here show": isActive }, "menu-accordion")}
    >
      <span className="menu-link" onClick={handleMenuClick}>
        {hasBullet && (
          <span className="menu-bullet">
            <span className="bullet bullet-dot"></span>
          </span>
        )}
        {icon && (
          <span className="menu-icon">
            <KTIcon
              iconName={restricted ? "lock" : icon}
              className={clsx("fs-2", {
                "text-danger": icon === "lock" || restricted,
              })}
            />
          </span>
        )}
        <span className="menu-title">{title} </span>
        <span className="menu-arrow"></span>
      </span>
      {showChildren && (
        <div className="menu-sub menu-sub-accordion">{children}</div>
      )}
    </div>
  );
};

export { SidebarMenuItemWithSub };
