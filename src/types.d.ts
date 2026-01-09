// declare module 'bpmn-js-color-picker'
declare interface INode {
  id: number;
  label: string;
  value: string | number;
  icon?: unknown | any;
  level: string | null;
  children: INode[];
  parentNode: INode;
  name: string;
  ycoordinate?: number;
  xcoordinate?: number;
  description?: string;
  color?: string;
  visibility?: boolean;
}

declare interface ICreateNode {
  label: string;
  value: string | number;
  icon?: File;
  level?: string | null;
  parentNode?: {
    id: string;
  };
  description: string;
  name: string;
}
interface TimeoutData {
  category: string;
  companyName: string;
  fromDate: number;
  id: number;
  illness: number;
  injuries: number;
  period: string;
  toDate: number;
}

interface EmployeeFatality {
  id: number;
  companyName: string;
  category: string;
  period: string;
  fromDate: number;
  toDate: number;
  employeeFatal: number;
  contractFatal: number;
  esgYear: number;
}

type GENDER = {
  id: number;
  companyName: string;
  category: string;
  period: string;
  fromDate: Date;
  toDate: Date;
  female: number;
  nonBinary: number;
  preferNotToSay: number;
  male: number;
};

interface ProjectedScore {
  id: number;
  companyName: string;
  year: number;
  category: string;
  environment: string;
  social: string;
  governance: string;
  esgTotal: number;
  esgMonth: number;
  percentage: number;
  highLow: number;
}

type CEOPLEDGE = {
  id: number;
  companyName: string;
  year: number;
  longDescription: string;
  shortDescription: string;
  link: string;
};
type TIMELINEHOME = {
  id: number;
  companyName: string;
  year: number;
  longDescription: string;
  shortDescription: string;
  link: string;
  category: string;
  attachmentName: string;
  status: string;
  timelineDate: number;
};

type FOOTPRINTS = {
  fromDate: any;

  // scope1(scope1: any): unknown;
  id: number;
  companyName: string;
  supplierName: string;
  description: string;
  period: string;
  year: number;
  month: string;
  scope1: number;
  scope2: number;
  scope3: number;
  others: number;
  createdBy: string;
  createdTime: number;
  updatedBy: string;
  updatedTime: number;
  isDeleted: null | boolean;
  esgYear: number;
};
type RECOMMENDATIONS = {
  id: number;
  companyName: string;
  longDescription: string;
  shortDescription: string;
  link: string;
};

interface RISKANALYTICS {
  id: number;
  companyName: string;
  country: string;
  value: number;
}

interface EmployeeCreatedData {
  id: number;
  companyName: string;
  category: string;
  period: string;
  fromDate: number;
  toDate: number;
  numberOfHires: number;
}

interface SocialSpendData {
  id: number;
  companyName: string;
  category: string;
  period: string;
  fromDate: number;
  toDate: number;
  category: string;
  description: string;
  salaries: number;
  benefits: number;
  csr: number;
  wellBeings: number;
  others: number;
  esgYear: number;
}

interface DashboardSpend {
  id: number;
  companyName: string;
  category: string;
  period: string;
  fromDate: number;
  toDate: number;
  category: string;
  description: string;
  salaries: number;
  benefits: number;
  csr: number;
  wellBeings: number;
  others: number;
  envEnergy: number;
  envOthers: number;
  envWaste: number;
  envWater: number;
  esgYear: number;
  value: number;
}
interface ghgListWaste {
  biolerEffiPercent: null;
  calculatorType: string;
  created_by: null;
  created_on: null;
  disposalMethod: string;
  electricityPurchased: null;
  fromDate: string;
  fuelCombusted: null;
  fuelState: null;
  gas: null;
  gridSubRegion: string;
  gridSubRegion: string;
  id: number;
  last_updated_by: null;
  last_updated_on: null;
  offpurchaseMetricTons: null;
  period: string;
  purchaseAmountInLb: number;
  purchaseAmountInLb: number;
  quantityCombusted: null;
  scopeType: string;
  sourceAreaSqFt: null;
  sourceDescription: string;
  sourceId: string;
  steamPurchased: null;
  tenantId: number;
  toDate: string;
  totalMiles: null;
  units: string;
  vehicleType: null;
  wasteMaterial: string;
  wasteWeight: number;
  _deleted: boolean;
}

