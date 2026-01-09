import React, { createContext, useContext, useEffect, useState } from "react";
import {
  Address,
  Contactaddress,
  NewSuppliersData,
  SuppliersData,
  contactDetails,
  settingSuppliersData,
} from "../types";
import { useLocation } from "react-router-dom";
import { useAuth } from "@/app/modules/auth";
import { FaVenusDouble } from "react-icons/fa";

const baseSecondaryAddress = {
  id: "",
  addressType: "secondary",
  street1: "",
  street2: "",
  city: "",
  state: "",
  country: "",
  locale: "",
  currency: "",
};

// Step 2: Define Context Type

// Step 1: Create the Context
const FormContext = createContext<
  | {
      hierarchy: string;
      setHierarchy: (data: string) => void;
      address: Contactaddress;
      setAddress: (data: Contactaddress) => void;
      contactDetails: contactDetails;
      setContactDetails: (data: contactDetails) => void;
      // updateFormData: (data: FormData) => void;
      selectedFile: File | any;
      setSelectedFile: (data: File | any) => void;
      settingData: settingSuppliersData;
      setSettingData: (data: settingSuppliersData) => void;
      activeTab: number;
      setActiveTab: (data: number) => void;
      onAddNewAddress: (previousAddress: Address[]) => void;
      onRemoveAddress: (data: number) => void;
      setCheckItem: (data: {}) => void;
      addressFlag: boolean | undefined;
      setAddressFlag: (data: boolean) => void;
      checkItem: {};
    }
  | undefined
>(undefined);

// Step 3: Provider Component
export const FormProvider: React.FC<{
  children: React.ReactNode;
  item: SuppliersData | null;
}> = ({ children, item }) => {
  const location = useLocation();

  const [pathLocation, setPathLocation] = useState<string>();
  const { currentUser } = useAuth();
  useEffect(() => {
    setPathLocation(
      location.pathname.split("/")[location.pathname.split("/").length - 1],
    );
  }, [location]);
  const [selectedFile, setSelectedFile] = useState<File | any>();

  const [settingData, setSettingData] = useState<settingSuppliersData>(
    !item
      ? {
          id: "",
          name: "",
          displayName: "",
          pcFirstName: "",
          pcLastName: "",
          pcEmail: "",
          pcMobilePhoneNumber: null,
          pcBusinessPhoneNumber: null,
          tags: [],
          hqCountry: "",
          defLang: "",
          defCurrency: "",
          esgScore: "",
          badge: "",
          sbtiTarget: "",
          logo: null,
          status: "Active",

          uidValue: "",
          uidType: "",
          category: "",
          tier: "",
          score: null,
          totalCo2: null,
          totalCarbonEmissions: null,
          allocation: null,
          type:
            pathLocation === "add-customer" ||
            pathLocation === "my-organization"
              ? "Customer"
              : "Supplier",
        }
      : {
          id: item?.id,
          name: item?.name || "",
          displayName: item?.displayName || "",
          pcFirstName: item?.pcFirstName || "",
          pcLastName: item?.pcLastName || "",
          pcEmail: item?.pcEmail || "",
          pcMobilePhoneNumber: Number(item?.pcMobilePhoneNumber) ?? "",
          pcBusinessPhoneNumber: Number(item?.pcBusinessPhoneNumber) ?? "",
          tags:
            item?.tags == ""
              ? []
              : item?.tags?.split(",").length > 0
                ? item?.tags?.split(",")
                : [],
          hqCountry: item?.hqCountry || "",
          defLang: item?.defLang || "",
          defCurrency: item?.defCurrency || "",
          esgScore: Number(item?.esgScore ?? ""),
          badge: item?.badge || "",
          sbtiTarget: item?.sbtiTarget,
          logo: item?.logo,
          status: "Active",
          uidValue: item?.uidValue || "",
          uidType: item?.uidType || "",
          category: item?.category || "",
          tier: item?.tier || "",
          score: Number(item?.score ?? ""),
          totalCo2: Number(item?.totalCo2 ?? ""),
          totalCarbonEmissions: Number(item?.totalCarbonEmissions ?? ""),
          allocation: Number(item?.allocation ?? ""),
          type:
            pathLocation === "add-customer"
              ? "Customer"
              : pathLocation === "my-organization"
                ? currentUser?.userType
                : "Supplier",
        },
  );

  const [contactDetails, setContactDetails] = useState<contactDetails>(
    item
      ? {
          tenantContacts: [
            {
              firstName: item?.tenantContacts[0]?.firstName
                ? item.tenantContacts[0]?.firstName
                : "",
              lastName: item?.tenantContacts[0]?.lastName
                ? item.tenantContacts[0]?.lastName
                : "",
              email: item?.tenantContacts[0]?.email
                ? item.tenantContacts[0]?.email
                : "",
              mobile: item?.tenantContacts[0]?.mobile
                ? Number(item.tenantContacts[0]?.mobile)
                : "",
              workPhone: item?.tenantContacts[0]?.workPhone
                ? Number(item.tenantContacts[0]?.workPhone)
                : "",
            },
          ],
        }
      : {
          tenantContacts: [
            {
              firstName: "",
              lastName: "",
              email: "",
              mobile: "",
              workPhone: "",
            },
          ],
        },
  );

  const [checkItem, setCheckItem] = useState<{}>(
    item
      ? {
          "1": true,
          "2": true,
          "3": true,
          "4": true,
          "5": true,
        }
      : {
          "1": false,
          "2": false,
          "3": false,
          "4": false,
          "5": false,
        },
  );

  const [addressFlag, setAddressFlag] = useState<boolean>(false);

  const [address, setAddress] = useState<Contactaddress>(() => {
    return {
      tenantAddresses: item?.tenantAddresses.length
        ? item?.tenantAddresses.map((address) => {
            return {
              id: address.id ?? "",
              addressType: address.addressType ?? "",
              street1: address.street1 ?? "",
              street2: address.street2 ?? "",
              city: address.city ?? "",
              state: address.state ?? "",
              country: address.country ?? "",
              currency: address.currency ?? "",
              locale: address.locale ?? "",
            };
          })
        : [
            { ...baseSecondaryAddress, addressType: "primary" },
            baseSecondaryAddress,
          ],
    };
  });

  const onAddNewAddress = (prevAddress: Address[]) => {
    setAddressFlag(!addressFlag);
    setAddress({ tenantAddresses: [...prevAddress, baseSecondaryAddress] });
  };

  const onRemoveAddress = (index: number) => {
    setAddressFlag(!addressFlag);
    setAddress((prev) => {
      const prevAddress = [...prev.tenantAddresses];
      prevAddress.splice(index, 1);
      return { tenantAddresses: prevAddress };
    });
  };

  const [hierarchy, setHierarchy] = useState<string | any>(
    item ? item?.hierarchyLevel : "Location",
  );

  const [activeTab, setActiveTab] = useState<number>(1);

  return (
    <FormContext.Provider
      value={{
        hierarchy,
        setHierarchy,
        address,
        setAddress,
        selectedFile,
        setSelectedFile,
        settingData,
        setSettingData,
        contactDetails,
        setContactDetails,
        activeTab,
        setActiveTab,
        onAddNewAddress,
        onRemoveAddress,
        setCheckItem,
        checkItem,
        addressFlag,
        setAddressFlag,
      }}
    >
      {children}
    </FormContext.Provider>
  );
};

// Step 4: Consumer Component
export const useFormContext = () => {
  const context = useContext(FormContext);
  if (!context) {
    throw new Error("useFormContext must be used within a FormProvider");
  }
  return context;
};
