import { useQuery } from "@tanstack/react-query";
import { getAuth, useAuth } from "../modules/auth";
import axios from "axios";

const API_URL = `${import.meta.env.REACT_APP_API_URL}/role-management/api`;

export const usePermissions = (enabled: boolean) => {
  return useQuery({
    queryKey: ["permissions", getAuth()?.tenantId],
    queryFn: async () => {
      const token = getAuth()?.token;
      if (!token) {
        return;
      }
      return (await axios.get<IPermission[]>(`${API_URL}/roles`)).data;
    },
    staleTime: 0,
    refetchOnWindowFocus: false,
    enabled: enabled,
  });
};
