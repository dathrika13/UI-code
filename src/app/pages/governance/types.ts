export type BoardData = {
  id: number;
  tenantId: number;
  esgYear: number;
  category: string;
  period: string;
  fromDate: number;
  toDate: number;
  independentDirectors: number;
  minorityCorporateOfficers: number;
  femaleCorporateOfficers: number;
  womenDirectors: number;
};

export type BoardMetrics = {
  link: any;
  shortDescription: any;
  longDescription: any;
  timelineDate: number;
  female: number;
  nonBinary: number;
  preferNotToSay: number;
  male: number;
  id: number;
  tenantId: number;
  esgYear: number;
  category: string;
  period: string;
  fromDate: number;
  toDate: number;
  noOfBoardMembers: number;
  value: number;
};
