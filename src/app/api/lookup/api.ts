import { useMutation, useQuery } from "@tanstack/react-query";
import { lookupService } from ".";
import axios from "axios";

const API_BASE_URL_CONTEXT = `${import.meta.env.REACT_APP_API_URL}/core`;

export const useGetCountries = () => {
  return useQuery({
    queryKey: ["get-countries"],
    queryFn: async () => {
      return (
        await lookupService.get("/lookup", { params: { category: "COUNTRY" } })
      ).data;
    },
    staleTime: 10000,
    refetchOnWindowFocus: false,
  });
};

export const useGetCalculatorTypes = () => {
  return useQuery({
    queryKey: ["get-calculator-type"],
    queryFn: async () => {
      return (
        await lookupService.get<any[]>("/lookup", {
          params: { category: "CALCULATOR_TYPE" },
        })
      ).data;
    },
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });
};

export const useGetStates = (country: string) => {
  return useQuery({
    queryKey: ["get-country-states", country],
    queryFn: async () => {
      if (!country) {
        return;
      }
      return (
        await lookupService.get("/lookup", {
          params: { category: "STATE", parentCategory: country },
        })
      ).data;
    },
    enabled: !!country,
    staleTime: 10000,
    refetchOnWindowFocus: false,
  });
};

export const useGetCurrency = () => {
  return useQuery({
    queryKey: ["get-currencies"],
    queryFn: async () => {
      return (
        await lookupService.get("/lookup", {
          params: { category: "CURRENCY" },
        })
      ).data;
    },
    staleTime: 10000,
    refetchOnWindowFocus: false,
  });
};

export const useGetNotificationTypes = (id: number | undefined) => {
  return useQuery({
    queryKey: ["get-NotificationTypes", id],
    queryFn: async () => {
      return (
        await axios.get(`${API_BASE_URL_CONTEXT}/lookup`, {
          params: { category: "NOTIFICATION_TYPE", tenantId: id },
        })
      ).data;
    },
    refetchOnWindowFocus: false,
    staleTime: 10000,
  });
};

//languages apis

export const useAiChatBoatLoading = () => {
  return useMutation({
    mutationKey: ["Loading-chatBoat"],
    mutationFn: async ({ data }: { data: any }) => {
      return axios
        .post(
          `${import.meta.env.REACT_APP_API_URL}/ai/ai-services/ping_gpt`,
          data,
        )
        .then((d) => d.data);
    },
  });
};

export const useAiChatBoatQuestionNaswer = () => {
  return useMutation({
    mutationKey: ["chatBoat-question-answer"],
    mutationFn: async ({ data }: { data: ChatBoatGenericPayload }) => {
      return axios
        .post(
          `${import.meta.env.REACT_APP_API_URL}/ai/ai-services/ping_gpt`,
          data,
        )
        .then((d) => d.data);
    },
  });
};
