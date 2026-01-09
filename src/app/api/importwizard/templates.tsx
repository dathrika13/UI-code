import { useMutation, useQuery } from "@tanstack/react-query";
import { importService } from ".";
import axios, { AxiosResponse } from "axios";
import { getAuth } from "@/app/modules/auth";

export const checkUpdatedRecord = async (
  month: string | undefined,
  year: number | undefined,
): Promise<boolean> => {
  return await axios
    .get(
      `${import.meta.env.REACT_APP_API_URL}/calculator/app/generic/checkRecords?tenantId=${getAuth()?.tenantId}&month=${month}&year=${year}`,
    )
    .then((d: AxiosResponse<boolean>) => d.data);
};

export const useGetImportTemplates = ({
  enabled,
  tenantId,
  userId,
  setupId,
}: {
  tenantId?: number;
  enabled?: boolean;
  userId?: number;
  setupId?: number;
}) => {
  return useQuery({
    queryKey: ["/get-templates", "import"],
    queryFn: async () => {
      return (
        // Here `1` means import templates
        (
          await importService.get<BaseResponse<any[]>>(
            `/templates/${tenantId}/${userId}/${setupId}/1`,
          )
        ).data
      );
    },
    enabled: enabled || tenantId !== null,
  });
};

export const useGetExportTemplates = (tenantId: string, enabled?: boolean) => {
  return useQuery({
    queryKey: ["/get-templates", "export"],
    queryFn: async () => {
      return (await importService.get(`/templates/${tenantId}/1`)).data;
    },
    enabled: enabled,
  });
};

export const useGetImportTemplateMeta = (templateId: number | null) => {
  return useQuery({
    queryKey: ["/get-template", templateId],
    queryFn: async () => {
      return (
        await importService.get<BaseResponse<string>>(
          `/templateMapping/${templateId}`,
        )
      ).data;
    },
    enabled: !!templateId && templateId >= 0,
  });
};

export const useGetServiceMetadata = (service: string, enabled?: boolean) => {
  return useQuery({
    queryKey: ["metadata", "import", service],
    queryFn: async () => {
      return (
        await importService.get<BaseResponse<string[]>>(`/metadata/${service}`)
      ).data;
    },
    enabled: enabled !== undefined ? enabled : !!service,
  });
};

export const useCreateTemplate = () => {
  return useMutation({
    mutationKey: ["save-template"],
    mutationFn: async ({
      templateData,
      setupId,
      tenantId,
      userId,
      calculatorName,
    }: {
      templateData: Record<string, string>;
      setupId: number;
      tenantId: number;
      userId: number;
      calculatorName: string;
      categoryName?: string;
    }) => {
      const templateName = `${calculatorName.toLowerCase()}_${new Date()}`;
      return await importService.post("/template", {
        templateName,
        templateType: 1,
        setupId: setupId,
        templateData,
        tenantId: tenantId,
        userId: userId,
      });
    },
  });
};

export const useCreateImportData = () => {
  return useMutation({
    mutationKey: ["call-export"],
    mutationFn: async ({
      type,
      data,
      tenantId,
    }: {
      type: string;
      data: any[];
      tenantId: number;
    }) => {
      return importService.post("/import/entities", {
        entityType: type,
        entities: data,
        tenantId,
      });
    },
  });
};

export const useCreateExportData = () => {
  return useMutation({
    mutationKey: ["get-export-data"],
    mutationFn: async (params: {
      tenantId: number;
      userNameId: number;
      entityName: string;
      templateId: number;
      exportFileType: string;
    }) => {
      return importService.get("/export/entities", { params: params });
    },
  });
};
