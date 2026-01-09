export type DocumentsListProps = {
  status: number;
  message: string;
  data: DocumentsData[];
};

export type DocumentsData = {
  created_by: string;
  created_on: number;
  custSuppId: number;
  description: string;
  entityId: number;
  entityType: string;
  fileType: string;
  id: number;
  last_updated_by: string;
  last_updated_on: number;
  fileName: string;
  sharedUsers: SharedUser;
  type: string;
  url: string;
  lastUpdatedBy: string;
  createdOn: number;
  createdBy: string;
  lastUpdatedOn: number;
  parentFolder: string;
};

export type SharedUser = {
  id: number;
  created_on: number;
  last_updated_on: number;
  created_by: string;
  last_updated_by: string;
  sharedEmailId: string;
  permission: string;
  sharedBy: string | null;
} | null;

export type DocProps = {
  name: string;
  modified: string;
  modifiedBy: string;
};

export type UploadDocPayload = {
  file: File;
  description: string;
  username: string;
};

export type UploadDocResponse = {
  status?: number;
  message?: string;
  data?: string[];
};
