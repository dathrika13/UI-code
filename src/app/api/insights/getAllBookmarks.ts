import { useQuery } from "@tanstack/react-query";
import { insightService } from ".";

export const useGetAllBookmarks = () => {
  return useQuery({
    queryKey: ["get-bookmarks"],
    queryFn: async () => {
      return insightService.get("/bookmarks");
    },
  });
};