interface DashboardSpend {
  id: number;
  companyName: string;
  category: string;
  period: string;
  fromDate: number;
  toDate: number;
  category: string;
  description: string;
  salaries: number;
  benefits: number;
  csr: number;
  wellBeings: number;
  others: number;
  envEnergy: number;
  envOthers: number;
  envWaste: number;
  envWater: number;
}
interface ghgListWaste {
  biolerEffiPercent: null;
  calculatorType: string;
  created_by: null;
  created_on: null;
  disposalMethod: string;
  electricityPurchased: null;
  fromDate: string;
  fuelCombusted: null;
  fuelState: null;
  gas: null;
  gridSubReason: null;
  id: number;
  last_updated_by: null;
  last_updated_on: null;
  offpurchaseMetricTons: null;
  period: string;
  purchaseAmountInLb: null;
  quantityCombusted: null;
  scopeType: string;
  sourceAreaSqFt: null;
  sourceDescription: string;
  sourceId: string;
  steamPurchased: null;
  tenantId: number;
  toDate: string;
  totalMiles: null;
  units: string;
  vehicleType: null;
  wasteMaterial: string;
  wasteWeight: number;
  _deleted: boolean;
}
interface ESGScore {
  id: number;
  companyName: string;
  category: string;
  period: string;
  fromDate: number;
  toDate: number;
  category: string;
  social: number;
  environment: number;
  governance: number;
  esgTotal: number;
  esgMonth: string;
  percentage: number;
  highLow: string;
  esgYear: number;
}

interface INotification {
  id: number;
  bcc: string;
  cc: string;
  content: string;
  notificationName: string;
  notificationType: string;
  subject: string;
  recipients: string;
  tenantId: number | undefined;
}
interface Iprojecttracker {
  id: number;
  projectTitle: string;
  owner: string;
  priority: string;
  startDate: string;
  endDate: string;
  progress: number;
  status: string;
  estimatedBudget: number;
  location: string;
}
interface Entity {
  socialGen?: string;
  generic?: string;
  rowId?: number;
  projectDescription?: string;
  flightLength?: string;
  passengerMiles?: number | undefined;
  totleMiles?: number | undefined;
  id?: number;
  tenantId: number;
  gas?: string;
  purchaseAmountInLb?: number;
  offpurchaseMetricTons?: number;
  vehicleType?: string;
  wasteMaterial?: string;
  disposalMethod?: string;
  wasteWeight?: number | undefined;
  totalMiles?: number;
  sourceAreaSqFt?: number;
  fuelCombusted?: string;
  fuelState?: string;
  quantityCombusted?: number;
  units: string;
  gridSubReason?: string;
  electricityPurchased?: number;
  biolerEffiPercent?: number;
  steamPurchased?: number;
  created_on?: unknown;
  last_updated_on?: unknown;
  created_by?: unknown;
  last_updated_by?: unknown;
  _deleted?: unknown;
  sourceDescription: string;
  sourceId: any;
  projectdescription?: string;
  offsetPurchased?: number;
  co2_Emissions: number | string;
  ch4_Emissions: number | string;
  n2o_Emissions: number | string;
  co2_Emission_Units: string;
  fromDate: number | string;
  toDate: number | string;
  esgYear: number | string;
  streamPurchased?: number;
  biolerEffiPercent?: number;
  fuelType?: string;
  sourceArea?: number;
  fuelCombusted?: string;
  fuelState?: string;
  quantityCombusted?: number;
  co2_Equivalent?: number;
  gas?: string;
  gasGwp?: string | number;
  purchesedAmount?: number;
  inventoryChange?: number;
  transferredAmount?: number;
  capacityChange?: number;
  newUnitsCharge: number;
  newUnitsCapacity?: number;
  existingUnitsRecharge: number;
  disposedUnitsCapacity: number;
  disposedUnitsRecovered: number;
  unitCapacity?: number;
  equipmentType?: string;
  capacityOperatingUnits?: number;
  disposedUnitsCapacity?: number;
  sourceId?: string;
  gas?: string;
  fuelUsage?: number;
  vehicleYear?: number | string;
  onRoadNonRoad?: string;
  categoryNameService: string;
  HeaderValueGetterFunc: any;
}

interface IBasePayload {
  sourceId: string;
  sourceDescription: string;
  tenantId: number;
  units: string;
  emission_units?: string;
  esgYear: string | number;
  fromDate: string | number;
  toDate: string | number;
  calculatorType: string;
  period: string;
  scopeType?: string;
}

