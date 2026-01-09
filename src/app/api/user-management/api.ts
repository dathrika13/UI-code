import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { userManagementService } from ".";
import { getAuth } from "@/app/modules/auth";

export const useGetAllUsers = (
  id: string | number | undefined,
  page?: number,
  limit?: number,
  search?: string,
) => {
  return useQuery({
    queryKey: [`get-all-users${page}`, id, page, limit, search],
    queryFn: async () => {
      return (
        await userManagementService.get<BaseResponse<IUser[]>>(
          `/core/api/users/${id}`,
          {
            params: {
              page: page,
              limit: limit,
              search: search,
            },
          },
        )
      ).data;
    },
    refetchOnWindowFocus: false,
    placeholderData: keepPreviousData,
    staleTime: 10000,
  });
};

export const useCreateUser = () => {
  return useMutation({
    mutationKey: ["create-user"],
    mutationFn: async (data: any) => {
      return await userManagementService.post("/core/api/user", data, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
    },
  });
};

export const useUpdateUser = () => {
  return useMutation({
    mutationKey: ["update-user"],
    mutationFn: async (data: any) => {
      return await userManagementService.put(
        `/core/api/user/details/${data.id}`,
        data.data,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );
    },
  });
};

export const useUpdateUserByID = () => {
  return useMutation({
    mutationKey: ["update-user-ByID"],
    mutationFn: async (data: any) => {
      return await userManagementService.put(
        `/core/api/user/${data.id}`,
        data.data,
      );
    },
  });
};

export const useDeleteUser = ({
  onSuccess,
}: {
  onSuccess?: () => void | Promise<void>;
}) => {
  return useMutation({
    mutationKey: ["delete-user"],
    mutationFn: async (id: string) => {
      return await userManagementService.delete(`/core/api/user/${id}`);
    },
    onSuccess,
  });
};

export const useGetUserById = (id?: number, enable: boolean = true) => {
  return useQuery({
    queryKey: ["get-user-by-id", id],
    enabled: enable && !!id,
    queryFn: async () => {
      return (await userManagementService.get(`/core/api/user/${id}`)).data;
    },
    refetchOnWindowFocus: false,
  });
};
export const useGetUserRoles = (tenantId: number | undefined) => {
  return useQuery({
    queryKey: ["get-user-roles"],
    enabled: !!tenantId,
    queryFn: async () => {
      return (
        await userManagementService.get(
          `/role-management/api/roles/getTenantRoleNames?tenantId=${tenantId}`,
        )
      ).data;
    },
    refetchOnWindowFocus: false,
    staleTime: 1000000,
  });
};
export const useCheckUserFirstTimeLogin = (
  userName?: string,
  enable: boolean = true,
) => {
  return useQuery({
    queryKey: ["check-first-time-login", userName],
    enabled: enable && !!userName,
    queryFn: async () => {
      return (
        await userManagementService.get(
          `/core/api/user/login/details/isFirstLogin/${userName}`,
        )
      ).data;
    },
  });
};
