import { useMutation } from "@tanstack/react-query";
import { insightService } from ".";

export const useAddNode = () => {
  return useMutation({
    mutationKey: ["/add-node"],
    mutationFn: async (
      values: Omit<INode, "parentNode" | "children" | "id"> & {
        parentNodeId: number | null;
      },
    ) => {
      const data = new FormData();
      const nodeDto = {
        ...values,
        icon: null,
        parentNode: { id: values.parentNodeId },
      };
      const icon = { ...values.icon.image };
      data.append(
        "nodeDto",
        new Blob([JSON.stringify(nodeDto)], { type: "application/json" }),
      );
      data.append("icon", values.icon.image);
      return insightService.post("/node", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    },
  });
};
