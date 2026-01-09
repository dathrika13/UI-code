import { useMutation } from "@tanstack/react-query";
import { insightService } from ".";

export const useEditNodePosition = () => {
  return useMutation({
    mutationKey: ["edit-node", "position"],
    mutationFn: async (
      node: Omit<INode, "children" | "label" | "level" | "parentNode">
    ) => {
      const data = { ...node } as Partial<INode>;
      delete data["id"];
      return insightService.put(`/node/${node.id}`, data);
    },
  });
};
