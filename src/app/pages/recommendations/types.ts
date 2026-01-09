export type recommandationProps = {
  status: number;
  message: string;
  data: KPI[];
};

export type KPI = {
  id: number;
  tenantId: number;
  kpiId: number;
  kpiName: string;
  kpiIndicator: string | null;
  kpiCategory: string;
  kpiShortName: string;
  kpiType: number;
};
