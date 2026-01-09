import { useMutation } from "@tanstack/react-query";
import { insightService } from ".";

const ROOT_NODE: ICreateNode = {
  name: "Root",
  value: 0,
  label: "Root",
  description: "Root",
};

// TO-DO use comapny details here
const COMPANY_NODE: ICreateNode = {
  name: "ACME Corp",
  label: "ACME Corp",
  description: "My Company details",
  value: 0,
  level: "L1",
};

const getESGNodes = (parentNode: string) => {
  return [
    {
      name: "Environment",
      label: "Environment",
      description: "Environment Insights",
      value: 10,
      level: "L2",
      parentNode: { id: parentNode },
    },
    {
      name: "Social",
      label: "Social",
      description: "Social Insights",
      value: 14,
      level: "L2",
      parentNode: { id: parentNode },
    },
    {
      name: "Governance",
      label: "Governance",
      description: "Governance Insights",
      value: 23,
      level: "L2",
      parentNode: { id: parentNode },
    },
  ];
};

export const useCreateBasicNodes = () => {
  const rootNodeMutation = useMutation({
    mutationKey: ["create-root-node"],
    mutationFn: async (data: ICreateNode) => {
      const formData = new FormData();
      const nodeDto = {
        ...data,
      };
      formData.append(
        "nodeDto",
        new Blob([JSON.stringify(nodeDto)], { type: "application/json" }),
      );
      return await insightService.post("/node", formData);
    },
  });

  const companyNameMutation = useMutation({
    mutationKey: ["create-company-node"],
    mutationFn: async (data: ICreateNode) => {
      const formData = new FormData();
      const nodeDto = {
        ...data,
      };
      formData.append(
        "nodeDto",
        new Blob([JSON.stringify(nodeDto)], { type: "application/json" }),
      );
      return await insightService.post("/node", formData);
    },
  });

  const mutate = async () => {
    await rootNodeMutation.mutateAsync(ROOT_NODE);
    const companyNode = await companyNameMutation.mutateAsync({
      ...COMPANY_NODE,
      // parentNode: rootNodeMutation.data?.data.id,
    });
    for (const nodeData of getESGNodes(companyNode.data.id)) {
      const formData = new FormData();
      const nodeDto = {
        ...nodeData,
      };
      formData.append(
        "nodeDto",
        new Blob([JSON.stringify(nodeDto)], { type: "application/json" }),
      );
      await insightService.post("/node", formData);
    }
  };

  return {
    isLoading: rootNodeMutation.isPending || companyNameMutation.isPending,
    mutate,
  };
};
