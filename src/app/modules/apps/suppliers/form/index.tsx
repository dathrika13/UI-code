import { Fragment, useEffect, useMemo, useState } from "react";
import { FormAddress, SuppliersData } from "../types";
import { FormikProvider, useFormik } from "formik";
import { Header, RenderTextInputComponent, SingleSelect } from "./utils";
import { SuppliersAddress } from "./address";
import { v4 as uuid } from "uuid";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { addSupplierList, editSupplier } from "../api";
import { useGetCountries, useGetCurrency } from "../../../../api/lookup/api";
import { z } from "zod";
import clsx from "clsx";
import toast from "react-hot-toast";
import { AxiosError } from "axios";
import { useIntl } from "react-intl";
import { useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useGenerateImageData } from "@/app/hooks/useGenerateImageData";
import { useAuth } from "@/app/modules/auth";

interface Props {
  cancel: (b: boolean) => void;
  item: any;
  isEditable?: boolean;
}

const schema = (intl: any) =>
  z.object({
    name: z
      .string({
        required_error: intl.formatMessage({ id: "supplier.name.required" }),
      })
      .min(1),

    displayName: z
      .string({
        required_error: intl.formatMessage({
          id: "supplier.displayName.required",
        }),
      })
      .min(1),

    pcFirstName: z
      .string({
        required_error: intl.formatMessage({
          id: "supplier.pcFirstName.required",
        }),
      })
      .min(1),

    pcLastName: z.string().optional(),

    pcEmail: z
      .string({
        required_error: intl.formatMessage({ id: "supplier.pcEmail.required" }),
      })
      .email(intl.formatMessage({ id: "email.invalid" })),

    pcMobilePhoneNumber: z
      .number()
      .refine((value) => value.toString().length >= 8, {
        message: intl.formatMessage({ id: "phone.min" }),
      })
      .transform((value) => Number(value)),

    pcBusinessPhoneNumber: z
      .number()
      .refine((value) => value.toString().length >= 8, {
        message: intl.formatMessage({ id: "phone.min" }),
      })
      .transform((value) => Number(value)),

    hqCountry: z
      .string({
        required_error: intl.formatMessage({ id: "supplier.country.required" }),
      })
      .min(1),

    defLang: z
      .string({
        required_error: intl.formatMessage({
          id: "supplier.language.required",
        }),
      })
      .min(1),

    defCurrency: z
      .string({
        required_error: intl.formatMessage({
          id: "supplier.currency.required",
        }),
      })
      .min(1),

    esgScore: z
      .number({
        required_error: intl.formatMessage({
          id: "supplier.esgScore.required",
        }),
      })
      .min(1)
      .max(100),

    badge: z
      .string({
        required_error: intl.formatMessage({ id: "supplier.badge.required" }),
      })
      .min(1),

    tenantContacts: z.array(
      z.object({
        firstName: z
          .string({
            required_error: intl.formatMessage({
              id: "supplier.contact.firstName.required",
            }),
          })
          .min(1),
        lastName: z.string().min(1),
        email: z
          .string()
          .email(intl.formatMessage({ id: "email.invalid" }))
          .min(1),
        mobile: z
          .number()
          .refine((value) => value.toString().length >= 8, {
            message: intl.formatMessage({ id: "phone.min" }),
          })
          .transform((value) => Number(value)),
        workPhone: z
          .number()
          .refine((value) => value.toString().length >= 8, {
            message: intl.formatMessage({ id: "phone.min" }),
          })
          .transform((value) => Number(value)),
      }),
    ),

    uidValue: z.any(),
    uidType: z
      .string({
        required_error: intl.formatMessage({ id: "supplier.uidType.required" }),
      })
      .min(1),

    category: z
      .string()
      .min(2, intl.formatMessage({ id: "supplier.category.required" }))
      .optional(),

    tier: z
      .string()
      .min(2, intl.formatMessage({ id: "supplier.tier.required" })),

    hierarchyLevel: z
      .string()
      .min(2, intl.formatMessage({ id: "supplier.hierarchyLevel.required" }))
      .optional(),

    tenantAddresses: z
      .array(
        z.object({
          uuid: z.string().optional().nullable(),
          addressType: z
            .string({
              required_error: intl.formatMessage({
                id: "supplier.addressType.required",
              }),
            })
            .min(1),
          street1: z
            .string({
              required_error: intl.formatMessage({
                id: "supplier.street1.required",
              }),
            })
            .min(1, intl.formatMessage({ id: "supplier.street1.required" })),
          street2: z.string().optional(),
          city: z
            .string({
              required_error: intl.formatMessage({
                id: "supplier.city.required",
              }),
            })
            .min(1, intl.formatMessage({ id: "supplier.city.required" })),
          state: z.optional(
            z.string().min(1, intl.formatMessage({ id: "required" })),
          ),
          country: z
            .string({
              required_error: intl.formatMessage({
                id: "supplier.country.required",
              }),
            })
            .min(1),
          locale: z
            .string({
              required_error: intl.formatMessage({
                id: "supplier.locale.required",
              }),
            })
            .min(1, intl.formatMessage({ id: "supplier.locale.required" })),
          currency: z
            .string({
              required_error: intl.formatMessage({
                id: "supplier.currency.required",
              }),
            })
            .min(1),
        }),
      )
      .min(0),
  });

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

