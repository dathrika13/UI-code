import { z } from "zod";
export interface FormValues {
  name?: string;
  id: number | null;
  tenantId: number | undefined;
  kpiId: number | null;
  kpiName: string;
  kpiIndicator: string | null;
  kpiCategory: string;
  kpiShortName: string;
  kpiType: number | string;
  rwKpiUnits: string | null;
  recommendation: string | null;
  tags: string[];
  color: string;
  keyMetric?: boolean;
  isKeyMetric: boolean;
  value?: any;
  score?: number;
  rwKpiResponse?: string;
}
export const kpiSchema = z.object({
  kpiName: z.string().min(1, "Requirement / Question  is required"),
  kpiCategory: z.string().min(1, "Metric category is required"),
  // kpiShortName: z.string().min(1, "Metric Response / Answer is required"),
  kpiType: z
    .union([z.string(), z.number()])
    .refine((value) => value !== "", { message: "Metric type is required" })
    .refine((value) => !isNaN(Number(value)), {
      message: "Metric type must be a valid number",
    }),
  //   tags: z.array(z.string()).min(1, "At least one tag is required"),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Invalid color code"),
});
export const initialValues = {
  id: null,
  tenantId: 0,
  kpiId: null,
  kpiName: "",
  kpiIndicator: null,
  kpiCategory: "",
  kpiShortName: "",
  kpiType: "",
  rwKpiUnits: "",
  recommendation: null,
  tags: [],
  color: "#ffffff",
  isKeyMetric: true,
};
export const metricTypes = {
  "": "Select a metric type",
  "1": "Numerical (MT CO2e)",
  "2": "Numerical (MWh)",
  "3": "Numerical (m3)",
  "4": "Numerical (MT)",
  "5": "Percentage",
  "6": "Count",
  "7": "Text",
  "8": "Boolean",
  "99": "Misc",
};
export const metricTypesReversed = {
  "Select a metric type": "",
  "Numerical (MT CO2e)": "1",
  "Numerical (MWh)": "2",
  "Numerical (m3)": "3",
  "Numerical (MT)": "4",
  Percentage: "5",
  Count: "6",
  Text: "7",
  Boolean: "8",
  Misc: "99",
};
export type Kpi = z.infer<typeof kpiSchema>;
