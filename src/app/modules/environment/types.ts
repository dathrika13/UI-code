export type AREA = {
  id: number;
  companyName: string;
  period: string;
  fromDate: Date;
  toDate: Date;
  value: number;
  category: string;
};

export type Scope = {
  id: number;
  companyName: string;
  period: string;
  fromDate: number;
  toDate: number;
  value: number;
  category: string;
  esgYear: number;
};

export type Spend = {
  id: number;
  companyName: string;
  period: string;
  fromDate: number;
  toDate: number;
  category: string;
  description: string;
  envEnergy: number;
  envWater: number;
  envWaste: number;
  envOthers: number;
  esgYear: number;
};

export type Building = {
  buildingName(buildingName: any): unknown;
  id: number;
  companyName: string;
  period: string;
  fromDate: Date;
  toDate: Date;
  value: number;
  category: string;
  esgYear: number;
};

export type Water = {
  value: any;
  id: number;
  companyName: string;
  period: string;
  fromDate: number;
  toDate: number;
  waterWithdrawal: number;
  recycledWater: number;
  category: string;
  esgYear: number;
};

export type Waste = {
  id: number;
  companyName: string;
  period: string;
  fromDate: number;
  toDate: number;
  wasteRecycled: number;
  nonHazardousWaste: number;
  category: string;
  esgYear: number;
};

export type EnergyHeatMap = {
  id: number;
  companyName: string;
  period: string;
  fromDate: number;
  toDate: number;
  electricity: number;
  naturalGas: number;
  renewableEnergy: number;
  category: string;
  esgYear: number;
};

export type EnergyUse = {
  id: number;
  companyName: string;
  period: string;
  fromDate: number;
  toDate: number;
  maximum: number;
  minimum: number;
  average: number;
  category: string;
  esgYear: number;
};

export type SupplierAssessment = {
  id: number;
  companyName: string;
  period: string;
  fromDate: number;
  toDate: number;
  completed: number;
  pending: number;
  noProgress: number;
  category: string;
  esgYear: number;
};

export type EnergyEmission = {
  id: number;
  companyName: string;
  period: string;
  fromDate: number;
  toDate: number;
  value: number;
  category: string;
  esgYear: number;
};

export type EnvironmentTimeline = {
  category: string;
  longDescription: string;
  shortDescription: string;
  attachmentName: string;
  link: string;
  status: string;
  id: number;
  companyName: string;
  timelineDate: number;
};
