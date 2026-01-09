export type SuppliersData = {
  tags: string;
  sbtiTarget: number;
  id: string;
  name: string;
  displayName: string;
  pcFirstName: string;
  pcLastName: string;
  pcEmail: string;
  pcMobilePhoneNumber: number;
  pcBusinessPhoneNumber: number;
  hqCountry: string;
  defLang: string;
  logo: Blob | null;
  defCurrency: string;
  esgScore: string | number;
  badge: string;
  status: string;
  tenantAddresses: Address[];
  tenantTypes: { type: string }[];
  tenantContacts: [
    {
      firstName?: string;
      lastName?: string;
      email?: string;
      workPhone?: string | number;
      mobile?: string | number;
    },
  ];
  uidValue: string;
  uidType: string;
  category?: string;
  type?: string;
  tier: string;
  hierarchyLevel: string | { label: string; value: string };
  answeredKpis?: number;
  attachmentCount?: number;
  score?: number;
  totalCo2?: number;
  totalCarbonEmissions?: number;
  allocation: number;
};

export type Invite = {
  id: string;
  name: string;
  uidType: null;
  uidValue: any;
  other?: string;
  displayName: null;
  pcFirstName: string;
  pcLastName: string;
  pcEmail: string;
  pcMobilePhoneNumber?: number | string;
  pcBusinessPhoneNumber?: number | string;
  logo: null;
  status: string;
  hqCountry: null;
  defLang: null;
  defCurrency: null;
  esgScore: null;
  badge: null;
  hierarchyLevel: null;
  category: null;
  tier: null;
  type: string;
  tenantAddresses: [];
  tenantContacts: [];
  tenantData: [];
};

export type FormAddress = {
  id: string;
  uuid: string;
  addressType: string;
  street1: string;
  street2: string;
  city: string;
  state: string;
  country: string;
  locale: string;
  currency: string;
};

export type Address = {
  id: string;
  uuid: string;
  addressType: string;
  street1: string;
  street2: string;
  city: string;
  state: string;
  country: string;
  locale: string;
  currency: string;
};

export type SupplierData = {
  key: string;
  value: string;
};

export type CountryData = {
  id: number;
  category: string;
  categoryValue: string;
};

export type StateData = {
  id: number;
  category: string;
  categoryValue: string;
  parentCategory: string;
  parentCategoryValue: string;
};

export type CurrencyData = {
  id: number;
  category: string;
  categoryValue: string;
};