const hierarchyLevel = [
  {
    label: "Corporate",
    value: "Corporate",
  },
  {
    label: "Location",
    value: "Location",
  },
  {
    label: "Custom",
    value: "Custom",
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

export const SupplierForm = (props: Props): JSX.Element => {
  const [selectedFile, setSelectedFile] = useState<File | any>();
  const location = useLocation();
  const [pathLocation, setPathLocation] = useState<string>();
  const { currentUser } = useAuth();

  useEffect(() => {
    setPathLocation(
      location.pathname.split("/")[location.pathname.split("/").length - 1],
    );
  }, [location]);

  const { cancel, item } = props;
  const queryClient = useQueryClient();
  const onCancel = () => cancel(false);
  const intl = useIntl();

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

  const getImage = useGenerateImageData();

  const { data: imageData = null } = useQuery({
    queryKey: ["image", item],
    queryFn: async () => {
      if (!item.logo) {
        return null;
      }
      return await getImage(item.logo);
    },
  });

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
  const [isSubmitting, setSubmit] = useState(false);
  const [formData, setFormData] = useState<SuppliersData>({
    id: item?.id ? item.id : "",
    sbtiTarget: item?.sbtiTarget || 0,
    name: item?.name || "",
    displayName: item?.displayName || "",
    pcFirstName: item?.pcFirstName || "",
    pcLastName: item?.pcLastName || "",
    pcEmail: item?.pcEmail || "",
    pcMobilePhoneNumber: Number(item?.pcMobilePhoneNumber) ?? "",
    pcBusinessPhoneNumber: Number(item?.pcBusinessPhoneNumber) ?? "",
    hqCountry: item?.hqCountry || "",
    defLang: item?.defLang || "",
    defCurrency: item?.defCurrency || "",
    esgScore: Number(item?.esgScore ?? ""),
    tags: item?.tags?.split(",").length > 1 ? item?.tags?.split(",") : [],
    badge: item?.badge || "",
    logo: imageData,
    status: "Active",
    tenantAddresses: item?.tenantAddresses || [],
    score: Number(item?.score ?? 0),
    totalCo2: Number(item?.totalCo2 ?? 0),
    totalCarbonEmissions: Number(item?.totalCarbonEmissions ?? 0),
    allocation: Number(item?.allocation ?? 0),
    tenantContacts: [
      {
        firstName: item?.tenantContacts[0]?.firstName || "",
        lastName: item?.tenantContacts[0]?.lastName || "",
        email: item?.tenantContacts[0]?.email || "",
        mobile: Number(item?.tenantContacts[0]?.mobile) ?? "",
        workPhone: Number(item?.tenantContacts[0]?.workPhone) ?? "",
      },
    ],
    uidValue: item?.uidValue || "",
    uidType: item?.uidType || "",
    category: item?.category || "",
    tier: item?.tier || "",
    hierarchyLevel: item?.hierarchyLevel || "",
    type:
      pathLocation === "add-customer"
        ? "Customer"
        : pathLocation === "my-organization"
          ? currentUser?.userType
          : "Supplier",
    tenantTypes:
      item?.tenantTypes?.length > 0
        ? item.tenantTypes
        : [
            {
              type:
                pathLocation === "add-customer"
                  ? "Customer"
                  : pathLocation === "my-organization"
                    ? currentUser?.userType
                    : "Supplier",
            },
          ],
  });

  const addSupplierMutation = useMutation({
    mutationKey: ["add-supplier-list"],
    mutationFn: addSupplierList,
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["set-up-suppliers-list"],
      });

      pathLocation == "suppliers" &&
        toast.success(
          intl.formatMessage({ id: "Supplier Created Successfully" }),
        );

      pathLocation == "add-customer" &&
        toast.success(
          intl.formatMessage({ id: "Customer Created Successfully" }),
        );
      pathLocation == "my-organization" &&
        toast.success(
          intl.formatMessage({ id: "My Organization Created Successfully" }),
        );
      setSubmit(false);
      cancel(false);
    },
    onError: (error) => {
      setSubmit(false);
      if (error instanceof AxiosError && error.response?.status === 409) {
        toast.error(
          intl.formatMessage({ id: "Supplier with the same already exists" }),
        );
        return;
      }
      toast.error(
        error.message ??
          intl.formatMessage({ id: "Failed to create a supplier" }),
      );
    },
  });

  const editSupplierMutation = useMutation({
    mutationKey: ["edit-supplier-list"],
    mutationFn: editSupplier,
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["set-up-suppliers-list"],
      });

      pathLocation == "suppliers" &&
        toast.success(
          intl.formatMessage({ id: "Supplier Updated Successfully" }),
        );

      pathLocation == "add-customer" &&
        toast.success(
          intl.formatMessage({ id: "Customer Updated Successfully" }),
        );
      setSubmit(false);
      pathLocation !== "my-organization" && cancel(false);
      // cancel(false);
    },
    onError: (error) => {
      setSubmit(false);
    },
  });
  const formik = useFormik({
    initialValues: { ...formData },
    validate: (values) => {
      try {
        schema(intl).parse(values);
      } catch (e) {
        if (e instanceof z.ZodError) {
          const formattedErrors = {};
          e.errors.forEach((error) => {
            const _path = error.path.join(".");
            formattedErrors[_path] = error.message;
          });
          return formattedErrors;
        }
      }
    },
    validateOnMount: false,
    validateOnChange: true,
    validateOnBlur: false,
    onSubmit: async (values, formikHelpers) => {
      const tenantAddresses = [
        ...values.tenantAddresses,
      ] as unknown as FormAddress[];
      const formattedAddress = tenantAddresses.map((address) => ({
        ...address,
        country: address.country,
        state: address.state,
        currency: address.currency,
        addressType: address.addressType,
        uuid: uuid(),
      }));
      try {
        setSubmit(true);
        const newValue = {
          ...values,
          defCurrency: values.defCurrency,
          hqCountry: values.hqCountry,
          tenantAddresses: [...formattedAddress],
          category: values.category,
          tier: values.tier,
          type:
            pathLocation === "add-customer"
              ? "Customer"
              : pathLocation === "my-organization"
                ? currentUser?.userType
                : "Supplier",
        };
        delete (newValue as any)?.["supplierContactDto"];

        const data = new FormData();
        data.append(
          "tenantData",
          new Blob([JSON.stringify(newValue)], { type: "application/json" }),
        );
        data.append("logo", selectedFile ?? imageData);

        if (!item) {
          await addSupplierMutation.mutateAsync(data);
        } else {
          await editSupplierMutation.mutateAsync({
            payload: data,
            tenantAddresses: formattedAddress,
            id: item?.id,
          });

          pathLocation === "my-organization" &&
            toast.success(
              intl.formatMessage({ id: "Update Your Organization" }),
            );
        }
        // navigate("suppliers")
      } catch (e) {
        toast.error((e as Error).message);
      } finally {
        setSubmit(false);
      }
    },
  });

  const handleAddAddress = () => {
    const id = uuid();
    let tempData = [...formik.values.tenantAddresses];

    tempData.push({
      uuid: id,
      id: "",
      addressType: "",
      street1: "",
      street2: "",
      city: "",
      state: "",
      country: "",
      locale: "",
      currency: "",
    });

    formik.setValues({
      ...formik.values,
      tenantAddresses: tempData,
    });
  };

  const handleAddressDelete = (id: string) => {
    let tempData = [...formData.tenantAddresses];
    tempData = tempData.filter((add) => add.id !== id);
    setFormData((state) => ({
      ...state,
      tenantAddresses: tempData,
    }));
    formik.setFieldValue("tenantAddresses", tempData);
  };

  if (isLoading) {
    return <p> {intl.formatMessage({ id: "Loading..." })}</p>;
  }

  return (
    <>
      <FormikProvider value={formik}>
        <form className="pb-8" onSubmit={formik.handleSubmit}>
          {props.isEditable && <Header item={item} handleCross={cancel} />}
          <RenderTextInputComponent
            name="name"
            label={` ${
              pathLocation === "add-customer"
                ? "Customer Name"
                : pathLocation === "my-organization"
                  ? currentUser?.userType + " " + "Name"
                  : "Supplier Name"
            }`}
          />

          <br />
          <RenderTextInputComponent name="displayName" label="Display Name" />
          <br />
          <RenderTextInputComponent name="pcFirstName" label="First Name" />
          <br />
          <RenderTextInputComponent name="pcLastName" label="Last Name" />
          <br />

          <RenderTextInputComponent name="pcEmail" label="Email" />
          <br />
          <div className="form-group row d-flex">
            <div className="col-sm-1" />
            <label className="col-sm-4 col-form-label col-form-label-sm">
              {intl.formatMessage({ id: "Upload Company Logo" })}
            </label>
            <div className="col-sm-6 d-flex gap-5">
              <div>
                {item ? (
                  <img
                    style={{ height: "40px", width: "40px" }}
                    src={`data:image/jpeg;base64,${item.logo}`}
                    alt=""
                  />
                ) : (
                  ""
                )}
              </div>
              <div className="mt-3">
                <input
                  name="icon"
                  type="file"
                  placeholder="some description.."
                  onChange={async (e) => {
                    const icon = e.target.files?.item(0);
                    if (!icon) return;
                    const maxSizeInBytes = 63 * 1024; // 63 KB
                    if (icon.size > maxSizeInBytes) {
                      alert(
                        "The file exceeds the maximum size limit of 60 KB. Please choose a smaller file.",
                      );
                      e.target.value = ""; // Clear the input field
                      setSelectedFile(null);
                      return;
                    }

                    setSelectedFile(icon);
                    // formik.setFieldValue("icon", icon)
                  }}
                />
              </div>
            </div>
          </div>
          <br />
          <SingleSelect
            label={"Category"}
            // options={[{ label: "country", value: "vallue" }]}
            options={CATEGORIES ?? []}
            placeholder="Select Category"
            name={"category"}
            error=""
          />
          <br />
          <SingleSelect
            label={" Tier Type"}
            // options={[{ label: "country", value: "vallue" }]}
            options={TYPES ?? []}
            placeholder="Select Tier"
            name={"tier"}
            error=""
          />
          <br />
          <SingleSelect
            label={" Hierarchy Level"}
            // options={[{ label: "country", value: "vallue" }]}
            options={hierarchyLevel ?? []}
            placeholder="Select Hierarchy"
            name={"hierarchyLevel"}
            error=""
          />
          <br />
          <RenderTextInputComponent
            name="pcMobilePhoneNumber"
            // label="PC Mobile"
            label="Mobile"
            type="number"
          />
          <br />
          <RenderTextInputComponent
            name="pcBusinessPhoneNumber"
            // label="PC Business mobile"
            label="Business mobile"
            type="number"
          />
          <br />

          <SingleSelect
            label={"Country/Region"}
            // options={[{ label: "country", value: "vallue" }]}
            options={countryOptions ?? []}
            placeholder="Select country/Region"
            name={"hqCountry"}
            error=""
          />
          <br />
          <SingleSelect
            label={"Language"}
            options={Language}
            placeholder="Select Language"
            name={"defLang"}
            error=""
          />
          <br />

          <SingleSelect
            label={"Currency"}
            options={currencies}
            placeholder="Select currency"
            name={"defCurrency"}
            error=""
          />
          <br />
          <RenderTextInputComponent
            name="esgScore"
            label="ESG Score"
            type="number"
            min={0}
            max={100}
          />
          <br />
          <RenderTextInputComponent name="badge" label="Badge" />
          <br />
          <RenderTextInputComponent name="uidType" label="UID Type" />
          <br />
          <RenderTextInputComponent name="uidValue" label="UID Value" />
          <br />

          <h3 className="ms-8 my-4">{`${pathLocation === "add-customer" ? "Customer Contact Details" : pathLocation === "my-organization" ? currentUser?.userType + " " + "Contact Details" : "Supplier Contact Details"}`}</h3>
          <div>
            <RenderTextInputComponent
              name={`tenantContacts.${[0]}.firstName`}
              label="First Name"
            />
            <br />
            <RenderTextInputComponent
              name={`tenantContacts.${[0]}.lastName`}
              label="Last Name"
            />
            <br />
            <RenderTextInputComponent
              name={`tenantContacts.${[0]}.email`}
              label="Email"
              type="email"
            />
            <br />
            <RenderTextInputComponent
              name={`tenantContacts.${[0]}.workPhone`}
              label="Work phone"
              type="number"
            />
            <br />
            <RenderTextInputComponent
              name={`tenantContacts.${[0]}.mobile`}
              label="Mobile"
              type="number"
            />
            <br />
            <div className="ms-15">
              <div></div>
              {(formik.errors.tenantContacts as Array<string>)?.length > 0 && (
                <div className={clsx("text-danger mt-2")}>
                  {intl.formatMessage({
                    id: "Please check all fields Or Mobile number must be at least 8 digits",
                  })}
                </div>
              )}
            </div>
          </div>

          {formik.values.tenantAddresses?.map((add, index) => {
            return (
              <Fragment key={index}>
                <SuppliersAddress
                  onAddressDelete={(id) => handleAddressDelete(id)}
                  numberOfAddress={index}
                  countryOptions={countryOptions}
                  currencyOptions={currencies}
                />
              </Fragment>
            );
          })}

          <br />
          {props?.isEditable && (
            <div className="form-group row">
              <div className="col-sm-1" />
              <div className="col-sm-4 gap-1 col-form-label col-form-label-sm d-inline-flex align-items-center">
                <h3>{intl.formatMessage({ id: "Address" })}</h3>
                <i
                  onClick={() => handleAddAddress()}
                  className="bi bi-plus-circle cursor-pointer fs-2 text-success"
                ></i>
              </div>
              <div className="col-sm-7" />
            </div>
          )}
          <br />
          {props?.isEditable && (
            <div className="justify-content-end mx-20 d-flex pt-15">
              {pathLocation !== "my-organization" && (
                <button
                  type="reset"
                  onClick={() => onCancel()}
                  className="btn btn-light me-3"
                  data-kt-users-modal-action="cancel"
                  disabled={formik.isSubmitting}
                >
                  {intl.formatMessage({ id: "Discard" })}
                </button>
              )}

              <button
                type="submit"
                className="btn btn-primary"
                data-kt-users-modal-action="submit"
                disabled={isSubmitting}
              >
                {!isSubmitting ? (
                  <span className="indicator-label">
                    {intl.formatMessage({ id: "Submit" })}
                  </span>
                ) : (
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
          )}
        </form>
      </FormikProvider>
    </>
  );
};
