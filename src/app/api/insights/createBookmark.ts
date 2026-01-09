import { useMutation } from "@tanstack/react-query";
import { insightService } from ".";
import axios from "axios";

export const useCreateBookMark = () => {
  return useMutation({
    mutationKey: ["create-bookmark"],
    mutationFn: async ({
      name,
      nodeIDs,
      openedDepth,
    }: {
      name: string;
      openedDepth: number;
      nodeIDs: number[];
    }) => {
      return await insightService.post("/bookmark", {
        name,
        depth: openedDepth,
        nodeId: nodeIDs,
      });
    },
  });
};
