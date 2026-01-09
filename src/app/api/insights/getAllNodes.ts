import { useQuery } from "@tanstack/react-query";
import { insightService } from ".";

export const useGetAllNodes = ({
  enabled,
  search,
  tenantId,
}: {
  enabled?: boolean;
  search?: string;
  tenantId?: number;
}) => {
  return useQuery({
    queryKey: ["/all-nodes", search],
    queryFn: async () => {
      const response = insightService.get<INode[]>(`/nodes/${tenantId}`, {
        params: { ...(search && { name: search ?? null }) },
      });
      return (await response).data;
    },
    enabled: enabled,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
};
