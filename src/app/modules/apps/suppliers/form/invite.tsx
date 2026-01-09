import { Formik, Form, Field, ErrorMessage } from "formik";
import { z } from "zod";
import { useState } from "react";
import Model from "../model";
import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { queryClient } from "@/queryClient";
import { AxiosError } from "axios";
import { FormattedMessage, useIntl } from "react-intl";
import { editInvite, invitesupplier } from "../api";
import { Invite as IInvite } from "../types";
import { useNavigate } from "react-router-dom";
import { FormikInput } from "@/app/components";
import { PageTitle } from "@/_metronic/layout/core";
import { KTCard } from "@/_metronic/helpers";
import * as yup from "yup";
interface FormData {
  taxid: string;
  name: string;
  firstName: string;
  lastName: string;
  Email: string;
  contactNumber: number | string;
  website: string;
}

export default function Invite({ cancel, item }: { cancel: any; item: any }) {
  const [showmodel, setShowModel] = useState<boolean>(false);
  const onCancel = () => cancel(false) || null;
  const intl = useIntl();
  const naviagate = useNavigate();
  const rowSchema = (intl: any) =>
    yup.object().shape({
      name: yup
        .string()
        .required(intl.formatMessage({ id: "Business Name is Required" }))
        .min(
          1,
          intl.formatMessage({
            id: "Business Name must be at least 1 character",
          }),
        ),

      website: yup
        .string()
        .required(intl.formatMessage({ id: "Website is Required" }))
        .min(
          8,
          intl.formatMessage({ id: "Website must be at least 8 characters" }),
        ),

      taxid: yup
        .string()
        .required(intl.formatMessage({ id: "Tax ID is Required" }))
        .min(
          8,
          intl.formatMessage({ id: "Tax ID must be at least 8 characters" }),
        ),

      Email: yup
        .string()
        .required(intl.formatMessage({ id: "Email is Required" }))
        .email(intl.formatMessage({ id: "Invalid Email format" })),

      // If you want to include contactNumber later, uncomment below:
      /*
    contactNumber: yup
      .string()
      .required(intl.formatMessage({ id: "Contact Number is Required" }))
      .matches(/^[0-9]+$/, intl.formatMessage({ id: "Contact Number must be numeric" }))
      .min(8, intl.formatMessage({ id: "Contact Number must be at least 8 digits" }))
      .max(15, intl.formatMessage({ id: "Contact Number must not exceed 15 digits" })),
    */
    });

  // const validation = (values: Record<string, any>) => {
  //   try {
  //     rowSchema.parse(values);
  //   } catch (e) {
  //     if (e instanceof z.ZodError) {

  //       console.log(e.formErrors?.fieldErrors)
  //       return e.formErrors?.fieldErrors
  //     }
  //   }
  // };

  const editInviteSupplier = useMutation({
    mutationKey: ["edit-supplier-list"],
    mutationFn: editInvite,
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["set-up-suppliers-list"],
      });
      // cancel(false);
    },
    onError: (error) => {
      if (error instanceof AxiosError && error.response?.status === 412) {
        toast.error(
          intl.formatMessage({ id: "Supplier with the same already exists" }),
        );
        return;
      }
      toast.error(
        error.message ??
          intl.formatMessage({ id: "Failed to invite supplier" }),
      );
    },
  });

  const inviteSupplier = useMutation({
    mutationKey: ["add-supplier-list"],
    mutationFn: invitesupplier,
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["set-up-suppliers-list"],
      });
    },
    onError: (error) => {
      if (error instanceof AxiosError && error.response?.status === 500) {
        toast.error(
          intl.formatMessage({
            id: "Supplier with the same details already exists",
          }),
        );
        return;
      }
      toast.error(
        error.message ??
          intl.formatMessage({ id: "Failed to create a supplier" }),
      );
    },
  });
  return (
    <KTCard>
      {showmodel ? (
        <Model setShowModel={setShowModel} onCancel={onCancel} />
      ) : (
        <div className="cuntainer">
          <div className="row">
            {item ? (
              <div className="d-flex gap-5">
                {/* <i
              className="bi bi-arrow-left  "
              style={{ fontSize: "2rem", color: "black", cursor: "pointer" }}
              onClick={() => onCancel()}
            ></i> */}
                {/* <h2>Edit Invite Supplier</h2> */}
                <div className="col-12">
                  <PageTitle
                    clickInvite={() => onCancel()}
                    breadcrumbs={[
                      {
                        title: "Supplier List",
                        path: "tenant/suppliers",
                        isActive: false,
                        isSeparator: false,
                      },
                    ]}
                  >
                    {intl.formatMessage({ id: "Edit Invite Supplier" })}
                  </PageTitle>
                </div>
              </div>
            ) : (
              <div className="col-12">
                <PageTitle
                  breadcrumbs={[
                    {
                      title: "Supplier List",
                      path: "tenant/suppliers",
                      isActive: false,
                      isSeparator: false,
                    },
                  ]}
                >
                  {intl.formatMessage({ id: "Invite Supplier" })}
                </PageTitle>
              </div>
            )}
            <div className="row mt-15">
              <div className="col-3"></div>
              <div className="col-8"></div>
            </div>
            <div className="row">
              <div className="col-3"></div>
              <div className="col-8">{/* <h2>Invite Supplier</h2> */}</div>
            </div>
            <Formik
              initialValues={{
                name: item?.name ? item.name : "",
                firstName: item?.pcFirstName ? item.pcFirstName : "",
                lastName: item?.pcLastName ? item.pcLastName : "",
                Email: item?.pcEmail ? item.pcEmail : "",
                contactNumber: item?.pcMobilePhoneNumber
                  ? parseInt(item?.pcMobilePhoneNumber)
                  : "",
                website: item?.other,
                taxid: item?.uidValue,
              }}
              validationSchema={rowSchema}
              onSubmit={async (values: FormData) => {
                const payload: IInvite = {
                  id: item?.id ? item?.id : "",
                  name: values.name,
                  uidType: null,
                  uidValue: values?.taxid ? values?.taxid : "",
                  other: values?.website ? values.website : "",
                  displayName: null,
                  pcFirstName: values.name ? values.name : "",
                  pcLastName: `${values.name}user`,
                  pcEmail: values.Email,
                  pcMobilePhoneNumber: 987654321,
                  pcBusinessPhoneNumber: 987654321,
                  logo: null,
                  hqCountry: null,
                  defLang: null,
                  defCurrency: null,
                  esgScore: null,
                  badge: null,
                  hierarchyLevel: null,
                  category: null,
                  tier: null,
                  status: item?.status ? item?.status : "Inactive",
                  type: "Supplier",
                  tenantAddresses: [],
                  tenantContacts: [],
                  tenantData: [],
                };

                const data = new FormData();
                data.append(
                  "tenantData",
                  new Blob([JSON.stringify(payload)], {
                    type: "application/json",
                  }),
                );
                data.append("logo", "");
                //   values.Attachments = attachmentBase64;
                if (!item) {
                  const CallData = await inviteSupplier.mutateAsync(data);
                  console.log(CallData);
                  if (CallData) {
                    setShowModel(true);
                  }
                } else {
                  const editData = await editInviteSupplier.mutateAsync({
                    payload: data,
                    id: item?.id,
                  });

                  setShowModel(true);
                }
              }}
            >
              {({ errors, touched }) => (
                <div className="">
                  <div className="row ">
                    <Form>
                      <div className="row">
                        {/* <div className="col-2"></div> */}
                        <div className="col-3"></div>
                        <div className="col-4">
                          <FormikInput
                            name="name"
                            label="Business Name"
                            placeHolder=""
                            type="text"
                          />
                        </div>
                      </div>
                      <div className="row  ">
                        <div className="col-3"></div>
                        <div className="col-4">
                          <FormikInput
                            name="website"
                            label="Website Url"
                            placeHolder=""
                            type="text"
                          />
                        </div>
                      </div>
                      <div className="row ">
                        <div className="col-3"></div>
                        <div className="col-4">
                          <FormikInput
                            name="taxid"
                            label="Tax Id"
                            placeHolder=""
                            type="text"
                          />
                        </div>
                      </div>

                      <div className="row">
                        <div className="col-3"></div>
                        <div className="col-4">
                          <FormikInput
                            name="Email"
                            label="  Email Id"
                            placeHolder=""
                            type="text"
                          />
                        </div>
                      </div>
                      {/* <div className="row mt-10">
                        <div className="col-3"></div>
                        <div className="col-4">
                          <FormikInput
                            name="contactNumber"
                            label="   Contact Number"
                            type="number"
                            placeHolder="Contact Number "
                          />
                        </div>
                      </div> */}
                      <div className="col-10   mt-10  mb-10 ">
                        {/* <div className="col-3"></div> */}

                        <div className=" d-flex justify-content-center  gap-5">
                          <button
                            type="button"
                            className="btn btn-secondary "
                            onClick={() => naviagate("/tenant/suppliers")}
                          >
                            Cancel
                          </button>

                          <button type="submit" className="btn btn-primary ">
                            Invite
                          </button>
                          <button
                            type="button"
                            className="btn btn-success "
                            onClick={() =>
                              naviagate("/tenant/suppliers/add-supplier")
                            }
                          >
                            Additional Fields
                          </button>
                        </div>
                      </div>
                    </Form>
                  </div>
                </div>
              )}
            </Formik>
          </div>
        </div>
      )}
    </KTCard>
  );
}