interface IStationaryPayload extends IBasePayload {
  sourceAreaSqFt: number;
  fuelCombusted: string;
  fuelState: string;
  quantityCombusted: number;
  units: string;
  co2_Equivalent_Units?: string;
  n2o_Emission_Units?: string;
  ch4_Emission_Units?: string;
  co2_Emission_Units?: string;
  co2_Equivalent?: number;
}

interface IWastePayload extends IBasePayload {
  wasteMaterial: string;
  wasteWeight: number;
  disposableMethod?: string;
  co2_Equivalent_Units?: string;
  n2o_Emission_Units?: string;
  ch4_Emission_Units?: string;
  co2_Emission_Units?: string;
  co2_Equivalent?: number;
}
interface IPGPayload extends IBasePayload {
  gas: string;
  // gasGwp: string | number;
  purchaseAmountInLb?: number;
  co2_Equivalent?: number;
  co2_Equivalent_Units?: string;
  n2o_Emission_Units?: string;
  ch4_Emission_Units?: string;
  co2_Emission_Units?: string;
}

interface ElectricityPayload extends IBasePayload {
  sourceAreaSqFt?: number;
  gridSubReason: string;
  electricityPurchased: number;
  co2_Equivalent?: number;
  co2_Equivalent_Units?: string;
  n2o_Emission_Units?: string;
  ch4_Emission_Units?: string;
  co2_Emission_Units?: string;
}

interface ac1 extends IBasePayload {
  gas: string;
  // gasGwp: "",
  inventoryChange: number;
  transferredAmount: number;
  capacityChange: number;
  co2_Emissions: number | string;
  co2_Equivalent?: number;
  co2_Equivalent_Units?: string;
  n2o_Emission_Units?: string;
  ch4_Emission_Units?: string;
  category?: string;
  co2_Emission_Units?: string;
}

interface ac3 extends IBasePayload {
  gas: string;
  co2_Equivalent?: number;
  co2_Emissions: number | string;
  co2_Equivalent_Units?: string;
  n2o_Emission_Units?: string;
  ch4_Emission_Units?: string;
  category?: string;
  co2_Emission_Units?: string;
  equipmentType?: string;
  capacityOperatingUnits?: number;
  disposedUnitsCapacity?: number;
  sourceId?: string;
  gas?: string;
  newUnitsCharge?: number;
}

interface ac2 extends IBasePayload {
  gas: string;
  // gasGwp: number | string;
  co2_Equivalent?: number;
  category?: string;
  co2_Equivalent_Units?: string;
  n2o_Emission_Units?: string;
  ch4_Emission_Units?: string;
  co2_Emission_Units?: string;
  newUnitsCharge: number;
  newUnitsCapacity?: number;
  existingUnitsRecharge: number;
  disposedUnitsCapacity: number;
  disposedUnitsRecovered: number;
}

interface FireSuppPayload extends IBasePayload {
  gas: string;
  // gasGwp: number | string;
  inventoryChange: number;
  transferredAmount?: number;
  capacityChange: number;
  co2_Equivalent?: number;
  category?: string;
  co2_Equivalent_Units?: string;
  n2o_Emission_Units?: string;
  ch4_Emission_Units?: string;
  co2_Emission_Units?: string;
  calculatorType?: string;
}
interface FireSuppPayload2 extends IBasePayload {
  gas: string;
  // gasGwp: number | string;
  co2_Equivalent?: number;
  category?: string;
  co2_Equivalent_Units?: string;
  n2o_Emission_Units?: string;
  ch4_Emission_Units?: string;
  co2_Emission_Units?: string;
  newUnitsCharge: number;
  newUnitsCapacity?: number;
  existingUnitsRecharge: number;
  disposedUnitsCapacity: number;
  disposedUnitsRecovered: number;
}

interface FireSuppPayload3 extends IBasePayload {
  co2_Equivalent?: number;
  category?: string;
  co2_Equivalent_Units?: string;
  n2o_Emission_Units?: string;
  ch4_Emission_Units?: string;
  co2_Emission_Units?: string;
  equipmentType?: string;
  unitCapacity?: number;
  gas?: string;
  // gasGwp?: number | string;
  sourceId?: string;
  startDateNow?: string | undefined;
  endDateNow?: string | undefined;
}

