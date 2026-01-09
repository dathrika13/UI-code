// interface createOrgType {
//   locationName: string;
//   tenantId: string;
//   locationId?: string | number;
// }

// interface updateOrgType {
//   locationName: string;
//   tenantId: string;
//   locationId?: string | number | null;
//   logo: Array<string>;
// }

interface generalInfoType {
  brand: string;
  address1: string;
  address2: string;
  state: string;
  pincode: number;
  city: string;
  country: string;
  region: string;
  description: string;
  logo?: File | undefined;
}

interface updateOrgType {
  locationName: string;
  tenantId?: number;
  locationId?: string | number | null;
  logo: Array<string>;
}

interface createOrgType {
  locationName: string;
  tenantId?: number;
  locationId?: string | number | null;
}
interface updateUserMap {
  userId?: number;
  parentId?: number;
}

interface createUserMap {
  type: string;
  userId?: number;
  parentId?: number;
}

interface createOfficeType {
  locationName: string;
  address1: string;
  address2: string;
  state: string;
  zip: string | number;
  city: string;
  country: string;
  locationId: number;
  ownerId?: number;
  id?: number;
  tenantId?: number;
}

interface countryList {
  id: number;
  tenantId: number;
  category: string;
  categoryValue: string;
}

interface stateListType {
  id: number;
  tenantId: number;
  category: string;
  categoryValue: string;
  parentCategory: string;
  parentCategoryValue: string;
}

interface complianceSettingType {
  id?: number | null;
  aggrType: string;
  parentId: string;
  childId: number[];
}
