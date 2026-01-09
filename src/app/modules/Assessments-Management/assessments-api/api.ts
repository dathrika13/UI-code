import { useMutation, useQuery } from "@tanstack/react-query";
import {
  assessmentsCustomerService,
  assessmentsManagementService,
  notificationManagementService,
} from ".";
import axios from "axios";
const API_BASE_URL_CONTEXT = `${import.meta.env.REACT_APP_API_URL}/core`;
//
export const useGetAllAssessmentsForm = () => {
  return useQuery({
    queryKey: ["get-all-assessments-form"],
    queryFn: async () => {
      return (
        await assessmentsManagementService.get<BaseResponse<any[]>>(
          `/assessment-forms`,
        )
      ).data;
    },
    refetchOnWindowFocus: false,
  });
};
export const useGetCustomer = (id: number | undefined, enabled?: boolean) => {
  return useQuery({
    queryKey: ["get-customer-details"],
    // enabled: enabled && id,
    queryFn: async () => {
      return (
        await assessmentsCustomerService.get<BaseResponse<any[]>>(
          `/tenant/${id}`,
        )
      ).data;
    },
    enabled,
    refetchOnWindowFocus: false,
  });
};
export const useCreateAssessmentForm = () => {
  return useMutation({
    mutationKey: ["create-assessment-forms"],
    mutationFn: async (data: any) => {
      return await assessmentsManagementService.post("/assessment-forms", data);
    },
  });
};

export const useGetAssessmentFormById = (id?: string) => {
  return useQuery({
    queryKey: ["get-assessment-forms-by-id", id],
    queryFn: async () => {
      return (await assessmentsManagementService.get(`/assessment-forms/${id}`))
        .data;
    },
    refetchOnWindowFocus: false,
  });
};

export const useUpdateAssessmentForm = () => {
  return useMutation({
    mutationKey: ["update-assessment-forms"],
    mutationFn: async (data: any) => {
      const datawithId = { ...data };
      delete data.id;
      return await assessmentsManagementService.put(
        `/assessment-forms/${datawithId.id}`,
        data,
      );
    },
  });
};

export const useDeleteAssessmentForm = ({
  onSuccess,
}: {
  onSuccess?: () => void | Promise<void>;
}) => {
  return useMutation({
    mutationKey: ["delete-assessment-forms"],
    mutationFn: async (id: string) => {
      return await assessmentsManagementService.delete(
        `/assessment-forms/${id}`,
      );
    },
    onSuccess,
  });
};

//assessment

export const useGetAssessmentByTenantId = (id: number | undefined) => {
  return useQuery({
    queryKey: ["get-assessment-by-tenatId", id],
    // enabled: !!id,
    queryFn: async () => {
      return (
        await assessmentsManagementService.get(`/assessments/tenant/${id}`)
      ).data;
    },
    refetchOnWindowFocus: false,
  });
};

export const useGetAssessmentById = (id?: string) => {
  return useQuery({
    queryKey: ["get-assessment-by-Id", id],
    // enabled: !!id,
    queryFn: async () => {
      return (await assessmentsManagementService.get(`/assessments/${id}`))
        .data;
    },
    refetchOnWindowFocus: false,
  });
};

export const useCreateAssessment = () => {
  return useMutation({
    mutationKey: ["create-assessment"],
    mutationFn: async (data: assessmentCreateType) => {
      delete data.id;
      return await assessmentsManagementService.post("/assessments", data);
    },
  });
};

export const useAssignAssessment = () => {
  return useMutation({
    mutationKey: ["assign-assessment"],
    mutationFn: async (data: assignAssessmentType) => {
      return await assessmentsManagementService.post(
        "/assessments/assign",
        data,
      );
    },
  });
};

export const useUpdateAssessment = () => {
  return useMutation({
    mutationKey: ["update-assessment"],
    mutationFn: async (data: assessmentCreateType) => {
      const datawithId = { ...data };
      delete data.id;
      return await assessmentsManagementService.put(
        `/assessments/${datawithId.id}`,
        data,
      );
    },
  });
};
export const useDeleteAssessment = ({
  onSuccess,
}: {
  onSuccess?: () => void | Promise<void>;
}) => {
  return useMutation({
    mutationKey: ["delete-assessment-forms"],
    mutationFn: async (id: number | undefined) => {
      return await assessmentsManagementService.delete(`/assessments/${id}`);
    },
    onSuccess,
  });
};

//for supplier portal
export const useGetSupplierAssessment = (id?: number, userType?: string) => {
  return useQuery({
    queryKey: ["get-assessment-by-Id", id, userType],
    // enabled: !!id,
    queryFn: async () => {
      return (
        await assessmentsManagementService.get(
          `/assessment-subtenants/assign/${id}?tenantType=${userType}`,
        )
      ).data;
    },
    refetchOnWindowFocus: false,
  });
};

