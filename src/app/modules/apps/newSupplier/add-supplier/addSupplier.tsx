import { useEffect, useMemo, useState } from "react";
import supplierIcon from "../logo/newsupplier.svg";
import { FormikProvider, useFormik } from "formik";
import { FormProvider, useFormContext } from "./formContext";
import { z, ZodError } from "zod";
// import { settingSchema } from "./validation";
import {
  RenderTextInputComponent,
  SingleSelect,
} from "../../suppliers/form/utils";
import { FormikInput } from "@/app/components";
import TabeButton from "../tabsButton";
import { useGetCountries, useGetCurrency } from "@/app/api/lookup/api";
import ContactDetails from "./tabs/contactDetails";
import Address from "./tabs/address";
import UserPermission from "./tabs/userPermission";
import Organization from "./tabs/organization";
import { FormattedMessage, useIntl } from "react-intl";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/app/modules/auth";
import { KTCard } from "@/_metronic/helpers";
import { IoMdArrowRoundBack } from "react-icons/io";
import { RiUploadCloud2Line } from "react-icons/ri";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import { FaTimeline } from "react-icons/fa6";
import KeyValueAbout from "./tabs/keyValueAbout";
import TagsInput from "@/app/pages/kpi-metrics/component/TagsInput";
import { CustomCreatableSelect } from "@/app/components/CustomeSelect";
import Select from "react-select";
interface Props {
  cancel: (b: boolean) => void;
  item: any;
  isEditable?: boolean;
}

