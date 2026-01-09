import { useMutation } from "@tanstack/react-query";
import { insightService } from ".";

export const useImport = () => {
  return useMutation({
    mutationKey: ["import-file"],
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);

      return await insightService.post("/uploadCSV", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    },
  });
};