export const useGetSupplierAttemptedAssessment = (
  id?: number,
  enabled?: boolean,
) => {
  return useQuery({
    queryKey: ["get-assessment-attempt-by-Id", id],
    // enabled: !!id,
    queryFn: async () => {
      return (
        await assessmentsManagementService.get(
          `/assessment-subtenant-forms/${id}`,
        )
      ).data;
    },
    enabled,
    refetchOnWindowFocus: false,
  });
};

export const useGetAssessmentSubtenantForm = (id?: number) => {
  return useQuery({
    queryKey: ["get-assessment-subtenantform", id],
    // enabled: !!id,
    queryFn: async () => {
      return (
        await assessmentsManagementService.get(
          `assessment-subtenant-forms/${id}`,
        )
      ).data;
    },
    refetchOnWindowFocus: false,
  });
};

export const useUpdateAttemptAssessment = () => {
  return useMutation({
    mutationKey: ["update-assessment-attempt"],
    mutationFn: async (data: any) => {
      const datawithId = { ...data };
      delete data.id;
      return await assessmentsManagementService.put(
        `/assessment-subtenant-forms/${datawithId.id}`,
        data,
      );
    },
  });
};
// /api/assessment-subtenants/sendReminder/{assessmentSubtenantId}
export const useSendReminderOfAssessment = () => {
  return useMutation({
    mutationKey: ["send-assessment-reminder"],
    mutationFn: async (data: any) => {
      // const datawithId = { ...data };
      // delete data.id;
      return await assessmentsManagementService.put(
        `/assessment-subtenants/sendReminder`,
        data,
      );
    },
  });
};

export const usePostAttemptAssessment = () => {
  return useMutation({
    mutationKey: ["create-assessment-attempt"],
    mutationFn: async (data: any) => {
      return await assessmentsManagementService.post(
        `/assessment-subtenant-forms`,
        data,
      );
    },
  });
};
export const useAutoFillAssessment = () => {
  return useMutation({
    mutationKey: ["auto-fill-assessment"],
    mutationFn: async ({ data, tenantId }: { data: any; tenantId: any }) => {
      return await assessmentsManagementService.post(
        `tenantCeibaKpi/getAutofilledData?tenantId=${tenantId}`,
        // `${import.meta.env.REACT_APP_API_URL}/ai/ai-services/copilot_svc`,
        data,
      );
    },
  });
};

//for when attempting the assessment need to change the status of assessment and send complition date if completed
export const usePUTtSupplierAsseStatus = () => {
  return useMutation({
    mutationKey: ["update-assessment-status"],
    mutationFn: async (data: any) => {
      const payload = { ...data };
      delete data.id;
      return await assessmentsManagementService.put(
        `/assessment-subtenants/${payload.id}`,
        data,
      );
    },
  });
};

export const useGetAssignAssessmentById = (id?: number, enabled?: boolean) => {
  return useQuery({
    queryKey: ["get-assign-assessment-byID", id],
    queryFn: async () => {
      return (
        await assessmentsManagementService.get(`assessment-subtenants/${id}`)
      ).data;
    },
    enabled,
    refetchOnWindowFocus: false,
  });
};
export const useGetAllTags = (tenantId?: number, enabled?: boolean) => {
  return useQuery({
    queryKey: ["get-All-Tags", tenantId],
    queryFn: async () => {
      return (
        await assessmentsManagementService.get(
          `getAllTags?tenantId=${tenantId}`,
        )
      ).data;
    },
    enabled,
    refetchOnWindowFocus: false,
    staleTime: 100000,
  });
};
export const useDeleteAssessmentSubtenatForms = ({
  onSuccess,
}: {
  onSuccess?: () => void | Promise<void>;
}) => {
  return useMutation({
    mutationKey: ["delete-assessment-subtenant-forms"],
    mutationFn: async (id: number | undefined) => {
      return await assessmentsManagementService.delete(
        `/assessment-subtenant-forms/${id}`,
      );
    },
    onSuccess,
  });
};
export const useGetNotificationByTenantId = (id: number | undefined) => {
  return useQuery({
    queryKey: ["get-notificationby-tenatId", id],
    queryFn: async () => {
      return (
        await notificationManagementService.get(
          `/notification/getAllByTenantId/${id}`,
        )
      ).data;
    },
    refetchOnWindowFocus: false,
  });
};

export const useGetLookup = (id: number | undefined, category: string) => {
  return useQuery({
    queryKey: ["get-lookup-data", id, category],
    queryFn: async () => {
      return (
        await axios.get(`${API_BASE_URL_CONTEXT}/lookup`, {
          params: { category: category, tenantId: id },
        })
      ).data;
    },
    refetchOnWindowFocus: false,
  });
};
