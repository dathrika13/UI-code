import { Form as FormikForm, FormikProvider, useFormik } from "formik";
import { FormattedMessage, useIntl } from "react-intl";
import { FormikInput } from "@/app/components";
import React, { useEffect, useMemo, useState } from "react";
import { z } from "zod";
import { NodeApi } from "react-arborist";
import { useAuth } from "@/app/modules/auth";
import { FormikSelect } from "@/app/components/FormikSelect";
import {
  useCreateOfficeAddress,
  useGettOfficeByLoactionId,
  useUpdateOfficeAddress,
} from "../api/api";
import { useGetCountries, useGetStates } from "@/app/api/lookup/api";
import toast from "react-hot-toast";
import { useTree } from "../contextAPI/organizationContext";
import { KTCard } from "@/_metronic/helpers";
const initialFormValue = {
  locationName: "",
  address1: "",
  address2: "",
  state: "",
  zip: "",
  city: "",
  country: "",
};

const GeneralInformation = ({
  node,
  action,
}: {
  node: NodeApi;
  action: string;
}) => {
  const intl = useIntl();
  const { currentUser } = useAuth();
  const [loader, setLoader] = useState(false);
  const [countrys, setCountry] = useState({ title: "", value: "", label: "" });
  var { data: officeAddress } = useGettOfficeByLoactionId(
    node?.id,
    Boolean(action === "isEdit"),
  );
  const { refetch } = useTree();

  const validationSchema = z.object({
    locationName: z
      .string({
        required_error: intl.formatMessage({ id: "locationName" }),
      })
      .min(1, intl.formatMessage({ id: "locationName" })),

    address1: z
      .string({
        required_error: intl.formatMessage({ id: "address1" }),
      })
      .min(1, intl.formatMessage({ id: "address1" })),

    state: z
      .string({
        required_error: intl.formatMessage({ id: "state" }),
      })
      .min(1, intl.formatMessage({ id: "state" })),

    zip: z.preprocess(
      (val) => (val === "" ? undefined : Number(val)),
      z
        .number({
          required_error: intl.formatMessage({ id: "zip" }),
          invalid_type_error: intl.formatMessage({ id: "zipInvalid" }),
        })
        .refine(
          (val) => val.toString().length >= 4,
          intl.formatMessage({ id: "zipMin" }),
        ),
    ),

    city: z.string().superRefine((value, ctx) => {
      if (!value) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: intl.formatMessage({ id: "city" }),
        });
      } else if (!/^[A-Za-z\s]+$/.test(value)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: intl.formatMessage({ id: "cityOnlyLetters" }),
        });
      }
    }),

    country: z
      .string({
        required_error: intl.formatMessage({ id: "country" }),
      })
      .min(1, intl.formatMessage({ id: "country" })),
  });
  const { mutateAsync: createOfficeAddress } = useCreateOfficeAddress();
  const { mutateAsync: updateOfficeAddress } = useUpdateOfficeAddress();
  useEffect(() => {
    formik.resetForm();
    if (action === "addLocation") {
      officeAddress = null;
      formik.resetForm({
        values: {
          locationName: "",
          address1: "",
          address2: "",
          state: "",
          zip: "",
          city: "",
          country: "",
        },
      });
    }
    // console.log("action1", action, officeAddress);
    if (!officeAddress) {
      // console.log(formik.initialValues,"initialValues")
      return;
    }
    // console.log("action2", action);
    setCountry({
      title: officeAddress?.country,
      value: officeAddress?.country,
      label: officeAddress?.country,
    });
    formik.setValues(officeAddress);
    if (action === "isEdit") {
      formik.setFieldValue("locationName", node?.data?.locationName);
    }
  }, [officeAddress, node, action]);
  const { data: countryList } = useGetCountries();
  const { data: state } = useGetStates(countrys?.value);
  const formik = useFormik({
    initialValues: {
      locationName: officeAddress ? officeAddress.officeName : "",
      address1: officeAddress ? officeAddress?.address1 : "",
      address2: officeAddress?.address2 || "",
      state: officeAddress?.state || "",
      zip: officeAddress?.zip || "",
      city: officeAddress?.city || "",
      country: officeAddress?.country || "",
    },
    validate: (values: Record<string, any>) => {
      if (values.country !== "") {
        setCountry({
          title: values?.country,
          value: values?.country,
          label: values?.country,
        });
      }

      try {
        validationSchema.parse({
          ...values,
        });
      } catch (e) {
        if (e instanceof z.ZodError) {
          return e.formErrors.fieldErrors;
        }
      }
    },
    onSubmit: async (values, helper) => {
      if (!node?.parent?.id) {
        return;
      }
      const payload: createOfficeType = {
        ...values,
        locationId: +node?.data?.id,
        ownerId: currentUser?.userId,
        tenantId: currentUser?.tenantId,
      };
      console.log(payload);
      try {
        setLoader(true);
        console.log(payload);
        if (officeAddress && action === "isEdit") {
          await updateOfficeAddress({ ...payload, id: officeAddress?.id });
          toast.success(
            intl.formatMessage({ id: "Address Updated successfully" }),
          );
        } else {
          await createOfficeAddress(payload);
          toast.success(
            intl.formatMessage({ id: "Address Created successfully" }),
          );
        }
        setLoader(false);
        refetch();
        helper.resetForm();
      } catch (error) {
        console.log(error);
        toast.error((error as any).message);
        setLoader(false);
      }
    },
  });
  // make country options
  const countryOption = useMemo(() => {
    const _country =
      countryList &&
      countryList.map((el: countryList) => {
        return {
          title: el.categoryValue,
          value: el.categoryValue,
          label: el.categoryValue,
        };
      });

    return _country;
  }, [countryList]);

  //make state option
  const stateOption = useMemo(() => {
    if (!state) {
      return [{ title: "", value: "", label: "" }];
    }
    const _statess =
      state &&
      state.map((el: stateListType) => {
        return {
          title: el.categoryValue,
          value: el.categoryValue,
          label: el.categoryValue,
        };
      });

    return _statess;
  }, [state]);
  const handleCancel = () => {
    formik.resetForm(); // Reset the form to its initial state
  };
  const handleSelect = (event) => {
    formik.setFieldValue("state", "");
  };
  return (
    <KTCard className="px-6 py-5">
      <div>
        <h2>
          {action === "isEdit"
            ? intl.formatMessage({ id: "Edit" })
            : intl.formatMessage({ id: "Add New" })}{" "}
          : {intl.formatMessage({ id: "Location" })}
        </h2>
      </div>
      <div className="row d-flex flex-wrap gap-5 justify-content-start ">
        <FormikProvider value={formik}>
          <>
            <FormikForm autoComplete="off">
              <div className="my-2 d-flex justify-content-between col-12 m-0 p-0"></div>
              <div className="mt-4">
                <FormikInput
                  name="locationName"
                  placeHolder={intl.formatMessage({ id: "Organization Name" })}
                  label={intl.formatMessage({
                    id: "Name of the Organization",
                  })}
                  type="text"
                  required
                  labelClassName="me-2 col-lg-4 col-sm-12"
                  containerClassName="d-lg-flex col-lg-12 justify-content-start"
                  className="col-lg-12  col-sm-12 p-2 border border-secondary"
                />
              </div>

              <div className="mt-4">
                <FormikInput
                  name="address1"
                  placeHolder={intl.formatMessage({
                    id: "Address Line 1",
                  })}
                  label={intl.formatMessage({ id: "Address Line 1" })}
                  type="text"
                  required
                  labelClassName="me-2 col-lg-4 col-sm-12"
                  containerClassName="d-lg-flex col-lg-12 justify-content-start"
                  className="col-lg-7  col-sm-12 p-2 border border-secondary"
                />
              </div>
              <div className="mt-4">
                <FormikInput
                  name="address2"
                  placeHolder={intl.formatMessage({
                    id: "Address Line 2",
                  })}
                  label={intl.formatMessage({ id: "Address Line 2" })}
                  type="text"
                  labelClassName="me-2 col-lg-4 col-sm-12"
                  containerClassName="d-lg-flex col-lg-12 justify-content-start"
                  className="col-lg-7  col-sm-12 p-2 border border-secondary"
                />
              </div>
              <div className="mt-4" onClick={handleSelect}>
                <FormikSelect
                  labelClassName="me-2 col-lg-4 col-sm-12"
                  containerClassName="d-lg-flex col-lg-12 justify-content-start"
                  inputContainer="col-lg-4  col-sm-12"
                  className="col-lg-4  col-sm-12 p-2 border border-secondary"
                  name="country"
                  options={countryOption}
                  required
                  placeHolder={intl.formatMessage({ id: "Select Country" })}
                  label={intl.formatMessage({ id: "Country" })}
                  isFormik={true}
                />
              </div>
              <div className="mt-4">
                <FormikSelect
                  name="state"
                  labelClassName="me-2 col-lg-4 col-sm-12"
                  containerClassName="d-lg-flex col-lg-12 justify-content-start"
                  inputContainer="col-lg-4  col-sm-12"
                  className="col-lg-12  col-sm-12 p-2 border border-secondary"
                  options={stateOption}
                  required
                  placeHolder={intl.formatMessage({
                    id: "Select State",
                  })}
                  label={intl.formatMessage({ id: "State/Province" })}
                  isFormik={true}
                />
              </div>
              <div className="mt-4">
                <FormikInput
                  name="city"
                  placeHolder={intl.formatMessage({
                    id: "City Name",
                  })}
                  label={intl.formatMessage({ id: "City" })}
                  type="text"
                  required
                  labelClassName="me-2 col-lg-4 col-sm-12"
                  containerClassName="d-lg-flex col-lg-12 justify-content-start"
                  className="col-lg-7  col-sm-12 p-2 border border-secondary"
                />
              </div>
              <div className="mt-4">
                <FormikInput
                  name="zip"
                  placeHolder={intl.formatMessage({ id: "123456" })}
                  label={intl.formatMessage({ id: "Postal Code" })}
                  type="number"
                  required
                  labelClassName="me-2 col-lg-4 col-sm-12"
                  containerClassName="d-lg-flex col-lg-12 justify-content-start"
                  className="col-lg-7  col-sm-12 p-2 border border-secondary"
                />
              </div>
              <div className="d-flex flex-end gap-3">
                <button
                  style={{ marginTop: 10 }}
                  type="submit"
                  className="btn btn-primary"
                >
                  {loader && (
                    <span
                      className="spinner-border spinner-border-sm mx-2"
                      role="status"
                      aria-hidden="true"
                    ></span>
                  )}{" "}
                  <FormattedMessage id="Submit" />
                </button>
              </div>
            </FormikForm>
          </>
        </FormikProvider>
      </div>
    </KTCard>
  );
};

export default GeneralInformation;
