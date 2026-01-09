import { useMutation, useQuery } from "@tanstack/react-query";
import { organizationHieraechyManagementService } from ".";

export const useCreateOrganization = () => {
  return useMutation({
    mutationKey: ["create-organization"],
    mutationFn: async (data: createOrgType) => {
      return await organizationHieraechyManagementService.post(
        "/orgHierarchy/saveLocation",
        data,
      );
    },
  });
};

export const useGetOrganizationByLocation = (
  tenantId?: number,
  locationId?: number,
) => {
  return useQuery({
    queryKey: ["get-organization-by-tenantId", tenantId],
    // enabled: !!id,
    queryFn: async () => {
      return (
        await organizationHieraechyManagementService.get(
          `/orgHierarchy/getLocation?tenantId=${tenantId}&locationId=${locationId && locationId ? locationId : ""}`,
        )
      ).data;
    },
  });
};

export const useGetAllLeafNodes = (tenantId?: number, userId?: number) => {
  return useQuery({
    queryKey: ["get-user", tenantId, "leafs", userId],
    queryFn: async () => {
      return (
        await organizationHieraechyManagementService.get<any[]>(
          `/orgHierarchy/allIsLeafLocations?tenantId=${tenantId}&userId=${userId}`,
        )
      ).data;
    },
    enabled: !!String(tenantId) || !!String(userId),
    refetchOnWindowFocus: false,
    staleTime: 1000000,
  });
};

export const useGetAllOrganizationByTenant = (tenantId?: number) => {
  return useQuery({
    queryKey: ["get-organization-allLocations", tenantId],
    // enabled: !!id,
    queryFn: async () => {
      return (
        await organizationHieraechyManagementService.get(
          `/orgHierarchy/allLocations/${tenantId}`,
        )
      ).data;
    },
    refetchOnWindowFocus: false,
  });
};

export const useUpdateOrganization = () => {
  return useMutation({
    mutationKey: ["update-organization"],
    mutationFn: async (data: updateOrgType) => {
      return await organizationHieraechyManagementService.put(
        `/orgHierarchy/updateLocation`,
        data,
      );
    },
  });
};

export const useDeleteOrganization = ({
  onSuccess,
}: {
  onSuccess?: () => void | Promise<void>;
}) => {
  return useMutation({
    mutationKey: ["delete-organization"],
    mutationFn: async (id: string) => {
      return await organizationHieraechyManagementService.delete(
        `/orgHierarchy/delete/${id}`,
      );
    },
    onSuccess,
  });
};

//User Role and permissions
export const useGettAllUserMap = (parentID?: number, enabled?: boolean) => {
  return useQuery({
    queryKey: ["get-alluser-map", parentID],
    queryFn: async () => {
      return (
        await organizationHieraechyManagementService.get(
          `/orgHierarchy/getAllUserMap/${parentID}`,
        )
      ).data;
    },
    enabled,
  });
};
export const usePostAllUserMap = () => {
  return useMutation({
    mutationKey: ["post-alluser-map"],
    mutationFn: async (data: createUserMap) => {
      return await organizationHieraechyManagementService.post(
        `/orgHierarchy/saveLocationUserMap`,
        data,
      );
    },
  });
};

export const usePUTAllUserMap = () => {
  return useMutation({
    mutationKey: ["put-alluser-map"],
    mutationFn: async (data: updateUserMap) => {
      return await organizationHieraechyManagementService.put(
        `/orgHierarchy/updateLocationUserMap`,
        data,
      );
    },
  });
};

//General information

export const useCreateOfficeAddress = () => {
  return useMutation({
    mutationKey: ["create-officeaddress"],
    mutationFn: async (data: createOfficeType) => {
      return await organizationHieraechyManagementService.post(
        "/addOffices",
        data,
      );
    },
  });
};

export const useUpdateOfficeAddress = () => {
  return useMutation({
    mutationKey: ["update-officeaddress"],
    mutationFn: async (data: createOfficeType) => {
      const _id = { ...data };
      delete data.id;
      return await organizationHieraechyManagementService.put(
        `/UpdateOffice/${_id.id}`,
        data,
      );
    },
  });
};

export const useGettOfficeByLoactionId = (
  locationID?: string,
  enabled?: boolean,
) => {
  return useQuery({
    queryKey: ["get-officeAddress", locationID],
    queryFn: async () => {
      return (
        await organizationHieraechyManagementService.get(
          `/getOffice/${locationID}`,
        )
      ).data;
    },
    enabled,
    retry: 0,
    refetchOnWindowFocus: false,
    staleTime: 0,
  });
};

export const useGettAllOfficeAddress = () => {
  return useQuery({
    queryKey: ["get-allofficeAddress"],
    queryFn: async () => {
      return (await organizationHieraechyManagementService.get(`/allOffices`))
        .data;
    },
  });
};

export const useDeleteOfficeAddress = ({
  onSuccess,
}: {
  onSuccess?: () => void | Promise<void>;
}) => {
  return useMutation({
    mutationKey: ["delete-officeAddress"],
    mutationFn: async (id: string) => {
      return await organizationHieraechyManagementService.delete(
        `/Delete/${id}`,
      );
    },
    onSuccess,
  });
};

// compliance/ report setting

export const useCreateComplianceSetting = () => {
  return useMutation({
    mutationKey: ["create-compliance-setting"],
    mutationFn: async (data: complianceSettingType) => {
      return await organizationHieraechyManagementService.post(
        "/createAggr",
        data,
      );
    },
  });
};
export const useUpdateComplianceSetting = () => {
  return useMutation({
    mutationKey: ["update-ComplianceSetting "],
    mutationFn: async (data: complianceSettingType) => {
      const _id = { ...data };
      delete data.id;
      return await organizationHieraechyManagementService.put(
        `/updateAggrMap/${_id.parentId}`,
        data,
      );
    },
  });
};

export const useGettComplianceSetting = (
  locationID?: string,
  enabled?: boolean,
) => {
  return useQuery({
    queryKey: ["get-ComplianceSetting", locationID],
    queryFn: async () => {
      return (
        await organizationHieraechyManagementService.get(
          `/getAggr/${locationID}`,
        )
      ).data;
    },
    enabled,
    retry: 0,
    refetchOnWindowFocus: false,
  });
};
export const useGetCUstomerDetails = (id: number | undefined) => {
  return useQuery({
    queryKey: ["get-org-information"],
    queryFn: async () => {
      return (await organizationHieraechyManagementService.get(`/tenant/${id}`))
        .data;
    },
    retry: 0,
    refetchOnWindowFocus: false,
  });
};
