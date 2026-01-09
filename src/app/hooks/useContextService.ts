import { useQuery } from "@tanstack/react-query";
import { getcontextApiCall } from "../pages/notification/api";

export const useContextService = (username?: string, period?: string) => {
  return useQuery({
    queryKey: ["context", username, period],
    queryFn: async () => {
      if (!username) {
        return;
      }
      return getcontextApiCall({ currentUserName: username });
    },
    enabled: !!username,
    staleTime: 10000,
    refetchOnWindowFocus: false,
  });
};