interface StreamPayload extends IBasePayload {
  sourceAreaSqFt: number;
  fuelCombusted: string;
  biolerEffiPercent: number;
  steamPurchased: number;
  co2_Equivalent_Units?: string;
  co2_Equivalent?: number;
  n2o_Emission_Units?: string;
  ch4_Emission_Units?: string;
  co2_Emission_Units?: string;
}

interface IUpstreamPayload extends IBasePayload {
  totalMiles: number;
  vehicleType: string;
  category?: string;
  n2o_Emission_Units?: string;
  ch4_Emission_Units?: string;
  co2_Emission_Units?: string;
  co2_Equivalent_Units?: string;
  co2_Equivalent?: number;
}
interface IUpstreamPayload2 extends IBasePayload {
  totalMiles: number;
  vehicleType: string;
  category?: string;
  n2o_Emission_Units?: string;
  ch4_Emission_Units?: string;
  co2_Emission_Units?: string;
  co2_Equivalent_Units?: string;
  co2_Equivalent?: number;
}

interface IOffsetPayload extends IBasePayload {
  offpurchaseMetricTons: number;
}

interface IBasePayload {
  sourceId: string;
  sourceDescription: string;
  tenantId: number;
  units: string;
  emission_units: string;
  esgYear: number;
  fromDate: number;
  toDate: number;
  calculatorType: string;
  period: string;
}

interface IWastePayload extends IBasePayload {
  wasteMaterial: string;
  wasteWeight: number;
  disposableMethod: string;
}

interface IWASTE {
  id: number | undefined;
  calculatorType: string;
  sourceId: string;
  ghgEmissionsEntityList: Entity[];
  ghgEmissionsEntityList: any[];
  scopeType: string;
  tenantId: number;
  period: string;
  fromDate: Date;
  toDate: Date;
}

interface IFileUpload {
  id: number | undefined;
  description: string;
  name: string;
  uploadedBy: string;
  fileType: string;
  createdOn: string;
  createdBy: string;
  entityId: number | string;
}
interface IImport {
  file: File;
}

interface SocialImpactData {
  id: number;
  companyName: string;
  category: string;
  period: string;
  fromDate: number;
  toDate: number;
  alcohol: number;
  gambling: number;
  tobacco: number;
  armaments: number;
  firearms: number;
  forceLabour: number;
}
interface UserRoles {
  created_by: string;
  created_on: number | null;
  id: number;
  is_deleted: boolean;
  last_updated_by: string;
  last_updated_on: number | null;
  roleName: string;
  userRoleStatus: string;
}
interface IContextUser {
  currency: string;
  email: string;
  firstName: string;
  hqCountry: string;
  language: string;
  lastName: string;
  middleName: string;
  picture: string;
  tenantId: number;
  type: string;
  userName: string;
  userRoles: UserRoles[];
  companyName: string;
  preferences: any;
}
interface DashboardPermission {
  dashboardName: string;
}
interface IPermission {
  roleName: string;
  roleTexts: string[];
  roleType: string;
  status: string;
  tenantId: string;
  permissions: { screenName: string; permissionName: string }[];
  dashboardPermissions: DashboardPermission[];
}

interface IUser {
  role: any;
  id: number;
  userName: string;
  type: string;
  picture: string;
  custSuppId: number;
  password: string;
  validFrom: number;
  email: string;
  validTo: number;
  workPhone: number;
  firstName: string;
  lastName: string;
  middleName: string;
  userStatus: string;
  mobilePhone: number;
  language: string;
  created_by: string;
  is_deleted: boolean;
  created_on: number;
  last_updated_by: string;
  last_updated_on: string;
}

enum FilterType {
  QUARTER = "QUARTER",
  MONTHLY = "MONTHLY",
  YEARLY = "YEARLY",
  CUSTOM = "CUSTOM",
}

interface emailSchema {
  id: number;
  bcc: string[];
  cc: string[];
  content: string;
  emailFrom: string;
  subject: string;
  recipients: string;
}
// creating temporary schema for email untill it is not managed from backend
// once api is completed from backend then use emailSchema in index.ts in useCreateEmailTemplate in functions
interface tempEmailData {
  from: string;
  to: string;
  subject: string;
  bcc: string[];
  cc: string[];
  html: string;
}

interface BaseDashboardFilters {
  fromDate?: any;
  toDate?: any;
  yearselection?: any;
  quarter: any;
  month: any;
  period: "M" | "Y" | "Q" | "C";
  year?: any;
}

interface BaseResponse<T> {
  body: any;
  data: T & { fromDate?: number; toDate?: number };
  status: number;
  code: string;
  message: string;
  errors: null | any;
  totalElements: number;
}

