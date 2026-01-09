import { useEffect, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import { useFormik, Field } from "formik";
// import { login } from "../core/_requests";
// import Button from 'react-bootstrap/Button';
// import "./modals.css"
import { IoMdCheckmark, IoMdCloseCircle } from "react-icons/io";
// import { HiOutlineUserPlus } from "react-icons/hi";
import * as yup from "yup";
import { AxiosError } from "axios";
import toast from "react-hot-toast";
// import { fetchcompanyList, fetchCountryList, fetchIndustrySector, SignUpApi } from "../../services/loginApi";
// import { useAuth } from "../../hooks/core/useauth";
import { useNavigate } from "react-router-dom";
// import { SignUpData } from "../../types/auth";
import { useIntl } from "react-intl";
// import { getAuth } from "../../hooks/core/AuthHelpers";
import "./registaation.css";
import {
  fetchcompanyList,
  fetchCountryList,
  fetchIndustrySector,
  SignUpApi,
} from "../core/_requests";
import { toAbsoluteUrl } from "./Login";
import CreatableSelect from "react-select/creatable";
import Select from "react-select";
import { CustomCreatableSelect } from "@/app/components/CustomeSelect";
import { showSuccessToast } from "@/app/components/tost";

type Company = {
  id: number;
  name: string;
  sector: string;
  industry: string;
  countryName: string;
};

export type SignUpData = {
  id: string;
  name: string;
  uidType: string | null;
  uidValue: string | null;
  displayName: string | null;
  pcFirstName: string;
  pcLastName: string;
  pcEmail: string;
  pcMobilePhoneNumber: string;
  pcBusinessPhoneNumber: string;
  logo: string | null;
  sector: string;
  industry: string;
  hqCountry: string;
  ceibaPortalCall: boolean;
  defLang: string | null;
  defCurrency: string | null;
  esgScore: number | null;
  badge: string | null;
  hierarchyLevel: string | null;
  category: string | null;
  tier: string | null;
  status: string;
  type: string;
  tenantAddresses: Array<any>;
  tenantContacts: Array<any>;
  tenantData: Array<any>;
};

const countriesList = [
  { value: "Afghanistan", label: "Afghanistan" },
  { value: "Albania", label: "Albania" },
  { value: "Algeria", label: "Algeria" },
  { value: "Andorra", label: "Andorra" },
  { value: "Angola", label: "Angola" },
  { value: "Antigua and Barbuda", label: "Antigua and Barbuda" },
  { value: "Argentina", label: "Argentina" },
  { value: "Armenia", label: "Armenia" },
  { value: "Australia", label: "Australia" },
  { value: "Austria", label: "Austria" },
  { value: "Azerbaijan", label: "Azerbaijan" },
  { value: "Bahamas", label: "Bahamas" },
  { value: "Bahrain", label: "Bahrain" },
  { value: "Bangladesh", label: "Bangladesh" },
  { value: "Barbados", label: "Barbados" },
  { value: "Belarus", label: "Belarus" },
  { value: "Belgium", label: "Belgium" },
  { value: "Belize", label: "Belize" },
  { value: "Benin", label: "Benin" },
  { value: "Bhutan", label: "Bhutan" },
  { value: "Bolivia", label: "Bolivia" },
  { value: "Bosnia and Herzegovina", label: "Bosnia and Herzegovina" },
  { value: "Botswana", label: "Botswana" },
  { value: "Brazil", label: "Brazil" },
  { value: "Brunei", label: "Brunei" },
  { value: "Bulgaria", label: "Bulgaria" },
  { value: "Burkina Faso", label: "Burkina Faso" },
  { value: "Burundi", label: "Burundi" },
  { value: "Cabo Verde", label: "Cabo Verde" },
  { value: "Cambodia", label: "Cambodia" },
  { value: "Cameroon", label: "Cameroon" },
  { value: "Canada", label: "Canada" },
  { value: "Central African Republic", label: "Central African Republic" },
  { value: "Chad", label: "Chad" },
  { value: "Chile", label: "Chile" },
  { value: "China", label: "China" },
  { value: "Colombia", label: "Colombia" },
  { value: "Comoros", label: "Comoros" },
  { value: "Congo (Congo-Brazzaville)", label: "Congo (Congo-Brazzaville)" },
  { value: "Costa Rica", label: "Costa Rica" },
  { value: "Croatia", label: "Croatia" },
  { value: "Cuba", label: "Cuba" },
  { value: "Cyprus", label: "Cyprus" },
  { value: "Czechia (Czech Republic)", label: "Czechia (Czech Republic)" },
  {
    value: "Democratic Republic of the Congo",
    label: "Democratic Republic of the Congo",
  },
  { value: "Denmark", label: "Denmark" },
  { value: "Djibouti", label: "Djibouti" },
  { value: "Dominica", label: "Dominica" },
  { value: "Dominican Republic", label: "Dominican Republic" },
  { value: "Ecuador", label: "Ecuador" },
  { value: "Egypt", label: "Egypt" },
  { value: "El Salvador", label: "El Salvador" },
  { value: "Equatorial Guinea", label: "Equatorial Guinea" },
  { value: "Eritrea", label: "Eritrea" },
  { value: "Estonia", label: "Estonia" },
  { value: "Eswatini", label: "Eswatini" },
  { value: "Ethiopia", label: "Ethiopia" },
  { value: "Fiji", label: "Fiji" },
  { value: "Finland", label: "Finland" },
  { value: "France", label: "France" },
  { value: "Gabon", label: "Gabon" },
  { value: "Gambia", label: "Gambia" },
  { value: "Georgia", label: "Georgia" },
  { value: "Germany", label: "Germany" },
  { value: "Ghana", label: "Ghana" },
  { value: "Greece", label: "Greece" },
  { value: "Grenada", label: "Grenada" },
  { value: "Guatemala", label: "Guatemala" },
  { value: "Guinea", label: "Guinea" },
  { value: "Guinea-Bissau", label: "Guinea-Bissau" },
  { value: "Guyana", label: "Guyana" },
  { value: "Haiti", label: "Haiti" },
  { value: "Honduras", label: "Honduras" },
  { value: "Hungary", label: "Hungary" },
  { value: "Iceland", label: "Iceland" },
  { value: "India", label: "India" },
  { value: "Indonesia", label: "Indonesia" },
  { value: "Iran", label: "Iran" },
  { value: "Iraq", label: "Iraq" },
  { value: "Ireland", label: "Ireland" },
  { value: "Israel", label: "Israel" },
  { value: "Italy", label: "Italy" },
  { value: "Jamaica", label: "Jamaica" },
  { value: "Japan", label: "Japan" },
  { value: "Jordan", label: "Jordan" },
  { value: "Kazakhstan", label: "Kazakhstan" },
  { value: "Kenya", label: "Kenya" },
  { value: "Kiribati", label: "Kiribati" },
  { value: "Kuwait", label: "Kuwait" },
  { value: "Kyrgyzstan", label: "Kyrgyzstan" },
  { value: "Laos", label: "Laos" },
  { value: "Latvia", label: "Latvia" },
  { value: "Lebanon", label: "Lebanon" },
  { value: "Lesotho", label: "Lesotho" },
  { value: "Liberia", label: "Liberia" },
  { value: "Libya", label: "Libya" },
  { value: "Liechtenstein", label: "Liechtenstein" },
  { value: "Lithuania", label: "Lithuania" },
  { value: "Luxembourg", label: "Luxembourg" },
  { value: "Madagascar", label: "Madagascar" },
  { value: "Malawi", label: "Malawi" },
  { value: "Malaysia", label: "Malaysia" },
  { value: "Maldives", label: "Maldives" },
  { value: "Mali", label: "Mali" },
  { value: "Malta", label: "Malta" },
  { value: "Marshall Islands", label: "Marshall Islands" },
  { value: "Mauritania", label: "Mauritania" },
  { value: "Mauritius", label: "Mauritius" },
  { value: "Mexico", label: "Mexico" },
  { value: "Micronesia", label: "Micronesia" },
  { value: "Moldova", label: "Moldova" },
  { value: "Monaco", label: "Monaco" },
  { value: "Mongolia", label: "Mongolia" },
  { value: "Montenegro", label: "Montenegro" },
  { value: "Morocco", label: "Morocco" },
  { value: "Mozambique", label: "Mozambique" },
  { value: "Myanmar (formerly Burma)", label: "Myanmar (formerly Burma)" },
  { value: "Namibia", label: "Namibia" },
  { value: "Nauru", label: "Nauru" },
  { value: "Nepal", label: "Nepal" },
  { value: "Netherlands", label: "Netherlands" },
  { value: "New Zealand", label: "New Zealand" },
  { value: "Nicaragua", label: "Nicaragua" },
  { value: "Niger", label: "Niger" },
  { value: "Nigeria", label: "Nigeria" },
  { value: "North Korea", label: "North Korea" },
  { value: "North Macedonia", label: "North Macedonia" },
  { value: "Norway", label: "Norway" },
  { value: "Oman", label: "Oman" },
  { value: "Pakistan", label: "Pakistan" },
  { value: "Palau", label: "Palau" },
  { value: "Palestine State", label: "Palestine State" },
  { value: "Panama", label: "Panama" },
  { value: "Papua New Guinea", label: "Papua New Guinea" },
  { value: "Paraguay", label: "Paraguay" },
  { value: "Peru", label: "Peru" },
  { value: "Philippines", label: "Philippines" },
  { value: "Poland", label: "Poland" },
  { value: "Portugal", label: "Portugal" },
  { value: "Qatar", label: "Qatar" },
  { value: "Romania", label: "Romania" },
  { value: "Russia", label: "Russia" },
  { value: "Rwanda", label: "Rwanda" },
  { value: "Saint Kitts and Nevis", label: "Saint Kitts and Nevis" },
  { value: "Saint Lucia", label: "Saint Lucia" },
  {
    value: "Saint Vincent and the Grenadines",
    label: "Saint Vincent and the Grenadines",
  },
  { value: "Samoa", label: "Samoa" },
  { value: "San Marino", label: "San Marino" },
  { value: "Sao Tome and Principe", label: "Sao Tome and Principe" },
  { value: "Saudi Arabia", label: "Saudi Arabia" },
  { value: "Senegal", label: "Senegal" },
  { value: "Serbia", label: "Serbia" },
  { value: "Seychelles", label: "Seychelles" },
  { value: "Sierra Leone", label: "Sierra Leone" },
  { value: "Singapore", label: "Singapore" },
  { value: "Slovakia", label: "Slovakia" },
  { value: "Slovenia", label: "Slovenia" },
  { value: "Solomon Islands", label: "Solomon Islands" },
  { value: "Somalia", label: "Somalia" },
  { value: "South Africa", label: "South Africa" },
  { value: "South Korea", label: "South Korea" },
  { value: "South Sudan", label: "South Sudan" },
  { value: "Spain", label: "Spain" },
  { value: "Sri Lanka", label: "Sri Lanka" },
  { value: "Sudan", label: "Sudan" },
  { value: "Suriname", label: "Suriname" },
  { value: "Sweden", label: "Sweden" },
  { value: "Switzerland", label: "Switzerland" },
  { value: "Syria", label: "Syria" },
  { value: "Tajikistan", label: "Tajikistan" },
  { value: "Tanzania", label: "Tanzania" },
  { value: "Thailand", label: "Thailand" },
  { value: "Timor-Leste", label: "Timor-Leste" },
  { value: "Togo", label: "Togo" },
  { value: "Tonga", label: "Tonga" },
  { value: "Trinidad and Tobago", label: "Trinidad and Tobago" },
  { value: "Tunisia", label: "Tunisia" },
  { value: "Turkey", label: "Turkey" },
  { value: "Turkmenistan", label: "Turkmenistan" },
  { value: "Tuvalu", label: "Tuvalu" },
  { value: "Uganda", label: "Uganda" },
  { value: "Ukraine", label: "Ukraine" },
  { value: "United Arab Emirates", label: "United Arab Emirates" },
  { value: "United Kingdom", label: "United Kingdom" },
  { value: "United States of America", label: "United States of America" },
  { value: "Uruguay", label: "Uruguay" },
  { value: "Uzbekistan", label: "Uzbekistan" },
  { value: "Vanuatu", label: "Vanuatu" },
  { value: "Vatican City", label: "Vatican City" },
  { value: "Venezuela", label: "Venezuela" },
  { value: "Vietnam", label: "Vietnam" },
  { value: "Yemen", label: "Yemen" },
  { value: "Zambia", label: "Zambia" },
  { value: "Zimbabwe", label: "Zimbabwe" },
];

function Registration() {
  const navigation = useNavigate();
  const [show, setShow] = useState(true);
  const intl = useIntl();

  const [loading, setLoading] = useState(false);
  const [Companys, setCompanys] = useState<Company[]>();
  const [industryOption, setIndustryOption] = useState<string[]>([""]);
  const [sectorOption, setSectorOption] = useState<string[]>([""]);
  const [countryOption, setCountryOption] = useState<string[]>([""]);

  // Updated company dropdown states
  const [options, setOptions] = useState<string[]>([]); // Start with empty array
  const [isDropdownVisible, setDropdownVisible] = useState(false);
  const [isCustom, setIsCustom] = useState(false);
  const [searchQuery, setSearchQuery] = useState(""); // Track search query
  const debounceTimer = useRef<NodeJS.Timeout | null>(null); // Debounce timer

  const initialValues = {
    email: "",
    fisrtName: "",
    lastName: "",
    company: "",
    industry: "",
    sector: "",
    mobile: "",
    country: "",
    ceibaPortalCall: "",
  };

  const rowSchema = yup.object().shape({
    email: yup
      .string()
      .email(intl.formatMessage({ id: "FORM.VALID_EMAIL" }))
      .required(intl.formatMessage({ id: "FORM.EMAIL_REQUIRED" }))
      .test(
        "is-company-email",
        intl.formatMessage({ id: "SIGNUP.IS_COMPANY_EMAIL" }),
        (value: any) => {
          if (!value) return false;
          const forbiddenDomains = [
            "gmail.com",
            "yahoo.com",
            "hotmail.com",
            "live.com",
            "att.net",
          ];
          const emailParts = value.split("@");
          if (emailParts.length < 2) return false;
          const emailDomain = emailParts[1];
          return (
            emailDomain.includes(".") && // Domain contains "."
            !forbiddenDomains.includes(emailDomain) // Domain not in forbidden list
          );
        },
      ),
    fisrtName: yup
      .string()
      .required(intl.formatMessage({ id: "SIGNUP.FIRST_NAME_REQUIRED" })),
    lastName: yup
      .string()
      .required(intl.formatMessage({ id: "SIGNUP.LAST_NAME_REQUIRED" })),
    company: yup
      .string()
      .required(intl.formatMessage({ id: "SIGNUP.COMPANY_NAME_REQUIRED" })),
    industry: yup
      .string()
      .required(intl.formatMessage({ id: "SIGNUP.INDUSTRY_REQUIRED" })),
    ceibaPortalCall: yup
      .boolean()
      .required(intl.formatMessage({ id: "SIGNUP.CHECK_BOX_REQUIRED" })),
  });

  useEffect(() => {
    setLoading(false);
    localStorage.removeItem("DASHBOARD_ITEMS");
    localStorage.removeItem("redwoods-token");
    // localStorage.removeItem("username");
    // localStorage.removeItem("password");
  }, []);

  // Updated handleKeyPress function - now handles Enter key for dropdown navigation
  const handleKeyPress = async (e: any) => {
    if (e.key === "Enter" && isDropdownVisible && options.length > 0) {
      e.preventDefault();
      // You can add arrow key navigation logic here if needed
    }
  };

  // Debounced API call function
  const debouncedApiCall = async (searchTerm: string) => {
    if (searchTerm.trim().length < 2) {
      setOptions([]);
      setDropdownVisible(false);
      return;
    }

    try {
      const apiResponse: any = await mockApiCall(searchTerm);
      if (apiResponse && apiResponse.length > 0) {
        setOptions([...apiResponse, "Other"]);
        setDropdownVisible(true);
      } else {
        setOptions(["Other"]);
        setDropdownVisible(true);
      }
    } catch (error) {
      console.error("Error fetching companies:", error);
      setOptions(["Other"]);
      setDropdownVisible(true);
    }
  };

  // Updated handleSelectOption function - Fixed to maintain selected value in input
  const handleSelectOption = (option: any) => {
    if (option === "Other") {
      setIsCustom(true);
      formik.setFieldValue("company", searchQuery); // Keep the typed value
      setSearchQuery(searchQuery); // Keep the search query for display
    } else {
      setIsCustom(false);
      formik.setFieldValue("company", option); // Set the selected company name
      setSearchQuery(option); // Update search query to show selected value - THIS IS THE KEY FIX
    }
    setDropdownVisible(false);
    setOptions([]); // Clear options after selection
  };

  // Function to handle input change with debouncing
  const handleCompanyInputChange = (e: any) => {
    const value = e.target.value;
    setSearchQuery(value);
    formik.setFieldValue("company", value);

    // Clear existing timer
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    // Hide dropdown when input is empty
    if (!value.trim()) {
      setDropdownVisible(false);
      setOptions([]);
      return;
    }

    // Set new timer for API call after 2 seconds
    debounceTimer.current = setTimeout(() => {
      if (!isCustom && value.trim()) {
        debouncedApiCall(value.trim());
      }
    }, 2000);
  };

  // Cleanup timer on component unmount
  useEffect(() => {
    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, []);

  // Function to clear custom selection and go back to search mode
  const clearCustomSelection = () => {
    setIsCustom(false);
    formik.setFieldValue("company", "");
    setSearchQuery(""); // Clear search query
    setOptions([]);
    setDropdownVisible(false);

    // Clear any pending debounce timer
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }
  };

  const mockApiCall = async (query: any) => {
    try {
      const companyList = await fetchcompanyList(query);
      setCompanys(companyList);

      let companyData: any[] = [];
      companyList.map((ele: any) => companyData.push(ele.name));

      return companyData;
    } catch (error) {
      console.error("Error fetching company list:", error);
      return [];
    }
  };

  const formik = useFormik({
    initialValues,
    validationSchema: rowSchema,
    onSubmit: async (values, { setStatus, setSubmitting }) => {
      let sinupData: SignUpData = {
        id: "",
        name: values.company,
        uidType: null,
        uidValue: null,
        displayName: null,
        pcFirstName: values.fisrtName,
        pcLastName: values.lastName,
        pcEmail: values.email,
        pcMobilePhoneNumber: values.mobile,
        pcBusinessPhoneNumber: values.mobile,
        logo: null,
        sector: values.sector,
        industry: values.industry,
        hqCountry: values.country,
        ceibaPortalCall: true,
        defLang: null,
        defCurrency: null,
        esgScore: null,
        badge: null,
        hierarchyLevel: null,
        category: null,
        tier: null,
        status: "Active",
        type: "Customer",
        tenantAddresses: [],
        tenantContacts: [],
        tenantData: [],
      };

      const data = new FormData();
      data.append(
        "tenantData",
        new Blob([JSON.stringify(sinupData)], {
          type: "application/json",
        }),
      );
      data.append("logo", "");
      setLoading(true);

      try {
        await SignUpApi(data);
        setShow(false);
        navigation("/");
        showSuccessToast(
          intl.formatMessage({ id: "acc_created_success_" }),
          intl.formatMessage({ id: "signin_instructions_" }),
        );
      } catch (error) {
        console.log("error..", error);
        setStatus(
          (error as any).response?.data.message ??
            intl.formatMessage({ id: "signup_incorrect_" }),
        );
        if (error instanceof AxiosError) {
          toast.error(intl.formatMessage({ id: "signup_details_incorrect_" }));
        }
        setSubmitting(false);
        setLoading(false);
      }
    },
  });

  useEffect(() => {
    formik.setFieldValue("country", "United States of America");
  }, []);

  const fetchIndustrysSectors = async (query: string) => {
    return await fetchIndustrySector(query);
  };

  const fetchCountry = async (query: string) => {
    return await fetchCountryList(query);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [industryData, sectorData] = await Promise.all([
          fetchIndustrysSectors("industry"),
          fetchIndustrysSectors("sector"),
        ]);
        setIndustryOption(industryData);
        setSectorOption(sectorData);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    fetchData();
  }, []);

  const industries = useMemo(() => {
    if (!industryOption) {
      return [];
    }

    return [
      { value: "", label: "Select Industry" },
      ...industryOption.map((data: string) => ({
        value: data,
        label: data,
      })),
    ];
  }, [industryOption]);

  const sectores = useMemo(() => {
    if (!sectorOption) {
      return [];
    }

    return [
      { value: "", label: "Select Sector" },
      ...sectorOption.map((data: string) => ({
        value: data,
        label: data,
      })),
    ];
  }, [sectorOption]);

  const countries = useMemo(() => {
    if (!countryOption) {
      return [];
    }

    return [
      { value: "", label: "Select Country" },
      ...countryOption.map((data: any) => ({
        value: data?.categoryValue,
        label: data?.categoryValue,
      })),
    ];
  }, [countryOption]);

  useEffect(() => {
    if (formik?.values?.company) {
      const result = Companys?.find(
        (company) => company?.name === formik?.values?.company,
      );

      result?.industry &&
        formik.setFieldValue("industry", `${result?.industry}`);
      result?.sector && formik.setFieldValue("sector", `${result?.sector}`);
      result?.countryName &&
        formik.setFieldValue("country", `${result?.countryName}`);
    }
  }, [formik.values.company]);

  return (
    <>
      <div className="">
        <form
          className="form d-flex justify-content-between flex-column  px-3 "
          onSubmit={formik.handleSubmit}
          noValidate
          id="kt_login_signin_form"
        >
          <div className="fv-row mb-0 w-100 ">
            <div className=" mb-2  ">
              <div className="mb-8">
                <img
                  alt="Logo"
                  src={toAbsoluteUrl("/media/logos/default.svg")}
                  className="h-35px mb-1"
                />
              </div>
              <h1
                className="text-dark fw-bold mb-8 mt-4"
                style={{ fontSize: "22px", fontWeight: "600", color: "525252" }}
              >
                {intl.formatMessage({ id: "FORM.SIGN_UP" })}
              </h1>
            </div>
            <div className="d-flex justify-content-between w-100 gap-10">
              <div className="fv-row mb-0 w-75 py-2">
                <label
                  className="form-label fs-7 fw-bold "
                  style={{ fontSize: "14px", color: "#666" }}
                >
                  {intl.formatMessage({ id: "SIGNUP.FIRST_NAME" })}{" "}
                  <span className="text-danger">*</span>
                </label>
                <input
                  placeholder=""
                  {...formik.getFieldProps("fisrtName")}
                  className={clsx(
                    "form-control py-2 bg-white",
                    {
                      "is-invalid":
                        formik.touched.fisrtName && formik.errors.fisrtName,
                    },
                    {
                      "is-valid":
                        formik.touched.fisrtName && !formik.errors.fisrtName,
                    },
                  )}
                  type="text"
                  name="fisrtName"
                  autoComplete="off"
                />
                {formik.touched.fisrtName && formik.errors.fisrtName && (
                  <div className="fv-plugins-message-container">
                    <div className="text-danger validation">
                      <span role="alert ">{formik.errors.fisrtName}</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="fv-row mb-0 w-75 py-2">
                <label
                  className="form-label fs-7 fw-bold"
                  style={{ fontSize: "14px", color: "#666" }}
                >
                  {intl.formatMessage({ id: "SIGNUP.LAST_NAME" })}{" "}
                  <span className="text-danger">*</span>
                </label>
                <input
                  placeholder=""
                  {...formik.getFieldProps("lastName")}
                  className={clsx(
                    "form-control py-2 bg-white",
                    {
                      "is-invalid":
                        formik.touched.lastName && formik.errors.lastName,
                    },
                    {
                      "is-valid":
                        formik.touched.lastName && !formik.errors.lastName,
                    },
                  )}
                  type="text"
                  name="lastName"
                  autoComplete="off"
                />
                {formik.touched.lastName && formik.errors.lastName && (
                  <div className="fv-plugins-message-container">
                    <div className="text-danger validation">
                      <span role="alert ">{formik.errors.lastName}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="d-flex justify-content-between w-100 gap-10">
              <div className="fv-row mb-0 w-75 py-2">
                <label
                  className="form-label fs-7 fw-bold"
                  style={{ fontSize: "14px", color: "#666" }}
                >
                  {intl.formatMessage({ id: "SIGNUP.BUSINESS_EMAIL" })}{" "}
                  <span className="text-danger">*</span>
                </label>
                <input
                  placeholder=""
                  {...formik.getFieldProps("email")}
                  className={clsx(
                    "form-control py-2 bg-white",
                    {
                      "is-invalid": formik.touched.email && formik.errors.email,
                    },
                    {
                      "is-valid": formik.values.mobile.length > 0,
                    },
                  )}
                  type="text"
                  name="email"
                  autoComplete="off"
                />
                {formik.touched.email && formik.errors.email && (
                  <div className="fv-plugins-message-container">
                    <div className="text-danger validation">
                      <span role="alert ">{formik.errors.email}</span>
                    </div>
                  </div>
                )}
              </div>
              <div className="fv-row mb-0 w-75 py-2">
                <label
                  className="form-label fs-7 fw-bold "
                  style={{ fontSize: "14px", color: "#666" }}
                >
                  {intl.formatMessage({ id: "SIGNUP.PHONE_NUMBER" })}{" "}
                </label>
                <input
                  placeholder=""
                  {...formik.getFieldProps("mobile")}
                  className={clsx(
                    "form-control py-2 bg-white",
                    {
                      "is-invalid":
                        formik.touched.mobile && formik.errors.mobile,
                    },
                    {
                      "is-valid": formik.values.mobile,
                    },
                  )}
                  type="number"
                  name="mobile"
                  autoComplete="off"
                />
                {formik.touched.mobile && formik.errors.mobile && (
                  <div className="fv-plugins-message-container">
                    <div className="text-danger validation">
                      <span role="alert ">{formik.errors.mobile}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="d-flex justify-content-between w-100 gap-10">
            {/* Updated Company Input Field */}
            <div
              className="fv-row mb-0 w-75 py-2"
              style={{ position: "relative" }}
            >
              <label
                className="form-label fs-7 fw-bold"
                style={{ fontSize: "14px", color: "#666" }}
              >
                {intl.formatMessage({ id: "SIGNUP.COMPANY_NAME" })}{" "}
                <span className="text-danger">*</span>
              </label>

              {!isCustom ? (
                <div style={{ position: "relative" }}>
                  <input
                    value={searchQuery || formik.values.company}
                    onChange={handleCompanyInputChange}
                    onKeyDown={handleKeyPress}
                    onFocus={() => {
                      // Show dropdown if there are options and input has value
                      if (
                        options.length > 0 &&
                        (searchQuery.trim() || formik.values.company.trim())
                      ) {
                        setDropdownVisible(true);
                      }
                    }}
                    onBlur={() =>
                      setTimeout(() => setDropdownVisible(false), 200)
                    }
                    className={clsx(
                      "form-control py-2 bg-white custom-placeholder",
                      {
                        "is-invalid":
                          formik.touched.company && formik.errors.company,
                      },
                      // {
                      //   "is-valid":
                      //     formik.touched.company && !formik.errors.company,
                      // },
                    )}
                    type="text"
                    name="company"
                    autoComplete="off"
                    style={{ height: "39px" }}
                  />

                  {isDropdownVisible &&
                    options.length > 0 &&
                    (searchQuery.trim() || formik.values.company.trim()) && (
                      <ul
                        className="dropdown-list"
                        style={{
                          position: "absolute",
                          top: "100%",
                          left: 0,
                          right: 0,
                          backgroundColor: "white",
                          border: "1px solid #ccc",
                          borderRadius: "4px",
                          maxHeight: "200px",
                          overflowY: "auto",
                          zIndex: 1000,
                          listStyle: "none",
                          padding: 0,
                          margin: 0,
                          boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                        }}
                      >
                        {options
                          .filter((option) => {
                            const searchTerm =
                              searchQuery || formik.values.company || "";
                            return (
                              option === "Other" ||
                              option
                                .toLowerCase()
                                .includes(searchTerm.toLowerCase())
                            );
                          })
                          .map((option, index) => (
                            <li
                              className="optionhover"
                              key={index}
                              style={{
                                color: "black",
                                padding: "8px 12px",
                                cursor: "pointer",
                                borderBottom:
                                  index < options.length - 1
                                    ? "1px solid #eee"
                                    : "none",
                              }}
                              onClick={() => handleSelectOption(option)}
                              onMouseDown={(e) => e.preventDefault()}
                              onMouseEnter={(e: any) =>
                                (e.target.style.backgroundColor = "#f5f5f5")
                              }
                              onMouseLeave={(e: any) =>
                                (e.target.style.backgroundColor = "white")
                              }
                            >
                              {option}
                            </li>
                          ))}
                      </ul>
                    )}
                </div>
              ) : (
                <div style={{ position: "relative" }}>
                  <input
                    placeholder={intl.formatMessage({
                      id: "SIGNUP.ENTER_CUSTOM_COMPANY_NAME",
                    })}
                    value={formik.values.company}
                    onChange={(e) =>
                      formik.setFieldValue("company", e.target.value)
                    }
                    className={clsx(
                      "form-control py-2 bg-white",
                      {
                        "is-invalid":
                          formik.touched.company && formik.errors.company,
                      },
                      // {
                      //   "is-valid":
                      //     formik.touched.company && !formik.errors.company,
                      // },
                    )}
                    type="text"
                    name="company"
                    autoComplete="off"
                    style={{ height: "39px", paddingRight: "40px" }}
                  />

                  {/* Clear button for custom input */}
                  <button
                    type="button"
                    onClick={clearCustomSelection}
                    style={{
                      position: "absolute",
                      right: "8px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      color: "#666",
                      fontSize: "16px",
                    }}
                    title="Clear and search again"
                  >
                    ✕
                  </button>
                </div>
              )}

              {formik.touched.company && formik.errors.company && (
                <div className="fv-plugins-message-container">
                  <div className="text-danger validation">
                    <span role="alert">{formik.errors.company}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="fv-row mb-0 w-75 py-2">
              <label
                className="form-label fs-7 fw-bold"
                style={{ fontSize: "14px", color: "#666" }}
              >
                {intl.formatMessage({ id: "SIGNUP.INDUSTRY" })}{" "}
                <span className="text-danger">*</span>
              </label>

              <CustomCreatableSelect
                select={"Select industry"}
                options={industries}
                value={formik.values.industry}
                onChange={(selectedOption) =>
                  formik.setFieldValue("industry", selectedOption?.value || "")
                }
                placeholder={intl.formatMessage({ id: "TYPE_INDUSTRY_HERE" })}
                label={intl.formatMessage({ id: "SIGNUP.INDUSTRY" })}
                name="industry"
                formik={formik}
                styles={{
                  menu: (provided) => ({
                    ...provided,
                  }),
                }}
                isClearable={false}
              />
            </div>
          </div>
          <div className="d-flex justify-content-between w-100 gap-10">
            <div className="fv-row mb-0 w-75 py-2">
              <label
                className="form-label fs-7 fw-bold "
                style={{ fontSize: "14px", color: "#666" }}
              >
                {intl.formatMessage({ id: "SIGNUP.SECTOR" })}
              </label>

              <CustomCreatableSelect
                select={"Select sector"}
                options={sectores}
                value={formik.values.sector}
                onChange={(selectedOption) =>
                  formik.setFieldValue("sector", selectedOption?.value || "")
                }
                placeholder={intl.formatMessage({ id: "TYPE_SECTOR_HERE" })}
                label={formik.values.sector}
                name="sector"
                formik={formik}
                styles={{
                  menu: (provided) => ({
                    ...provided,
                  }),
                }}
                isClearable={false}
              />
            </div>

            <div className="fv-row mb-0 w-75 py-2">
              <label
                className="form-label fs-7 fw-bold"
                style={{ fontSize: "14px", color: "#666" }}
              >
                {intl.formatMessage({ id: "SIGNUP.COUNTRY" })}
              </label>
              <Select
                options={countriesList}
                value={countries.find(
                  (opt: any) => opt?.value === formik.values.country,
                )}
                onChange={(selectedOption: any) =>
                  formik.setFieldValue("country", selectedOption.value)
                }
                styles={{
                  menu: (provided) => ({
                    ...provided,
                  }),
                }}
              />
            </div>
          </div>
          <div className="fv-row mb-0 w-100 py-2 mt-2">
            <div className="form-check">
              <input
                type="checkbox"
                name="ceibaPortalCall"
                checked={formik.values.ceibaPortalCall == "true"}
                onChange={(e) =>
                  formik.setFieldValue(
                    "ceibaPortalCall",
                    e.target.checked ? "true" : "",
                  )
                }
                className={clsx("form-check-input h-20px w-20px", {
                  "is-invalid":
                    formik.touched.ceibaPortalCall &&
                    formik.errors.ceibaPortalCall,
                })}
                autoComplete="off"
              />
              <label htmlFor="ceibaPortalCall" className="form-check-label  ">
                <p className="text-muted  fs-7">
                  {intl.formatMessage({ id: "agree_to_" })}
                  <a
                    href="https://redwoods.ai/#/page/terms-of-services"
                    target="_blank"
                    rel="noreferrer"
                  >
                    {" "}
                    {intl.formatMessage({ id: "Terms of Service" })}{" "}
                  </a>
                  {intl.formatMessage({ id: "and_" })}
                  <a
                    href="https://redwoods.ai/#/page/terms-of-services"
                    target="_blank"
                    rel="noreferrer"
                  >
                    {" "}
                    {intl.formatMessage({ id: "Privacy Policy" })}
                  </a>
                  .
                </p>
              </label>
              {formik.touched.ceibaPortalCall &&
                formik.errors.ceibaPortalCall && (
                  <div className="fv-plugins-message-container">
                    <div className="text-danger validation">
                      <span role="alert ">{formik.errors.ceibaPortalCall}</span>
                    </div>
                  </div>
                )}
            </div>
          </div>

          <div className="col-12 mt-2 mb-2">
            <button
              type="submit"
              id="kt_sign_in_submit"
              className="btn btn-primary fw-bold py-3"
              disabled={formik.isSubmitting || !formik.isValid}
            >
              {!loading && (
                <span className="indicator-label">
                  {intl.formatMessage({ id: "create_account_" })}
                </span>
              )}
              {loading && (
                <span
                  className="indicator-progress"
                  style={{ display: "block" }}
                >
                  {intl.formatMessage({ id: "Please wait..." })}
                  <span className="spinner-border spinner-border-sm align-middle ms-2"></span>
                </span>
              )}
            </button>
          </div>
        </form>
        <div className="text-center mt-4">
          <div className="text-center text-gray-600 fw-normal fs-7">
            {intl.formatMessage({ id: "have_account_" })}{" "}
            <a
              className="text-primary fw-bold pointer"
              role="button"
              onClick={() => navigation("/auth")}
            >
              {intl.formatMessage({ id: "sign_in_" })}
            </a>
          </div>
        </div>
      </div>
    </>
  );
}

export default Registration;