export const AddSupplier = (props: Props): JSX.Element => {
  const navigate = useNavigate();
  const intl = useIntl();
  const { cancel, item } = props;
  const onCancel = () => cancel(false);
  const location = useLocation();
  const {
    selectedFile,
    setSelectedFile,
    settingData,
    setSettingData,
    activeTab,
    setActiveTab,
    checkItem,
    setCheckItem,
  } = useFormContext();

  const TYPES = [
    {
      label: "Tier 1",
      value: "Tier 1",
    },
    {
      label: "Tier 2",
      value: "Tier 2",
    },
    {
      label: "Tier 3",
      value: "Tier 3",
    },
    {
      label: "Tier 4",
      value: "Tier 4",
    },
  ];
  const Language = [
    {
      label: "English",
      value: "English",
    },
    {
      label: "Hindi",
      value: "Hindi",
    },
    {
      label: "French",
      value: "French",
    },
    {
      label: "German",
      value: "German",
    },
    {
      label: "Dutch",
      value: "Dutch",
    },
    {
      label: "Spanish",
      value: "Spanish",
    },
    {
      label: "Mandarin",
      value: "Mandarin",
    },
    {
      label: "Arabic",
      value: "Arabic",
    },
    {
      label: "Japanese",
      value: "Japanese",
    },
    {
      label: "Portuguese",
      value: "Portuguese",
    },
  ];
  const CATEGORIES = [
    {
      label: "Manufacturers",
      value: "Manufacturers",
    },
    { label: "Distributor", value: "Distributor" },
    { label: "Transportation", value: "Transportation" },
    { label: "Service Provider", value: "Service Provider" },
    { label: "Consultants", value: "Consultants" },
    { label: "SMB", value: "SMB" },
    { label: "Minority Supplier", value: "Minority Supplier" },

    {
      label: "Other",
      value: "Other",
    },
  ];

  console.log(settingData);

  const settingSchema = z.object({
    name: z
      .string({ required_error: intl.formatMessage({ id: "NAME_REQUIRED" }) })
      .min(1, intl.formatMessage({ id: "NAME_REQUIRED" })),
    // .max(50, "Name must be between 1 to 50 characters"),
    displayName: z
      .string({
        required_error: intl.formatMessage({ id: "DISPLAY_NAME_REQUIRED" }),
      })
      .min(1, intl.formatMessage({ id: "DISPLAY_NAME_REQUIRED" })),
    // .max(50, "Display Name must be between 1 to 50 characters"),
    pcFirstName: z
      .string({
        required_error: intl.formatMessage({
          id: "SIGNUP.FIRST_NAME_REQUIRED",
        }),
      })
      .min(1, intl.formatMessage({ id: "SIGNUP.FIRST_NAME_REQUIRED" })),
    // .max(15, "First Name  must be between 1 to 15 characters"),
    // pcLastName: z.string({ required_error: "Last name is optional" }).optional(),
    pcLastName: z
      .string({
        required_error: intl.formatMessage({ id: "SIGNUP.LAST_NAME_REQUIRED" }),
      })
      .min(1, intl.formatMessage({ id: "SIGNUP.LAST_NAME_REQUIRED" })),
    // .max(15, "Last Name  must be between 1 to 15 characters"),
    pcEmail: z
      .string({ required_error: intl.formatMessage({ id: "EMAIL_REQUIRED" }) })
      .email(intl.formatMessage({ id: "INVALID_EMAIL" }))
      .refine(
        (value) => {
          const strValue = value.toString().trim();
          return strValue !== "";
        },
        //empty field
        {
          message: intl.formatMessage({ id: "EMAIL_REQUIRED" }),
        },
      ),
    pcMobilePhoneNumber: z
      .union([z.string(), z.number()])
      .refine(
        (value) => {
          const strValue = value.toString().trim();
          return strValue !== "";
        },
        {
          message: intl.formatMessage({ id: "FIELD_REQUIRED" }),
        },
      )
      .refine(
        (value) => {
          const strValue = value.toString();
          return strValue.length >= 8;
        },
        {
          message: intl.formatMessage({ id: "MOBILE_MIN_8_DIGITS" }),
        },
      )
      .transform((value) => Number(value)), // Convert to number after validation
    // pcBusinessPhoneNumber:  z
    // .union([z.string(), z.number()])
    // .refine(
    //   (value) => {
    //     const strValue = value.toString().trim();
    //     return strValue !== "";
    //   },
    //   {
    //     message: "This field is Required",
    //   },
    // )
    // .refine(
    //   (value) => {
    //     const strValue = value.toString();
    //     return strValue.length >= 8;
    //   },
    //   {
    //     message: "Mobile number must be at least 8 digits",
    //   },
    // )
    // .transform((value) => Number(value)),

    // hqCountry: z
    //   .string({ required_error: "Country is Required" })
    //   .min(1)
    //   .refine((value) => value !== "", {
    //     message: "Country is Required",
    //   }),

    // defLang: z
    //   .string({ required_error: "Language is Required" })
    //   .min(1)
    //   .refine((value) => value !== "", {
    //     message: "Language is Required",
    //   }),
    // defCurrency: z
    //   .string({ required_error: "Country is Required" })
    //   .min(1)
    //   .refine((value) => value !== "", {
    //     message: "Currency is Required",
    //   }),
    // esgScore: z
    //   .union([z.string(), z.number()])
    //   .refine(
    //     (value) => {
    //       const strValue = value.toString().trim();
    //       return strValue !== "";
    //     },
    //     {
    //       message: "This field is Required",
    //     },
    //   )
    //   .transform((value) => {
    //     if (typeof value === "string") {
    //       const parsed = parseFloat(value);
    //       if (isNaN(parsed)) {
    //         throw new Error("Invalid number format");
    //       }
    //       return parsed;
    //     }
    //     return value;
    //   })

    //   .refine(
    //     (value) => {
    //       const strValue = value.toString();
    //       const parts = strValue.split(".");
    //       if (value < 0 || value > 100) return false;
    //       if (parts.length === 1) return true;
    //       if (parts.length === 2 && parts[1].length <= 2) return true;
    //       return false;
    //     },
    //     {
    //       message: "ESG Score must be between 1 and 100 decimal",
    //     },
    //   ),
    // badge: z.string({ required_error: "Badge is required" }).optional(),
    // uidValue: z.string().optional(),
    // uidType: z.string({ required_error: "Type is required" }).optional(),
    // category: z
    //   .string()
    //   .min(2, "Please select type")
    //   .refine((value) => value !== "", {
    //     message: "Category is Required",
    //   }),
    // tier: z.string().refine((value) => value !== "", {
    //   message: "Tier is Required",
    // }),
  });

  const [pathLocation, setPathLocation] = useState<string>();
  const { currentUser } = useAuth();
  // debugger
  useEffect(() => {
    setPathLocation(
      location.pathname.split("/")[location.pathname.split("/").length - 1],
    );
  }, [location]);

  const { data, isLoading } = useGetCountries();

  const countryOptions = useMemo(() => {
    if (!data) {
      return;
    }

    return data.map((item) => ({
      ...item,
      label: item.categoryValue,
      value: item.categoryValue,
    }));
  }, [data]);

  const { data: currencyData } = useGetCurrency();

  const currencies = useMemo(() => {
    if (!currencyData) {
      return [];
    }

    return currencyData.map((currency) => ({
      ...currency,
      value: currency.categoryValue,
      label: currency.categoryValue,
    }));
  }, [currencyData]);
  const formik = useFormik({
    initialValues: { ...settingData },
    validate: (values) => {
      try {
        settingSchema.parse(values);
        // setSettingData(values);
      } catch (e) {
        if (e instanceof z.ZodError) {
          const formattedErrors = {};
          e.errors.forEach((error) => {
            const _path = error.path.join(".");
            formattedErrors[_path] = error.message;
          });
          console.log(formattedErrors);
          return formattedErrors;
        }
      }
    },
    validateOnMount: false,
    validateOnChange: true,
    validateOnBlur: false,
    onSubmit: async (values, formikHelpers) => {
      setSettingData(values);
      setActiveTab(2);
    },
  });

  useEffect(() => {
    if (
      checkItem["1"] === false &&
      checkItem["2"] === true &&
      checkItem["3"] === true &&
      checkItem["4"] === true
    ) {
      setActiveTab(1);
    }
  }, [formik.values]);
  console.log(formik.values);

  useEffect(() => {
    if (pathLocation === "add-supplier" || pathLocation === "add-customer") {
      formik.setFieldValue("hqCountry", "United States");
      formik.setFieldValue("defLang", "English");
      formik.setFieldValue("defCurrency", "US Dollar");
    }
  }, [pathLocation]);

  return (
    <>
      <div
        className="col-12 d-flex justify-content-between  mx-5"
        // style={{ height: "5rem", marginLeft: "2rem", marginTop: "-50px" }}
      >
        <div className="d-flex gap-2">
          {/* {pathLocation !== "my-organization" && pathLocation !== "hierarchy" && (
          <i
            className="bi bi-arrow-left p-3 "
            style={{ fontSize: "3rem", color: "black", cursor: "pointer" }}
            onClick={() => onCancel()}
          ></i>
        )} */}
          {pathLocation !== "my-organization" &&
            pathLocation !== "hierarchy" && (
              <div
                className="d-flex align-items-center justify-content-center mt-5 mb-5"
                style={{
                  cursor: "pointer",
                  backgroundColor: "#EBEBEB",
                  borderRadius: "50%",
                  width: "30px",
                  height: "30px",
                  marginRight: "6px",
                }}
                onClick={() => onCancel()}
              >
                <IoMdArrowRoundBack
                  className="fs-1 mt-1"
                  style={{
                    fontSize: "1.5rem",
                    color: "#59636E",
                  }}
                />
              </div>
            )}

          {/* <img
            className=""
            style={{ maxWidth: "2.5rem" }}
            src={supplierIcon}
            alt="logo"
          ></img> */}
          <div className="d-flex ">
            <div>
              <h1 className="fw-bolder mt-6 ">
                {item ? (
                  <div>
                    <FormattedMessage
                      id={`${pathLocation === "edit-customer" ? intl.formatMessage({ id: "Edit CUSTOMER" }) : pathLocation === "my-organization" ? "My Organization" : pathLocation === "edit-supplier" ? intl.formatMessage({ id: "Edit SUPPLIER" }) : intl.formatMessage({ id: "My Organization" })}`}
                    />
                  </div>
                ) : (
                  <FormattedMessage
                    id={`${pathLocation === "add-customer" ? intl.formatMessage({ id: "ADD CUSTOMER" }) : pathLocation === "my-organization" ? intl.formatMessage({ id: "my-organization" }) : intl.formatMessage({ id: "ADD SUPPLIER" })}`}
                  />
                )}
              </h1>
            </div>
          </div>
        </div>
        {/* <div className=" text-end ">
          <div
            className="form-label  text-decoration-none  text-center  btn px-1 "
            style={{ padding: "0px" }}
          >
            <button
              className="mx-5 btn btn btn-light text-center mt-3 p-1 px-2 fs-6"
              onClick={() =>
                navigate(
                  `/history?id=${formik.initialValues.id}&name=${"Tenant"}`,
                )
              }
            >
              Timelines
            </button>
          </div>
        </div> */}
      </div>

      {/* <KTCard> */}
      <FormikProvider value={formik}>
        <form onSubmit={formik.handleSubmit}>
          <div className="form-group mx-20 mt-4">
            <div className="row">
              <div className="col-md-6">
                <FormikInput
                  type="text"
                  name="name"
                  label={
                    <div className="  fs-6 text-secondary-emphasis">
                      {pathLocation === "add-customer"
                        ? intl.formatMessage({ id: "Customer Name" })
                        : pathLocation === "my-organization"
                          ? intl.formatMessage({
                              id: currentUser?.userType,
                            }) +
                            " " +
                            intl.formatMessage({ id: "NAME" })
                          : intl.formatMessage({ id: "NAME" })}
                    </div>
                  }
                  labelClassName=" col-sm-12 col-lg-3 col-md-3"
                  containerClassName={"row d-flex align-items-center flex-wrap"}
                  inputContainer={"col-12 col-md-8 col-lg-8"}
                />
              </div>
              <div className="col-md-6 mt-5 mt-md-0">
                <FormikInput
                  type="text"
                  name="displayName"
                  label={
                    <div className="  fs-6 text-secondary-emphasis">
                      {intl.formatMessage({ id: "DISPLAY_NAME" })}{" "}
                    </div>
                  }
                  labelClassName=" col-sm-12 col-lg-3 col-md-3"
                  containerClassName={"row d-flex align-items-center flex-wrap"}
                  inputContainer={"col-12 col-md-8 col-lg-8"}
                />
              </div>
            </div>
            <div className="row mt-5">
              <div className="col-md-6">
                <FormikInput
                  type="text"
                  name="pcFirstName"
                  label={
                    <div className="  fs-6 text-secondary-emphasis">
                      {intl.formatMessage({ id: "SIGNUP.FIRST_NAME" })}{" "}
                    </div>
                  }
                  labelClassName=" col-sm-12 col-lg-3 col-md-3"
                  containerClassName={"row d-flex align-items-center flex-wrap"}
                  inputContainer={"col-12 col-md-8 col-lg-8"}
                />
              </div>
              <div className="col-md-6 mt-5 mt-md-0">
                <FormikInput
                  type="text"
                  name="pcLastName"
                  label={
                    <div className="  fs-6 text-secondary-emphasis">
                      {intl.formatMessage({
                        id: "LAST NAME",
                      })}{" "}
                    </div>
                  }
                  labelClassName=" col-sm-12 col-lg-3 col-md-3"
                  containerClassName={"row d-flex align-items-center flex-wrap"}
                  inputContainer={"col-12 col-md-8 col-lg-8"}
                />
              </div>
            </div>
            <div className="row mt-5">
              <div className="col-md-6">
                <FormikInput
                  type="text"
                  name="pcEmail"
                  label={
                    <div className="  fs-6 text-secondary-emphasis">
                      {intl.formatMessage({ id: "AUTH.INPUT.EMAIL" })}{" "}
                    </div>
                  }
                  labelClassName=" col-sm-12 col-lg-3 col-md-3"
                  containerClassName={"row d-flex align-items-center flex-wrap"}
                  inputContainer={"col-12 col-md-8 col-lg-8"}
                />
              </div>

              <div className="col-md-6 mt-5 mt-md-0">
                <FormikInput
                  type="number"
                  name="pcMobilePhoneNumber"
                  label={
                    <div className="  fs-6 text-secondary-emphasis">
                      {intl.formatMessage({ id: "SIGNUP.PHONE_NUMBER" })}{" "}
                    </div>
                  }
                  labelClassName=" col-sm-12 col-lg-3 col-md-3"
                  containerClassName={"row d-flex align-items-center flex-wrap"}
                  inputContainer={"col-12 col-md-8 col-lg-8"}
                  onWheel={(e) => e.target.blur()}
                />
              </div>
              <div className="col-md-6  mt-md-5 row">
                <label
                  htmlFor="tags"
                  className="fs-6 text-secondary-emphasis col-3 mt-2"
                >
                  {intl.formatMessage({ id: "Tags" })}{" "}
                </label>
                <TagsInput
                  // disabled={view === "view"}
                  inputContainer={true}
                  name="tags"
                  value={formik.values.tags}
                  onChange={(tags) => formik.setFieldValue("tags", tags)}
                  onBlur={() => formik.setFieldTouched("tags", true)}
                />
                {/* <ErrorMessage
                name="tags"
                component="div"
                className="invalid-feedback d-block"
              /> */}
              </div>
            </div>
          </div>
          <TabeButton item={item} formik1={formik?.values} />
          {activeTab === 1 && (
            <div className="form-group mx-18 mt-10 ">
              <div className="row d-flex align-items-center flex-wrap mt-5">
                <label className="col-sm-12 col-lg-3 col-md-3 form-label fs-6 text-secondary-emphasis mt-5">
                  {intl.formatMessage({ id: "UPLOAD_COMPANY_LOGO" })}
                </label>

                {/* Hidden file input */}
                <div className="col-6 px-2">
                  <input
                    name="icon"
                    type="file"
                    accept="image/*"
                    className=""
                    onChange={async (e) => {
                      const icon = e.target.files?.item(0);
                      if (!icon) return;

                      // File size validation (keep your existing logic)
                      const maxSizeInBytes = 63 * 1024;
                      if (icon.size > maxSizeInBytes) {
                        alert(intl.formatMessage({ id: "FILE_SIZE_EXCEEDED" }));
                        e.target.value = "";
                        setSelectedFile(null);
                        return;
                      }

                      setSelectedFile(icon);
                      formik.setFieldValue("icon", icon);
                    }}
                    style={{ display: "none" }}
                    id="logo-upload-input"
                  />

                  {/* Clickable image preview */}
                  <label
                    htmlFor="logo-upload-input"
                    style={{ cursor: "pointer" }}
                    className="w-100"
                  >
                    <div className="logo-preview ">
                      {selectedFile ? (
                        <img
                          src={URL.createObjectURL(selectedFile)}
                          alt="Upload preview"
                          style={{ maxHeight: "40px", maxWidth: "40px" }}
                        />
                      ) : item?.logo ? (
                        <img
                          src={`data:image/jpeg;base64,${item.logo}`}
                          alt="Upload preview"
                          style={{ maxHeight: "40px", maxWidth: "40px" }}
                        />
                      ) : (
                        <div className="default-logo">
                          <RiUploadCloud2Line
                            style={{ width: "40px", height: "40px" }}
                          />
                        </div>
                      )}
                      <span className="upload-text  ">
                        {intl.formatMessage({ id: "UPLOAD_COMPANY_LOGO" })}
                      </span>
                    </div>
                  </label>
                </div>
              </div>

              <div className="col-12 mt-5">
                {/* <SingleSelect
                    // label={"Category"
                    label={
                      <div className="fs-6 text-secondary-emphasis">
                        Category{" "}
                      </div>
                    }
                    labelclass={"col-lg-3 col-md-3 col-sm-12"}
                    // options={[{ label: "country", value: "vallue" }]}
                    options={CATEGORIES ?? []}
                    placeholder="Select Category"
                    name={"category"}
                    error=""
                    inpputClass={"col-lg-6 col-md-6   "}
                  /> */}
                <div className="row d-flex align-items-center flex-wrap">
                  <label className="col-sm-4 text-secondary-emphasis col-form-label col-form-label-sm fs-5  col-lg-3 col-md-3 col-sm-12">
                    {intl.formatMessage({ id: "Category" })}{" "}
                  </label>
                  <div className=" col-sm-12 col-lg-6 col-md-6">
                    <CustomCreatableSelect
                      select={intl.formatMessage({
                        id: "Please Select Category Value ",
                      })}
                      options={CATEGORIES}
                      value={formik.values.category}
                      onChange={(selectedOption) => {
                        console.log(selectedOption);
                        formik.setFieldValue(
                          "category",
                          selectedOption?.value || "",
                        );
                      }}
                      placeholder={intl.formatMessage({
                        id: "Type industry here",
                      })}
                      label={intl.formatMessage({ id: "Category" })}
                      name="category"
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
              </div>
              <div className="col-12 mt-5">
                {/* <SingleSelect
                    // label={"Category"}
                    label={
                      <div className="  fs-6 text-secondary-emphasis">
                        Tier Type{" "}
                      </div>
                    }
                    labelclass={"col-lg-3 col-md-3 col-sm-12"}
                    // options={[{ label: "country", value: "vallue" }]}
                    options={TYPES ?? []}
                    placeholder="Select Tier"
                    name={"tier"}
                    error=""
                    inpputClass={"col-lg-6 col-md-6 mx-2 mt "}
                  /> */}
                <div className="row d-flex align-items-center flex-wrap">
                  <label className="col-sm-4 text-secondary-emphasis col-form-label col-form-label-sm fs-5  col-lg-3 col-md-3 col-sm-12">
                    {" "}
                    {intl.formatMessage({ id: "TIER_TYPE" })}{" "}
                  </label>
                  <div className=" col-sm-12 col-lg-6 col-md-6">
                    <CustomCreatableSelect
                      select={"Select Category"}
                      options={TYPES}
                      value={formik.values.tier}
                      onChange={(selectedOption) => {
                        console.log(selectedOption);
                        formik.setFieldValue(
                          "tier",
                          selectedOption?.value || "",
                        );
                      }}
                      placeholder={intl.formatMessage({
                        id: "TYPE_INDUSTRY_HERE",
                      })}
                      label={intl.formatMessage({ id: "Tier" })}
                      name="tier"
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
              </div>

              <div className="col-12 mt-5">
                {/* <SingleSelect
                    // label={"Category"}
                    label={
                      <div className="  fs-6 text-secondary-emphasis">
                        Country/Region{" "}
                      </div>
                    }
                    labelclass={"col-lg-3 col-md-3 col-sm-12"}
                    // options={[{ label: "country", value: "vallue" }]}
                    options={countryOptions ?? []}
                    placeholder="Select country/Region"
                    name={"hqCountry"}
                    error=""
                    inpputClass={"col-lg-6 col-md-6 ml-5"}
                  /> */}
                <div className="row d-flex align-items-center flex-wrap">
                  <label className="col-sm-4 text-secondary-emphasis col-form-label col-form-label-sm fs-5  col-lg-3 col-md-3 col-sm-12">
                    {" "}
                    {intl.formatMessage({ id: "COUNTRY_REGION" })}{" "}
                  </label>
                  <div className=" col-sm-12 col-lg-6 col-md-6">
                    <Select
                      options={countryOptions}
                      value={countryOptions?.find(
                        (opt: any) => opt?.value === formik.values.hqCountry,
                      )}
                      onChange={(selectedOption: any) =>
                        formik.setFieldValue("hqCountry", selectedOption.value)
                      }
                      styles={{
                        menu: (provided) => ({
                          ...provided,
                          // maxHeight: 150,
                          // overflowY: "auto",
                        }),
                      }}
                    />
                  </div>
                </div>
              </div>
              <br />

              {/* <div className="col-12 ">
                  <SingleSelect
                    // label={"Category"}
                    label={
                      <div className="  fs-6 text-secondary-emphasis">
                        Language{" "}
                      </div>
                    }
                    labelclass={"col-lg-3 col-md-3 col-sm-12"}
                    // options={[{ label: "country", value: "vallue" }]}
                    options={Language ?? []}
                    placeholder="Select Language"
                    name={"defLang"}
                    error=""
                    inpputClass={"col-lg-6 col-md-6 ml-5"}
                  />
                </div> */}
              <div className="col-12 mt-5">
                <div className="row d-flex align-items-center flex-wrap">
                  <label className="col-sm-4 text-secondary-emphasis col-form-label col-form-label-sm fs-5  col-lg-3 col-md-3 col-sm-12">
                    {" "}
                    {intl.formatMessage({ id: "LANGUAGE" })}{" "}
                  </label>
                  <div className=" col-sm-12 col-lg-6 col-md-6">
                    <Select
                      options={Language}
                      value={Language?.find(
                        (opt: any) => opt?.value === formik.values.defLang,
                      )}
                      onChange={(selectedOption: any) =>
                        formik.setFieldValue("defLang", selectedOption.value)
                      }
                      styles={{
                        menu: (provided) => ({
                          ...provided,
                          // maxHeight: 150,
                          // overflowY: "auto",
                        }),
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* <div className="col-12 mt-5">
                  <SingleSelect
                    // label={"Category"}
                    label={
                      <div className="  fs-6 text-secondary-emphasis">
                        Currency{" "}
                      </div>
                    }
                    labelclass={"col-lg-3 col-md-3 col-sm-12"}
                    // options={[{ label: "country", value: "vallue" }]}
                    options={currencies ?? []}
                    placeholder="Select currency"
                    name={"defCurrency"}
                    error=""
                    inpputClass={"col-lg-6 col-md-6 ml-5"}
                  />
                </div> */}
              <div className="col-12 mt-5">
                <div className="row d-flex align-items-center flex-wrap">
                  <label className="col-sm-4 text-secondary-emphasis col-form-label col-form-label-sm fs-5  col-lg-3 col-md-3 col-sm-12">
                    {" "}
                    {intl.formatMessage({ id: "CURRENCY" })}{" "}
                  </label>
                  <div className=" col-sm-12 col-lg-6 col-md-6">
                    <Select
                      options={currencies}
                      value={currencies?.find(
                        (opt: any) => opt?.value === formik.values.defCurrency,
                      )}
                      onChange={(selectedOption: any) =>
                        formik.setFieldValue(
                          "defCurrency",
                          selectedOption.value,
                        )
                      }
                      styles={{
                        menu: (provided) => ({
                          ...provided,
                          // maxHeight: 150,
                          // overflowY: "auto",
                        }),
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className=" col-12 mt-5">
                <FormikInput
                  type="number"
                  name="esgScore"
                  onWheel={(e) => e.target.blur()}
                  label={
                    <div className="  fs-6 text-secondary-emphasis">
                      {intl.formatMessage({ id: "ESG_SCORE" })}{" "}
                    </div>
                  }
                  labelClassName=" col-sm-12 col-lg-3 col-md-3"
                  containerClassName={
                    "row d-flex align-items-center flex-wrap "
                  }
                  inputContainer={"col-12 col-md-6 col-lg-6"}
                />
              </div>

              <div className=" col-12 mt-5">
                <FormikInput
                  type="text"
                  name="badge"
                  label={
                    <div className="  fs-6 text-secondary-emphasis">
                      {intl.formatMessage({ id: "BADGE" })}{" "}
                    </div>
                  }
                  labelClassName=" col-sm-12 col-lg-3 col-md-3"
                  containerClassName={"row d-flex align-items-center flex-wrap"}
                  inputContainer={"col-12 col-md-6 col-lg-6"}
                />
              </div>
              <div className=" col-12 mt-5">
                <FormikInput
                  type="text"
                  name="uidType"
                  label={
                    <div className="  fs-6 text-secondary-emphasis">
                      {intl.formatMessage({ id: "UID_TYPE" })}{" "}
                    </div>
                  }
                  labelClassName=" col-sm-12 col-lg-3 col-md-3"
                  containerClassName={"row d-flex align-items-center flex-wrap"}
                  inputContainer={"col-12 col-md-6 col-lg-6"}
                />
              </div>
              <div className=" col-12 mt-5">
                <FormikInput
                  type="text"
                  name="uidValue"
                  label={
                    <div className="  fs-6 text-secondary-emphasis">
                      {intl.formatMessage({ id: "UID_VALUE" })}{" "}
                    </div>
                  }
                  labelClassName=" col-sm-12 col-lg-3 col-md-3"
                  containerClassName={"row d-flex align-items-center flex-wrap"}
                  inputContainer={"col-12 col-md-6 col-lg-6"}
                />
              </div>
              <div className=" col-12 mt-5">
                <FormikInput
                  type="number"
                  name="sbtiTarget"
                  label={
                    <div className="  fs-6 text-secondary-emphasis">
                      {intl.formatMessage({ id: "SBTI_TARGET" })}{" "}
                    </div>
                  }
                  labelClassName=" col-sm-12 col-lg-3 col-md-3"
                  containerClassName={"row d-flex align-items-center flex-wrap"}
                  inputContainer={"col-12 col-md-6 col-lg-6"}
                />
              </div>
              <div className=" col-12 mt-5">
                <FormikInput
                  type="number"
                  name="score"
                  label={
                    <div className="  fs-6 text-secondary-emphasis">
                      {intl.formatMessage({ id: "SCORE" })}{" "}
                    </div>
                  }
                  labelClassName=" col-sm-12 col-lg-3 col-md-3"
                  containerClassName={"row d-flex align-items-center flex-wrap"}
                  inputContainer={"col-12 col-md-6 col-lg-6"}
                />
              </div>
              {/* <div className=" col-12 mt-5">
                  <FormikInput
                    type="number"
                    name="totalCarbonEmissions"
                    label={
                      <div className="  fs-6 text-secondary-emphasis">
                        Total Carbon Emission***{" "}
                      </div>
                    }
                    labelClassName=" col-sm-12 col-lg-3 col-md-3"
                    containerClassName={
                      "row d-flex align-items-center flex-wrap"
                    }
                    inputContainer={"col-12 col-md-6 col-lg-6"}
                  />
                </div> */}
              <div className=" col-12 mt-5">
                <FormikInput
                  type="number"
                  name="allocation"
                  label={
                    <div className="  fs-6 text-secondary-emphasis">
                      {intl.formatMessage({ id: "Allocation" })}{" "}
                    </div>
                  }
                  labelClassName=" col-sm-12 col-lg-3 col-md-3"
                  containerClassName={"row d-flex align-items-center flex-wrap"}
                  inputContainer={"col-12 col-md-6 col-lg-6"}
                />
              </div>
              <div className=" col-12 mt-5">
                <FormikInput
                  type="number"
                  name="totalCo2"
                  label={
                    <div className="  fs-6 text-secondary-emphasis">
                      {intl.formatMessage({ id: "TOTAL_CO2" })}{" "}
                    </div>
                  }
                  labelClassName=" col-sm-12 col-lg-3 col-md-3"
                  containerClassName={"row d-flex align-items-center flex-wrap"}
                  inputContainer={"col-12 col-md-6 col-lg-6"}
                />
              </div>
              <div className=" d-flex  justify-content-end   gap-20 p-15 m-10">
                {pathLocation !== "my-organization" &&
                  pathLocation !== "hierarchy" && (
                    <button
                      type="button"
                      className="btn btn-primary btn-lg px-10 fs-6"
                      onClick={() => onCancel()}
                    >
                      {intl.formatMessage({ id: "CANCEL" })}{" "}
                    </button>
                  )}
                <button
                  type="submit"
                  className="btn btn-primary btn-lg px-10 fs-6 text-capitalize"
                >
                  {intl.formatMessage({ id: "Next" })}{" "}
                </button>
              </div>
            </div>
          )}
        </form>
        <>
          <div className="col-md-12 col-sm-12 col-lg-10   d-flex  flex-wrap m-1"></div>

          {/* {activeTab === 1 && <Settings />} */}
          {activeTab === 2 && <ContactDetails />}
          {activeTab === 3 && <Address item={item} />}
          {activeTab === 4 && item && <UserPermission item={item} />}
          {activeTab === 5 && <Organization {...props} />}
          {activeTab === 6 && <KeyValueAbout isedit={Boolean(settingData)} />}
        </>
        {/* <FormTabs activeTab={activeTab} /> */}
      </FormikProvider>
      {/* </KTCard> */}
    </>
  );
};
