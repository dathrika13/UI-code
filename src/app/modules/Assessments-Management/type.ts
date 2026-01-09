interface assessmentCreateType {
  id?: number | undefined;
  name: string;
  status: string;
  tenantId: number | undefined;
  assessmentFormRequestDto: {
    formData: string;
    version: string;
    latest: boolean;
  };
  category: string;
}

interface assessmentFormRes {
  id: number;
  formData: string;
  version: string;
  assessmentId: number;
  latest: boolean;
}

interface categoryType {
  id: number;
  tenantId: number;
  category: string;
  categoryValue: string;
}

interface optionType {
  title: string;
  value: string;
  label?: string;
}

interface assignAssignmentType {
  frequency: string;
  toDate: string;
  fromDate: string;
  duration: number;
  noti_tempelate: string;
}

interface assignAssessmentType {
  supplierList: Array<number>;
  assessmentIdList: Array<number>;
  tenantId: number | undefined;
  start: number;
  end: number;
  notificationName: string;
  duration: number;
  frequency: string;
}