interface RowData {
  id: boolean;
  kpiId: string | number;
  kpiShortname: string | null;
  value: {
    2021?: number | null;
    2022?: number | null;
    2023?: number | null;
    2024?: number | null;
  };
  units: string | null;
  kpiIndicator: number | null;
  category: string;
  kpiType: number;
  rwKpiUnits: string | null;
  sector: {
    type: string;
    name: string;
    min: number | null;
    max: number | null;
    med: number | null;
  };
  industry: {
    type: string;
    name: string;
    min: number | null;
    max: number | null;
    med: number | null;
  };
  name: string;
  children?: null;
}

interface ReportData {
  CanClone: boolean;
  CanCopy: boolean;
  CanCreateItem: boolean;
  CanDelete: boolean;
  CanDownload: boolean;
  CanMove: boolean;
  CanOpen: boolean;
  CanRead: boolean;
  CanSchedule: boolean;
  CanWrite: boolean;
  CategoryId: string;
  CategoryName: string;
  CreatedByDisplayName: string;
  CreatedById: number;
  CreatedDate: string;
  Description: string;
  Id: string;
  ItemCreatedDate: string;
  ItemModifiedDate: string;
  ItemType: number;
  ModifiedByFullName: string;
  ModifiedById: number;
  ModifiedDate: string;
  Name: string;
  ReportId: string;
  Tags: [];
}

interface KpiData {
  value?: any;
  id?: number; // Optional field
  kpiId: number;
  kpiShortname: string;
  value: Record<string, number | null>;
  units: string | null;
  kpiIndicator: string | null;
  category: string;
  kpiType: number;
  rwKpiUnits: string;
  sector: {
    type: string;
    name: string;
    min: number | null;
    med: number | null;
    max: number | null;
  };
  industry: {
    type: string;
    name: string;
    min: number | null;
    max: number | null;
    med: number | null;
  };
  name: string;
  isUpdated: boolean;
  tags?: string | null;
  color?: string | null;
  recommendation?: string | null;
  responseId?: number;
  isKeyMetrics?: boolean;
  tenantId?: number;
}

interface KpiDetails {
  id: number;
  tenantId?: number;
  kpiId: number;
  kpiName: string;
  kpiIndicator: string | null;
  kpiCategory: string;
  kpiShortName: string;
  kpiType: number;
  rwKpiUnits: string;
  recommendation: string;
  tags: string | null;
  color: string | null | backgroundColor | Color;
  isKeyMetric?: boolean;
  value?: any;
}
interface QuestionDataType {
  question: string;
  type: string;
  response: string;
}
interface SubQuestion {
  Question_ID: string;
  Question_type: string;
  Question: string;
  Has_SubQuestion: boolean; // Change from `false` to `boolean`
  SubQuestions: SubQuestion[]; // Allow nested subquestions
  Options: string[];
  Answer: string;
}

interface Question extends SubQuestion {} // Extend from SubQuestion to keep structure consistent

type QuestionsArray = Question[];
interface ReadDocumentByAI {
  type: string;
  year: number;
  company: string;
  ragType: number;
  sourceType: string;
  force: boolean;
  files?: string[];
}
interface ReplaceDocumentAI {
  type: string;
  company: string;
  sourceType: string;
  in_company: string;
  name: string;
  meta_data?: {
    client: string;
    project: string;
    "project-no": string | number;
    version: string | number;
  };
}
interface SingleBarChart {
  id: number | null;
  tenantId: number;
  period: string;
  fromDate: number;
  toDate: number;
  value: number;
  category: string;
  subCategory: string;
  esgYear: number;
}
// Define the type for filters (adjust as per your actual filter structure)
interface BaseDashboardFilters {
  period: string;
  month: string;
  quarter: string;
  year: string;
  yearselection: string;
}

type TagsListType = Record<string, { tags: string[] }>;
interface LocationDashboard {
  id: number;
  locationName: string;
}

type ChatBoatSetupPayload = {
  type: string;
  payload: {
    type: number;
    id: number;
    preSystemInstruct: string;
    context: {
      question: string;
      answer: string;
    }[];
  };
};

type ChatBoatPingPayload = {
  type: string;
  payload: {
    id: number;
    query: string;
  };
};

type ChatBoatGenericPayload = ChatBoatSetupPayload | ChatBoatPingPayload;
