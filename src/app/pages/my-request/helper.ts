import { FormValues } from "../kpi-metrics/component/metricSchema";
import * as yup from "yup";
export function Filetype(file: File): string {
  let extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  const mimeType = file.type;

  const fileTypesMap: Record<string, string> = {
    xls: "xlsx", // Normalize older Excel format
    xlsx: "xlsx",
    doc: "docx", // Normalize older Word format
    docx: "docx",
    pdf: "pdf",
  };

  // Checking MIME type
  // Checking MIME type
  if (mimeType === "application/pdf") {
    extension = "pdf"; // PDF file
  } else if (
    mimeType ===
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  ) {
    extension = "xlsx"; // Modern Excel file
  } else if (mimeType === "application/vnd.ms-excel") {
    extension = "xls"; // Older Excel file
  } else if (
    mimeType ===
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    extension = "docx"; // Modern Word file
  } else if (mimeType === "application/msword") {
    extension = "doc"; // Older Word file
  }

  return fileTypesMap[extension] || extension;
}
export function FilterQuestionFromListAterCreateMetrics(
  questionList: QuestionDataType[],
  kpiList: FormValues[],
): FormValues[] {
  return kpiList.filter((kpi) =>
    questionList.some((q) => q.question === kpi.kpiName),
  );
}
export function FilterQuestionFromListAterCreateMetricsMaxKPIID(
  questionList: QuestionDataType[],
  kpiList: FormValues[],
): FormValues[] {
  // Create a Map to store the kpi with the max kpiId for each kpiName
  const kpiMap = new Map<string, FormValues>();

  kpiList.forEach((kpi) => {
    if (questionList.some((q) => q.question === kpi.kpiName)) {
      // If kpiName already exists in the map, update only if new kpiId is higher
      if (
        !kpiMap.has(kpi.kpiName) ||
        kpi.kpiId! > kpiMap.get(kpi.kpiName!)!.kpiId!
      ) {
        kpiMap.set(kpi.kpiName, kpi);
      }
    }
  });

  // Convert Map values to an array
  return Array.from(kpiMap.values());
}

// For new question format which is coming from ai services

export function FilterQuestionFromListAterCreateMetricsMaxAIQuestion(
  questionList: QuestionsArray,
  kpiList: FormValues[],
): FormValues[] {
  // Create a Map to store the kpi with the max kpiId for each kpiName
  const kpiMap = new Map<string, FormValues>();

  kpiList.forEach((kpi) => {
    if (questionList.some((q) => q.Question === kpi.kpiName)) {
      // If kpiName already exists in the map, update only if new kpiId is higher
      if (
        !kpiMap.has(kpi.kpiName) ||
        kpi.kpiId! > kpiMap.get(kpi.kpiName!)!.kpiId!
      ) {
        kpiMap.set(kpi.kpiName, kpi);
      }
    }
  });

  // Convert Map values to an array
  return Array.from(kpiMap.values());
}
export const matchKpiWithQuestions = (
  kpis: FormValues[],
  questions: Question[],
) => {
  return questions
    .map((question) => {
      const matchingKpi = kpis.find((kpi) => kpi.kpiName === question.Question);
      if (matchingKpi) {
        return { kpiId: matchingKpi.kpiId, response: question.Answer };
      }
      return null;
    })
    .filter(Boolean); // Remove null values
};
export function FormatQuestionForServeyJs(
  question: FormValues[],
  title: string | undefined,
) {
  const data = question?.map((el) => {
    return {
      title: el?.kpiName || el?.name,
      type: +el?.kpiType === 8 ? "boolean" : "text",
      name: el?.kpiId!!.toString(),
    };
  });
  const formatedAssessments = {
    title: title,
    logoPosition: "right",
    pages: [
      {
        name: "page1",
        elements: data,
      },
    ],
  };
  return formatedAssessments;
}
export const epochToDate = (epoch) => {
  if (!epoch) return "";
  const date = new Date(epoch);
  return date.toISOString().split("T")[0];
};
export const validationSchema = yup.object({
  requester: yup.string().required("Requester is required"),
  email: yup
    .string()
    .required("Email is Required") // Check for required first
    .email("Invalid email format") // Then validate email format
    .test(
      "is-company-email",
      "Email domain cannot be 'redwoods'",
      (value: any) => {
        if (!value) return false; // Ensures a value is provided

        const emailParts = value.split("@");
        if (emailParts.length !== 2) return false; // Ensure a valid email format

        const domainParts = emailParts[1].split("."); // Split domain by '.'
        if (domainParts.length < 2) return false; // Ensure it has at least a domain and TLD

        const domainName = domainParts[0].toLowerCase(); // Extract only the domain name before the TLD

        // Check if the domain name is exactly "redwoods"
        if (domainName === "redwoods") {
          return false; // Fail validation if the domain name is exactly "redwoods"
        }

        return true; // Pass validation otherwise
      },
    ),

  contact: yup.string().required("User is required"),
  user: yup.string().required("User is required"),
  dueDate: yup.date().required("Due Date is required"),
  // url: yup.string().required("url is required").optional(),
  // notes: yup.string().required("Notes are required").optional(),
  Priority: yup.string().required("Priority is required"),
  category: yup.string().required("Category is required"),
  client: yup.string().when(["category", "template"], {
    is: (category: string, template: string) =>
      category === "PDF Edit / Processing" && template === "berlin_jhansy_1",
    then: () => yup.string().required("Client Name is required"),
    otherwise: () => yup.string().optional(),
  }),

  project: yup.string().when(["category", "template"], {
    is: (category: string, template: string) =>
      category === "PDF Edit / Processing" && template === "berlin_jhansy_1",
    then: () => yup.string().required("Project Name is required"),
    otherwise: () => yup.string().optional(),
  }),

  "project-no": yup.mixed().when(["category", "template"], {
    is: (category: string, template: string) =>
      category === "PDF Edit / Processing" && template === "berlin_jhansy_1",
    then: () =>
      yup
        .number()
        .typeError("Project No must be a number")
        .required("Project No is required")
        .positive("Project No must be a positive number"),
    otherwise: () => yup.mixed().optional(),
  }),

  // version: yup.mixed().when('category', {
  //   is: 'PDF Edit / Processing',
  //   then: () => yup.number()
  //     .typeError("Version must be a number")
  //     .required("Version is required")
  //     .positive("Version must be a positive number"),
  //   otherwise: () => yup.mixed().optional()
  // }),
  // template: yup.string().when('category', {
  //   is: 'PDF Edit / Processing',
  //   then: () => yup.string().required("Template is required"),
  //   otherwise: () => yup.string().optional()
  // }),
});

export const mapPayloadForSaveMetrics = (
  questionData: Question[],
  category: string,
  tenantId?: number,
) => {
  let isAns = false;
  if (!questionData) {
    return { Q: [], isAns: isAns };
  }
  const updatedQuestion = questionData.map((q: Question) => {
    if (!isAns) {
      if (q.Answer) {
        isAns = true;
      }
    }
    return {
      kpiName: q.Question,
      rwKpiUnits: "text",
      kpiType:
        q.Question_type.toLowerCase() === "text"
          ? "7"
          : q.Question_type.toLowerCase() === "boolean"
            ? "8"
            : "99",
      kpiCategory: category,
      id: null,
      tenantId: tenantId,
      kpiId: null,
      kpiIndicator: null,
      kpiShortName: "",
      tags: "",
      color: "",
      isKeyMetric: true,
      recommendation: "",
      rwKpiResponse: "",
    };
  });
  return { Q: updatedQuestion, isAns: isAns };
};
