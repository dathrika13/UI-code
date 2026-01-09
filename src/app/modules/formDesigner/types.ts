export type FormProps = {
  id: number;
  created_on: number;
  last_updated_on: number;
  created_by: string;
  last_updated_by: string;
  title: string;
  status: string;
  formDesignerJson: [FormDesignerJson];
  _deleted: boolean;
  formCategory: string;
  tenantId: number;
};

export type FormDesignerJson = {
  id: number;
  created_on: number;
  last_updated_on: number;
  created_by: string;
  last_updated_by: string;
  formId: string;
  metaData: unknown;
  version: number;
  formDesigner: number;
  _deleted: boolean;
  status: string;
};

export type EsgCalculator = {
  id: number;
  trancparencyFactor: string;
  metarialityFactor: string;
  sentimentFactor: string;
};

interface INotification {
  id: number;
  bcc: string[];
  cc: string[];
  content: string;
  notificationName: string;
  notificationType: string;
  subject: string;
  to: string[];
}
