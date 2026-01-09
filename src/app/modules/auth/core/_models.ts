export type AuthModel = {
  email?: string;
  firstName: string;
  lastName: string;
  message: string;
  middleName: string;
  success: boolean;
  tenantId: number;
  token: string;
  userId: number;
  userName: string;
  userStatus: number;
  userType: "ALL" | "Supplier" | "Investor" | "Ngo" | "Customer";
  firstLogin: false;
  refreshToken: string;
  sessionState: string;
  refreshExpiresIn: number;
  expiresIn: number;
  tenantType: string[];
  boldReportsToken: string;
  logo?: Blob | null | undefined;
};

export interface UserAddressModel {
  addressLine: string;
  city: string;
  state: string;
  postCode: string;
}

export interface UserCommunicationModel {
  email: boolean;
  sms: boolean;
  phone: boolean;
}

export interface UserEmailSettingsModel {
  emailNotification?: boolean;
  sendCopyToPersonalEmail?: boolean;
  activityRelatesEmail?: {
    youHaveNewNotifications?: boolean;
    youAreSentADirectMessage?: boolean;
    someoneAddsYouAsAsAConnection?: boolean;
    uponNewOrder?: boolean;
    newMembershipApproval?: boolean;
    memberRegistration?: boolean;
  };
  updatesFromKeenthemes?: {
    newsAboutKeenthemesProductsAndFeatureUpdates?: boolean;
    tipsOnGettingMoreOutOfKeen?: boolean;
    thingsYouMissedSindeYouLastLoggedIntoKeen?: boolean;
    newsAboutStartOnPartnerProductsAndOtherServices?: boolean;
    tipsOnStartBusinessProducts?: boolean;
  };
}

export interface UserSocialNetworksModel {
  linkedIn: string;
  facebook: string;
  twitter: string;
  instagram: string;
}

export type UserModel = Omit<AuthModel, "success">;
