import React, { useContext, useMemo } from "react";
import { usePermissions } from "../hooks/usePermissions";
import { useContextService } from "../hooks/useContextService";
import { useAuth } from "../modules/auth";

interface IPermissionContext {
  permissions: Record<string, string[]>;
  dashboardPermission: string[];
}

const permissionContext = React.createContext<null | IPermissionContext>(null);

export const PermissionsProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const { currentUser, setIsloader } = useAuth();
  const { data: permissions, isLoading: permissionLoading } = usePermissions(
    Boolean(currentUser?.userName),
  );
  const { data, isLoading: contextLoading } = useContextService(
    currentUser?.userName,
  );
  useMemo(() => {
    if (contextLoading || permissionLoading) {
      setIsloader(true);
    } else {
      setIsloader(false);
    }
  }, [contextLoading, permissionLoading]);
  const finalPermissions = useMemo(() => {
    if (!data?.userRoles.length) {
      return { screenPermission: {}, dashboardPermission: [] };
    }

    const _permissions: { screenName: string; permissionName: string }[] = [];
    const _dashBoardPermissions: DashboardPermission[] = [];
    data.userRoles.forEach((role: UserRoles) => {
      const permissionValue = permissions?.find(
        (permission) =>
          permission.roleName === role?.roleName &&
          role.userRoleStatus === "Active",
      );
      _dashBoardPermissions.push(
        ...(permissionValue?.dashboardPermissions ?? []),
      );
      _permissions.push(...(permissionValue?.permissions ?? []));
    });

    const permissionByResource: Record<string, string[]> = {};
    _permissions.forEach((permission) => {
      if (permissionByResource[permission.screenName]) {
        permissionByResource[permission.screenName].push(
          permission.permissionName,
        );
      } else {
        permissionByResource[permission.screenName] = [
          permission.permissionName,
        ];
      }
    });
    const _dP = _dashBoardPermissions.map((el) => el.dashboardName);
    return { screenPermission: permissionByResource, dashboardPermission: _dP };
  }, [data, permissions]);
  return (
    <>
      {!permissionLoading && !contextLoading && (
        <permissionContext.Provider
          value={{
            permissions: finalPermissions.screenPermission,
            dashboardPermission: finalPermissions.dashboardPermission,
          }}
        >
          {children}
        </permissionContext.Provider>
      )}
    </>
  );
};

export const usePermissionsContext = () => {
  const _context = useContext(permissionContext);
  if (!_context) {
    throw new Error("No permission context available");
  }
  return _context;
};
