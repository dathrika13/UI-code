import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Form,
  Button,
  FormLabel,
  OverlayTrigger,
  Tooltip,
} from "react-bootstrap";
import { Formik, Form as FormikForm } from "formik";
import { FormikInput } from "../../components";
import { Editor } from "./Editor";
import { FormikSelect } from "../../components/FormikSelect";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  getNotificationsExport,
  useCreateNotificationTemplate,
  useImportNotificationTemplate,
  useUpdateNotificationTemplate,
} from "./api";
import toast from "react-hot-toast";
import { useLocation, useNavigate } from "react-router-dom";
import Fileupload from "./FilesUpload/Fileupload";
import z, { array } from "zod";
import { AxiosError } from "axios";
import { FormattedMessage, useIntl } from "react-intl";
import { useGetNotificationTypes } from "@/app/api/lookup/api";
import { PageTitle } from "@/_metronic/layout/core";
import { current } from "immer";
import { useAuth } from "@/app/modules/auth";
import { color } from "@amcharts/amcharts5";
import { KTCard } from "@/_metronic/helpers";
import { Response } from "../../../_metronic/helpers/crud-helper/models";
import set from "lodash.set";
import { FaTimeline } from "react-icons/fa6";

const EmailCompose: React.FC = () => {
  const { currentUser } = useAuth();
  const intl = useIntl();
  const navigate = useNavigate();
  const location = useLocation();
  const validationSchema = z.object({
    recipients: z
      .string({
        required_error: intl.formatMessage({ id: "RECIPIENTS" }),
      })
      .min(1, intl.formatMessage({ id: "RECIPIENTS" })),
    subject: z
      .string({
        required_error: intl.formatMessage({ id: "SUBJECT" }),
      })
      .min(1, intl.formatMessage({ id: "SUBJECT" })),
    notificationType: z
      .string({
        required_error: intl.formatMessage({
          id: "NOTIFICATION TYPE",
        }),
      })
      .min(1, intl.formatMessage({ id: "NOTIFICATION TYPE" })),
    notificationName: z
      .string({
        required_error: intl.formatMessage({
          id: "NOTIFICATION NAME",
        }),
      })
      .min(1, intl.formatMessage({ id: "NOTIFICATION NAME" })),
  });
  const {
    updatedRowData: updatedRowDataOld,
    isEditMode,
    oneState,
  } = (location?.state ?? {
    updatedRowData: {},
  }) as {
    updatedRowData: Record<string, unknown>;
    isEditMode: boolean;
    oneState: boolean;
  };

  const { mutateAsync } = useCreateNotificationTemplate();
  const { mutateAsync: updateRowdata } = useUpdateNotificationTemplate(
    currentUser?.tenantId,
  );

  const { data: NotificationsDataTypes } = useGetNotificationTypes(
    currentUser?.tenantId,
  );
  const importRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>();
  const [fileButtonClicked, setFileButtonClicked] = useState(false);
  const [state, setState] = useState<string[]>([]);

  const notificationTypesOptions = useMemo(() => {
    if (!NotificationsDataTypes) {
      return;
    }
    return NotificationsDataTypes.map((item) => ({
      ...item,
      label: item.categoryValue,
      value: item.categoryValue,
    }));
  }, [NotificationsDataTypes]);

  const onImport = useCallback(() => {
    importRef.current?.click();
  }, []);

  useEffect(() => {
    return () => {
      window.history.replaceState(null, "");
    };
  }, []);

  const backTolist = () => {
    navigate("/setup/notifications/list");
  };

  const getKeyNames = useCallback((category) => {
    switch (category) {
      case "Supplier Onboarding":
        return [
          "first_name",
          "last_name",
          "display_name",
          "user_name",
          "password",
        ];
      case "Customer Onboarding":
        return [
          "first_name",
          "last_name",
          "display_name",
          "user_name",
          "password",
        ];
      case "User Onboarding":
        return ["first_name", "last_name", "user_name", "password"];
      case "Supplier Invitation":
        return [
          "first_name",
          "last_name",
          "display_name",
          "user_name",
          "password",
        ];
      case "Password Change":
        return ["password"];
      case "Assign Assessment":
        return [
          "supplier_first_name",
          "supplier_last_name",
          "supplier_display_name",
          "customer_display_name",
        ];
      case "Credentials":
        return ["first_name", "last_name", "user_name", "password"];
      case "Assessment Complete":
        return ["first_name", "last_name", "user_name", "password"];
      case "Assessment Close":
        return [
          "supplier_first_name",
          "supplier_last_name",
          "assessment_name",
          "supplier_display_name",
          "customer_display_name",
        ];
      default:
        return [""];
    }
  }, []);

  useEffect(() => {
    const keyNames = getKeyNames("Supplier Onboarding");
    setState(keyNames);
    console.log(keyNames, "keyNames");
  }, ["Supplier Onboarding"]);

  console.log(state, "state");

  return (
    <KTCard>
      <Formik
        initialValues={{
          recipients: (updatedRowDataOld?.recipients as string) || "",
          subject: (updatedRowDataOld?.subject as string) || "",
          cc: (updatedRowDataOld?.cc as string) || "",
          bcc: (updatedRowDataOld?.bcc as string) || "",
          content: (updatedRowDataOld?.content as string) || "",
          notificationType:
            (updatedRowDataOld?.notificationType as string) || "",
          notificationName:
            (updatedRowDataOld?.notificationName as string) || "",
          tenantId: (updatedRowDataOld?.tenantId as string) || "",
        }}
        validate={(values: Record<string, any>) => {
          try {
            validationSchema.parse({
              ...values,
            });
          } catch (e) {
            if (e instanceof z.ZodError) {
              return e.formErrors.fieldErrors;
            }
          }
        }}
        onSubmit={async (values, helper) => {
          type Payload = typeof values;
          try {
            if (
              values?.recipients !== "" &&
              values.notificationName !== "" &&
              values.subject !== "" &&
              values.notificationType !== ""
            ) {
              if (location?.state === null) {
                try {
                  await mutateAsync({
                    ...values,
                    tenantId: currentUser?.tenantId,
                  });
                  helper.resetForm();
                  navigate("/setup/notifications/list");
                  toast.success(
                    intl.formatMessage({ id: "Notification Created" }),
                  );
                } catch (error) {
                  if (error instanceof AxiosError) {
                    toast.error(
                      intl.formatMessage({ id: "Something went wrong" }),
                    );
                  }
                  navigate("/setup/notifications/list");
                }
              } else {
                try {
                  const updateId = updatedRowDataOld?.id;
                  const data = await updateRowdata({
                    ...values,
                    id: updateId as number,
                    tenantId: currentUser?.tenantId,
                  });
                  helper.resetForm();
                  navigate("/setup/notifications/list");
                  toast.success(
                    intl.formatMessage({ id: "Notification Updated" }),
                  );
                } catch (error) {
                  if (error instanceof AxiosError) {
                    toast.error(
                      intl.formatMessage({ id: "Something went wrong" }),
                    );
                  }
                  navigate("/setup/notifications/list");
                }
              }
            } else {
              toast.error(
                intl.formatMessage({
                  id: "To and Notification Name,Notification Type and Subject Fileds are Required",
                }),
              );
            }
          } catch {
            toast.error(intl.formatMessage({ id: "Check the data" }));
          }
        }}
      >
        {({ setFieldValue, values }) => {
          return (
            <>
              {/* <div className=" position-relative">
                <div
                  className="position-absolute text-end "
                  style={{ marginTop: "-65px", right: "0px" }}
                >
                  <OverlayTrigger
                    placement="left"
                    overlay={<Tooltip id="">Time Line</Tooltip>}
                  >
                    <div
                      className="form-label  text-decoration-none  text-center  btn px-1 "
                      style={{ padding: "0px" }}
                      onClick={() =>
                        navigate(`/history?id=${state}&name=${"Emails"}`)
                      }
                    >
                      <FaTimeline
                        size={32}
                        className=" rounded-circle mx-5 text-center mt-3 p-2"
                        style={{
                          color: "rgb(89, 99, 110)",
                          background: "rgb(235, 235, 235)",
                        }}
                      />
                    </div>
                  </OverlayTrigger>
                </div>
              </div> */}
              <div className="col-12 mt-10">
                <PageTitle
                  breadcrumbs={[
                    {
                      title: intl.formatMessage({ id: "Notification List" }),
                      path: "/setup/notifications/list",
                      isActive: false,
                    },
                    { title: "", path: "", isActive: false, isSeparator: true },
                  ]}
                >
                  {isEditMode
                    ? intl.formatMessage({ id: "View Notification" })
                    : oneState
                      ? intl.formatMessage({ id: "Edit Notification" })
                      : intl.formatMessage({ id: "Create Notification" })}
                </PageTitle>
              </div>
              <div className="row col-12">
                <FormikForm autoComplete="off">
                  {oneState ? (
                    <div className="row col-13 d-flex justify-content-center gap-8">
                      <div className="col-sm-12 col-lg-5 ">
                        <FormikInput
                          label={intl.formatMessage({
                            id: "Notification Name",
                          })}
                          name="notificationName"
                          placeHolder={intl.formatMessage({
                            id: "Notification Name",
                          })}
                          type="text"
                          required
                          disabled={oneState && !isEditMode}
                        />
                      </div>
                      <div className="col-sm-12 col-lg-5">
                        <FormikSelect
                          name="notificationType"
                          label={intl.formatMessage({
                            id: "Notification Type",
                          })}
                          disabled={oneState && !isEditMode}
                          required
                          options={notificationTypesOptions ?? []}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="row d-flex justify-content-center gap-10 ">
                      <div className="col-sm-12 col-lg-5">
                        <FormikInput
                          label={intl.formatMessage({
                            id: "NOTIFICATION NAME",
                          })}
                          name="notificationName"
                          placeHolder={intl.formatMessage({
                            id: "NOTIFICATION NAME",
                          })}
                          type="text"
                          required
                          disabled={isEditMode}
                        />
                      </div>
                      <div className="col-sm-12 col-lg-5 ">
                        <FormikSelect
                          name="notificationType"
                          label={intl.formatMessage({
                            id: "NOTIFICATION TYPE",
                          })}
                          disabled={isEditMode}
                          required
                          options={notificationTypesOptions ?? []}
                        />
                      </div>
                    </div>
                  )}
                  <div className="row d-flex justify-content-center gap-10 ">
                    <div className="col-sm-12 col-lg-5 mt-5">
                      <FormikInput
                        name="recipients"
                        placeHolder={intl.formatMessage({ id: "TO" })}
                        label={intl.formatMessage({ id: "TO" })}
                        type="text"
                        labelClassName="me-2"
                        required
                        disabled={isEditMode}
                      />
                    </div>
                    <div className="col-sm-12 col-lg-5 mt-5">
                      <FormikInput
                        name="cc"
                        placeHolder={intl.formatMessage({ id: "CC" })}
                        label={intl.formatMessage({ id: "CC" })}
                        type="text"
                        labelClassName="me-2"
                        disabled={isEditMode}
                      />
                    </div>
                  </div>

                  <div className="row d-flex justify-content-center gap-10 ">
                    <div className="col-sm-12 col-lg-5 mt-5">
                      <FormikInput
                        name="bcc"
                        placeHolder={intl.formatMessage({ id: "BCC" })}
                        label={intl.formatMessage({ id: "BCC" })}
                        type="text"
                        labelClassName="me-2"
                        disabled={isEditMode}
                      />
                    </div>

                    <div className=" col-sm-12 col-lg-5 mt-5">
                      <FormikInput
                        name="subject"
                        placeHolder={intl.formatMessage({ id: "SUBJECT" })}
                        label={intl.formatMessage({ id: "SUBJECT" })}
                        type="text"
                        labelClassName="me-2"
                        required
                        disabled={isEditMode}
                      />
                    </div>
                  </div>
                  <div className="row d-flex justify-content-center mt-5 mb-5">
                    <div className="col-sm-12 col-lg-10 p-0">
                      <div
                        className=" col-sm-12 col-lg-12 mt-10"
                        style={{
                          height: "30rem",
                          backgroundColor: isEditMode ? "lightgrey" : "white",
                        }}
                      >
                        <Editor name="content" isEditMode={isEditMode} />
                      </div>
                    </div>
                  </div>
                  <div className=" row  d-flex  justify-content-between mt-20">
                    <div className="col-10 mt-5"></div>
                    <div className="col-1 mt-5">
                      <Button onClick={backTolist} variant="primary">
                        <FormattedMessage id="Back" />
                      </Button>
                    </div>

                    <div className="col-1 mt-5 mb-6">
                      <Button
                        variant="primary"
                        type="submit"
                        disabled={isEditMode}
                      >
                        <FormattedMessage id="SAVE" />
                      </Button>
                    </div>
                  </div>
                </FormikForm>
              </div>
            </>
          );
        }}
      </Formik>
    </KTCard>
  );
};

export default EmailCompose;
