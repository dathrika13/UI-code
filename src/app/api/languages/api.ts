import { useQuery } from "@tanstack/react-query";
import { languageService } from ".";

export const useGetLanguages = (params: {
  tenantId?: number;
  languageCode: string;
}) => {
  return useQuery({
    queryKey: ["get-languages", params],
    queryFn: async () => {
      return (
        await languageService.get("/resource-bundle/languagedata", {
          params: {
            tenantId: params.tenantId,
            languageCode: params.languageCode,
          },
        })
      ).data;
    },
    enabled: typeof params.tenantId === "number",
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
};
