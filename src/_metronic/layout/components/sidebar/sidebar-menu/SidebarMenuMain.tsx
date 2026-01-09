import { SidebarMenuItemWithSub } from "./SidebarMenuItemWithSub";
import { SidebarMenuItem } from "./SidebarMenuItem";
import { useMemo, useEffect, useState } from "react";
import { useAuth } from "../../../../../app/modules/auth";
import { MAIN_MENU } from "./menu";
import { usePermissionsContext } from "@/app/context/permissions";
import { useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import { useIntl } from "react-intl";
const SidebarMenuMain = () => {
  const { currentUser } = useAuth();
  const { permissions } = usePermissionsContext();
  const location = useLocation();
  const intl = useIntl();
  const [activeFirstLevel, setActiveFirstLevel] = useState<string[]>([]);
  const [activeSecondLevel, setActiveSecondLevel] = useState<
    Record<string, string[]>
  >({});
  const currentMenu = useMemo(() => {
    return MAIN_MENU(permissions, currentUser?.tenantId === 0);
  }, [currentUser, permissions]);

  useEffect(() => {
    const currentPath = location.pathname;

    const activeFirst = currentMenu.find((menuItem) =>
      menuItem.children?.some((child) => child.to === currentPath),
    );

    // Fallback if activeFirst is undefined
    const firstLevelTo = activeFirst ? activeFirst.to : "";

    const activeSecond = activeFirst?.children?.find((child) =>
      child.children?.some((nestedChild) => nestedChild.to === currentPath),
    );

    if (activeFirst) {
      setActiveFirstLevel([firstLevelTo]);
    }

    if (activeSecond) {
      setActiveSecondLevel((prev) => ({
        ...prev,
        [firstLevelTo]: [activeSecond.to], // Set the active second level item
      }));
    }
  }, [location, currentMenu]);

  const handleFirstLevelClick = (menuItemTo, restricted) => {
    if (restricted) {
      toast.error(intl.formatMessage({ id: "Access Restricted" }));
      return;
    }
    setActiveFirstLevel(
      (prev) => (prev.includes(menuItemTo) ? [] : [menuItemTo]), // Only keep the clicked item active
    );
    setActiveSecondLevel({}); // Reset active second-level items
  };

  const handleSecondLevelClick = (menuItemTo, parentMenuItemTo, restricted) => {
    if (restricted) {
      toast.error(intl.formatMessage({ id: "Access Restricted" }));
      return;
    }
    setActiveSecondLevel((prev) => ({
      ...prev,
      [parentMenuItemTo]: [menuItemTo], // Set only the clicked item as active
    }));
  };

  if (!currentUser) {
    return <>Loading...</>;
  }

  const handleSingleParent = (menuItem) => {
    setActiveFirstLevel([]);
    setActiveSecondLevel({});
  };
  return (
    <>
      {currentMenu.map((menuItem) => {
        if (menuItem.hidden) {
          return null;
        }
        if (menuItem.children) {
          return (
            <SidebarMenuItemWithSub
              title={menuItem.title}
              to={menuItem.to}
              icon={menuItem.icon}
              key={menuItem.to}
              restricted={menuItem.restricted}
              isActive={activeFirstLevel.includes(menuItem.to)}
              onClick={() =>
                handleFirstLevelClick(menuItem.to, menuItem.restricted)
              }
            >
              {menuItem.children.map((item) => {
                if (item.hidden) {
                  return null;
                }
                if (item.children) {
                  return (
                    <SidebarMenuItemWithSub
                      title={item.title}
                      to={item.to}
                      icon={item.icon}
                      key={item.to}
                      restricted={item.restricted}
                      isActive={activeSecondLevel[menuItem.to]?.includes(
                        item.to,
                      )}
                      onClick={() =>
                        handleSecondLevelClick(
                          item.to,
                          menuItem.to,
                          item.restricted,
                        )
                      }
                    >
                      {item.children.map((nestedItem) => {
                        if (nestedItem.hidden) {
                          return null;
                        }
                        return (
                          <SidebarMenuItem
                            title={nestedItem.title}
                            to={nestedItem.to}
                            key={nestedItem.to}
                            hasBullet={true}
                            restricted={nestedItem?.restricted}
                          />
                        );
                      })}
                    </SidebarMenuItemWithSub>
                  );
                }
                return (
                  <SidebarMenuItem
                    title={item.title}
                    icon={item.icon}
                    to={item.to}
                    key={item.to}
                    hasBullet={true}
                    restricted={item.restricted}
                  />
                );
              })}
            </SidebarMenuItemWithSub>
          );
        }
        return (
          <SidebarMenuItem
            title={menuItem.title}
            to={menuItem.to}
            icon={menuItem.icon}
            key={menuItem?.to}
            onClick={() => handleSingleParent(menuItem)}
          />
        );
      })}
    </>
  );
};

export { SidebarMenuMain };
