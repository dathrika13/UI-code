import { useMutation, useQuery } from "@tanstack/react-query";
// import { useBoldReportsManagementService } from ".";
import { useBoldReportsManagementService } from ".";
export const useDownloadReport = () => {
  const boldReportsManagementService = useBoldReportsManagementService("v1.0");
  return useMutation({
    mutationKey: ["Download-report"],
    mutationFn: async (data: FormData) => {
      return await boldReportsManagementService.post("/items/download", data);
    },
  });
};

export const useExportReport = () => {
  const boldReportsManagementService = useBoldReportsManagementService("v3.0");
  return useMutation({
    mutationKey: ["Export-Report"],
    mutationFn: async (data: {
      ReportId?: string;
      ServerPath?: string;
      ExportType: string;
      FilterParameters: string;
    }) => {
      return await boldReportsManagementService.post("/reports/export", data);
    },
  });
};
export const useGetBoldReportsList = (
  Category: string,
  path?: string | undefined,
) => {
  const boldReportsManagementService = useBoldReportsManagementService("v1.0");
  return useQuery({
    queryKey: ["get-bold-reports", Category],
    // enabled: !!id,
    queryFn: async () => {
      let serverPath;
      if (path) {
        serverPath = `itemtype=${Category}&&serverPath=/${path}`;
      } else {
        serverPath = `itemtype=${Category}`;
      }

      return (await boldReportsManagementService.get(`/items?${serverPath}`))
        .data;
    },
    refetchOnWindowFocus: false,
    retry: 0,
  });
};

export const useGetBoldReportsByID = (ID: string) => {
  const boldReportsManagementService = useBoldReportsManagementService("v1.0");
  return useQuery({
    queryKey: ["get-bold-reports-by-id", ID],
    queryFn: async () => {
      return (await boldReportsManagementService.get(`/items/${ID}`)).data;
    },
    refetchOnWindowFocus: false,
    retry: 0,
  });
};

export const useDeleteReport = ({
  onSuccess,
}: {
  onSuccess?: () => void | Promise<void>;
}) => {
  const boldReportsManagementService = useBoldReportsManagementService("v1.0");
  return useMutation({
    mutationKey: ["delete-report"],
    mutationFn: async (id: string) => {
      return await boldReportsManagementService.delete(`/items/${id}`);
    },
    onSuccess,
  });
};

export const useGetBoldReportsUSERS = (enabled: boolean) => {
  const boldReportsManagementService = useBoldReportsManagementService("v1.0");
  return useQuery({
    queryKey: ["get-bold-reports-users"],
    enabled: enabled,
    queryFn: async () => {
      return (await boldReportsManagementService.get(`/users`)).data;
    },
    refetchOnWindowFocus: false,
    retry: 0,
  });
};

export const useAddScheduleReport = () => {
  const boldReportsManagementService = useBoldReportsManagementService("v1.0");
  return useMutation({
    mutationKey: ["Schedule-reports"],
    mutationFn: async (data: any) => {
      return await boldReportsManagementService.post("/reports/schedule", data);
    },
  });
};

export const useCheckExistingName = () => {
  const boldReportsManagementService = useBoldReportsManagementService("v1.0");
  return useMutation({
    mutationKey: ["Check-exixting-data"],
    mutationFn: async (data: checkExistingData): Promise<boolean> => {
      return await boldReportsManagementService.post(
        "/items/is-name-exists",
        data,
      );
    },
  });
};
export const useGetReportsGroups = (enabled: boolean) => {
  const boldReportsManagementService = useBoldReportsManagementService("v1.0");
  return useQuery({
    queryKey: ["get-bold-reports-groups"],
    enabled: enabled,
    queryFn: async () => {
      return (await boldReportsManagementService.get(`/groups`)).data;
    },
    refetchOnWindowFocus: false,
    retry: 0,
  });
};
