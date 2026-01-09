import { AnyAaaaRecord } from "node:dns";

export type NewSuppliersData = {
  id: any;
  name: string;
  displayName: string;
  pcFirstName: string;
  pcLastName: string;
  pcEmail: string;
  pcMobilePhoneNumber: number | null;
  pcBusinessPhoneNumber: number | null;
  hqCountry: string;
  defLang: string;
  logo: Blob | null;
  defCurrency: string;
  esgScore: string | number;
  badge: string;
  tags: string;
  sbtiTarget: string;
  status: string;
  tenantAddresses: Address[];
  tenantTypes: { type: string }[];

  tenantContacts: {
    firstName?: string;
    lastName?: string;
    email?: string;
    workPhone?: string | number;
    mobile?: string | number;
  }[];
  uidValue: string;
  uidType: string | number;
  category?: string;
  type?: string;
  tier: string;
  hierarchyLevel: string | { label: string; value: string };
  score?: number;
  totalCo2?: number;
  totalCarbonEmissions?: number;
  allocation?: number;
};

export type settingSuppliersData = {
  id: any;
  name: string;
  displayName: string;
  pcFirstName: string;
  pcLastName: string;
  pcEmail: string;
  pcMobilePhoneNumber: number | null;
  pcBusinessPhoneNumber: number | null;
  tags: string[];
  hqCountry: string;
  defLang: string;
  logo: Blob | null;
  defCurrency: string;
  esgScore: string | number;
  badge: string;
  sbtiTarget: string;
  status: string;
  uidValue: string;
  uidType: string | number;
  category?: string;
  type?: string;
  tier: string;
  score?: number | null;
  totalCo2?: number | null;
  totalCarbonEmissions?: number | null;
  allocation?: number | null;
};

export type contactDetails = {
  tenantContacts: [
    {
      firstName?: string;
      lastName?: string;
      email?: string;
      workPhone?: string | number;
      mobile?: string | number;
    },
  ];
};

export type Contactaddress = {
  tenantAddresses: Address[];
};

export type SuppliersData = {
  sbtiTarget: any;
  tags: string;
  id: any;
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
  score?: number;
  totalCo2?: number;
  totalCarbonEmissions?: number;
  allocation?: number;
};

export type Invite = {
  name: string;
  uidType: null;
  uidValue: null;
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
  score?: number;
  totalCo2?: number;
  totalCarbonEmissions?: number;
};

export type FormAddress = {
  id: string;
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
