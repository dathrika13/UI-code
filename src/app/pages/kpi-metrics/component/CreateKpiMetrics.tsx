import { KTCard } from "@/_metronic/helpers";
import { PageTitle } from "@/_metronic/layout/core";
import {
  FormikProvider,
  useFormik,
  Form as FormikForm,
  FormikHelpers,
  ErrorMessage,
  Field,
} from "formik";
import React, { useEffect, useState } from "react";
import * as z from "zod";
import TagsInput from "./TagsInput";
import { useAuth } from "@/app/modules/auth";
import { FormValues, initialValues, kpiSchema } from "./metricSchema";
import toast from "react-hot-toast";
import { useCreateMetric, useUpdateMetric } from "../apis/api";
import {
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import ColorPicker from "./ColorSelector";
import { FaTimeline } from "react-icons/fa6";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import { ImAttachment } from "react-icons/im";
import ReactQuill from "react-quill";
import { Row } from "@tanstack/react-table";
import { useIntl } from "react-intl"; // Add this import

interface PROPS {
  metricsProps?: KpiDetails;
  setEditMetrics?: (
    value: {
      relativeIndex: number | null;
      absoluteIndex: number | null;
    } | null,
  ) => void;
  create?: boolean;
  setCreate?: (value: boolean) => void;
  metricsInfo?: any;
  saveAnswer?: (data: string) => void;
}

const CreateKpiMetrics = ({
  metricsProps,
  setEditMetrics,
  create,
  setCreate,
  metricsInfo,
  saveAnswer,
}: PROPS) => {
  const intl = useIntl(); // Add this hook
  const { id, view } = useParams();
  const navigate = useNavigate();
  const { state: states } = useLocation();
  const { currentUser, setIsloader } = useAuth();
  const { mutateAsync: createMetric } = useCreateMetric();
  const { mutateAsync: updateMetric } = useUpdateMetric();
  const [state, setState] = useState(states);
  const [searchParams, setSearchParams] = useSearchParams();

  console.log(states, state, metricsProps, "states");
  console.log(metricsInfo, "metricsInfo");

  const toolbarOptions = {
    toolbar: [
      [{ font: [] }, { size: [] }], // Font & Size
      ["bold", "italic", "underline", "strike"], // Formatting
      [{ color: [] }, { background: [] }], // Text & Background Color
      [{ script: "sub" }, { script: "super" }], // Subscript & Superscript
      [{ header: 1 }, { header: 2 }, "blockquote", "code-block"], // Headers & Blocks
      [
        { list: "ordered" },
        { list: "bullet" },
        { indent: "-1" },
        { indent: "+1" },
      ], // Lists & Indentation
      [{ align: [] }], // Text Alignment
      ["link", "image", "video"], // Media
      ["clean"], // Clear Formatting
    ],
  };

  useEffect(() => {
    if (metricsProps && !states) {
      setState(metricsProps);
    } else if (!metricsProps && state) {
      setState(states);
    }
  }, [metricsProps, states]);

  console.log(state, "metricsProps");

  const formik = useFormik<FormValues>({
    initialValues: {
      id: metricsProps?.id || (state as any)?.id || null,
      value: metricsProps?.value[2025] || (state as any)?.value[2025] || "",
      tenantId:
        metricsProps?.tenantId ||
        (state as any)?.tenantId ||
        metricsInfo === undefined
          ? currentUser?.tenantId
          : metricsInfo.id,
      kpiId: metricsProps?.kpiId || (state as any)?.kpiId || null,
      kpiName: metricsProps?.kpiName || (state as any)?.kpiName || "",
      kpiIndicator:
        metricsProps?.kpiIndicator || (state as any)?.kpiIndicator || null,
      kpiCategory:
        metricsProps?.kpiCategory ||
        (state as any)?.kpiCategory ||
        "Risk Assessment",
      kpiShortName:
        metricsProps?.kpiShortName || (state as any)?.kpiShortName || "",
      kpiType: metricsProps?.kpiType || (state as any)?.kpiType || "7",
      rwKpiUnits: metricsProps?.rwKpiUnits || (state as any)?.rwKpiUnits || "",
      recommendation:
        metricsProps?.recommendation || (state as any)?.recommendation || null,
      tags:
        metricsProps?.tags?.split(",") ||
        (state as any)?.tags?.split(",") ||
        [],
      color: metricsProps?.color || (state as any)?.color || "#f2df5f",
      isKeyMetric: metricsProps?.isKeyMetric || true,
      rwKpiResponse:
        metricsProps?.value[2025] || (state as any)?.value[2025] || "",
    },
    validate: async (values: Record<string, any>) => {
      try {
        kpiSchema.parse(values);
      } catch (e) {
        if (e instanceof z.ZodError) {
          const fieldErrors: Partial<Record<string, string>> = {};
          e.errors.forEach((error) => {
            fieldErrors[error.path[0]] = error.message;
          });
          return fieldErrors;
        }
      }
    },
    onSubmit: async (values, formikHelpers: FormikHelpers<FormValues>) => {
      try {
        setIsloader(true);
        const payload = {
          ...values,
          value: { "2025": values.value },
          tags: values.tags.join(","),
          rwKpiResponse: values.value,
        };
        console.log(payload);
        let res;
        if ((state && id) || metricsProps) {
          res = await updateMetric(payload);
          toast.success(
            intl.formatMessage({ id: "Metric_Updated_Successfully" }),
          );
          if (saveAnswer) {
            saveAnswer(values.value);
          }
        } else {
          const ID = searchParams.get("request");
          const metricPayload = {
            requestId: ID ?? "",
            kpis: [payload],
          };
          res = await createMetric({ data: metricPayload });
          console.log(res);
          toast.success(
            intl.formatMessage({ id: "Metric_Created_Successfully" }),
          );
        }
        handleCancel();
      } catch (error) {
        console.log(error);
        toast.error(intl.formatMessage({ id: "Something_Went_Wrong" }));
      } finally {
        setIsloader(false);
      }
      console.log("Submitted values:", values);
    },
  });

  const handleCancel = () => {
    if (metricsProps && setEditMetrics) {
      setEditMetrics(null);
    } else if (create && setCreate) {
      setCreate(false);
    } else {
      navigate("/metrics/list");
      formik.resetForm({
        values: { ...initialValues, tenantId: currentUser?.tenantId },
      });
    }
  };

  return (
    <KTCard>
      {metricsProps && (
        <PageTitle
          breadcrumbs={[
            {
              title: intl.formatMessage({ id: "Metric_List" }),
              path: "/metrics/list",
              isActive: false,
              isSeparator: false,
            },
          ]}
        >
          {/* <FormattedMessage id="Update User" /> */}
          {state && view
            ? intl.formatMessage({ id: "View_Metric_Details" })
            : state
              ? intl.formatMessage({ id: "Update_Metric" })
              : intl.formatMessage({ id: "Create_Metric" })}
        </PageTitle>
      )}

      {!metricsProps && !create && (
        <div className=" text-end ">
          <OverlayTrigger
            placement="left"
            overlay={
              <Tooltip id="">{intl.formatMessage({ id: "Time_Line" })}</Tooltip>
            }
          >
            <div
              className="form-label  text-decoration-none  text-center  btn px-1 "
              style={{ padding: "0px" }}
              onClick={() =>
                navigate(
                  `/history?id=${formik.initialValues.id}&name=${"TenantCeibaKpi"}`,
                )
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
      )}

      <FormikProvider value={formik}>
        <FormikForm autoComplete="off" className="mx-7 my-3 ">
          <div className="row g-3 justify-content-center">
            <div className="col-md-10 my-4">
              <div className="d-flex justify-content-between">
                <label htmlFor="kpiName" className="form-label">
                  {intl.formatMessage({ id: "Requirement_Question" })}
                </label>
              </div>
              <Field
                disabled={
                  view === "view" || (state && !(state as any)?.isKeyMetric)
                }
                id="kpiName"
                name="kpiName"
                type="text"
                as="textarea"
                className={`form-control ${
                  formik.errors.kpiName && formik.touched.kpiName
                    ? "is-invalid"
                    : ""
                }`}
                style={{
                  transition: "box-shadow 0.2s, border-color 0.2s",
                }}
                onFocus={(e: React.FocusEvent<HTMLInputElement>) =>
                  e.target.classList.add("shadow", "border-primary")
                }
                onBlur={(e: React.FocusEvent<HTMLInputElement>) => {
                  e.target.classList.remove("shadow", "border-primary");
                  formik.handleBlur(e);
                }}
              />
              <ErrorMessage
                name="kpiName"
                component="div"
                className="invalid-feedback"
              />
            </div>
          </div>
          <div className="row g-3 justify-content-center">
            <div className="col-md-10 my-3 justify-content-center ">
              <label htmlFor="value" className="form-label">
                {intl.formatMessage({ id: "Response_Answer" })}
              </label>

              <ReactQuill
                className={`border rounded w-100 mb-2 ${state === null ? `h-75` : `h-auto`}`}
                value={formik.values.value} // Use Formik's value
                onChange={(content) => {
                  formik.setFieldValue("value", content);
                }}
                onBlur={() => formik.setFieldTouched("value", true)}
                modules={toolbarOptions}
                theme="snow"
                style={{
                  transition: "box-shadow 0.2s, border-color 0.2s ",
                }}
              />

              <ErrorMessage
                name="value"
                component="div"
                className="invalid-feedback"
              />
            </div>
          </div>

          <div
            className={`row g-3 justify-content-center ${state === null ? `mt-10` : `mt-auto`}`}
          >
            <div className="col-md-10 my-3 justify-content-center ">
              <label htmlFor="kpiShortName" className="form-label">
                {intl.formatMessage({ id: "Short_Name" })}
              </label>
              <Field
                id="kpiShortName"
                name="kpiShortName"
                type="text"
                className={`form-control ${
                  formik.errors.kpiShortName && formik.touched.kpiShortName
                    ? "is-invalid"
                    : ""
                }`}
                style={{
                  transition: "box-shadow 0.2s, border-color 0.2s ",
                }}
                onFocus={(e: React.FocusEvent<HTMLInputElement>) =>
                  e.target.classList.add("shadow", "border-primary")
                }
                onBlur={(e: React.FocusEvent<HTMLInputElement>) => {
                  e.target.classList.remove("shadow", "border-primary");
                  formik.handleBlur(e);
                }}
              />
              <ErrorMessage
                name="kpiShortName"
                component="div"
                className="invalid-feedback"
              />
            </div>
          </div>

          <div className="row g-3 mb-4 my-4 justify-content-center">
            <div className="col-md-5">
              <label htmlFor="kpiType" className="form-label">
                {intl.formatMessage({ id: "Type" })}
              </label>
              <Field
                disabled={
                  view === "view" || (state && !(state as any)?.isKeyMetric)
                }
                as="select"
                id="kpiType"
                name="kpiType"
                className={`form-select ${
                  formik.errors.kpiType && formik.touched.kpiType
                    ? "is-invalid"
                    : ""
                }`}
                style={{
                  transition: "box-shadow 0.2s, border-color 0.2s",
                }}
                onFocus={(e: React.FocusEvent<HTMLSelectElement>) =>
                  e.target.classList.add("shadow", "border-primary")
                }
                onBlur={(e: React.FocusEvent<HTMLSelectElement>) => {
                  e.target.classList.remove("shadow", "border-primary");
                  formik.handleBlur(e);
                }}
              >
                <option
                  value=""
                  label={intl.formatMessage({ id: "Select_Metric_Type" })}
                />
                <option
                  value="1"
                  label={intl.formatMessage({ id: "Numerical_MT_CO2e" })}
                />
                <option
                  value="2"
                  label={intl.formatMessage({ id: "Numerical_MWh" })}
                />
                <option
                  value="3"
                  label={intl.formatMessage({ id: "Numerical_m3" })}
                />
                <option
                  value="4"
                  label={intl.formatMessage({ id: "Numerical_MT" })}
                />
                <option
                  value="5"
                  label={intl.formatMessage({ id: "Percentage" })}
                />
                <option value="6" label={intl.formatMessage({ id: "Count" })} />
                <option value="7" label={intl.formatMessage({ id: "Text" })} />
                <option
                  value="8"
                  label={intl.formatMessage({ id: "Boolean" })}
                />
                <option value="99" label={intl.formatMessage({ id: "Misc" })} />
              </Field>
              <ErrorMessage
                name="kpiType"
                component="div"
                className="invalid-feedback"
              />
            </div>

            <div className="col-md-5 justify-content-center">
              <label htmlFor="kpiCategory" className="form-label">
                {intl.formatMessage({ id: "Category" })}
              </label>
              <Field
                disabled={
                  view === "view" || (state && !(state as any)?.isKeyMetric)
                }
                as="select"
                id="kpiCategory"
                name="kpiCategory"
                className={`form-select ${
                  formik.errors.kpiCategory && formik.touched.kpiCategory
                    ? "is-invalid"
                    : ""
                }`}
                style={{
                  transition: "box-shadow 0.2s, border-color 0.2s",
                }}
                onFocus={(e: React.FocusEvent<HTMLSelectElement>) =>
                  e.target.classList.add("shadow", "border-primary")
                }
                onBlur={(e: React.FocusEvent<HTMLSelectElement>) => {
                  e.target.classList.remove("shadow", "border-primary");
                  formik.handleBlur(e);
                }}
              >
                <option
                  value=""
                  label={intl.formatMessage({ id: "Select_Metric_Category" })}
                />
                <option
                  value="E"
                  label={intl.formatMessage({ id: "Environmental" })}
                />
                <option
                  value="S"
                  label={intl.formatMessage({ id: "Social" })}
                />
                <option
                  value="G"
                  label={intl.formatMessage({ id: "Governance" })}
                />
                <option
                  value="Risk Assessment"
                  label={intl.formatMessage({ id: "Risk_Assessment" })}
                />
              </Field>
              <ErrorMessage
                name="kpiCategory"
                component="div"
                className="invalid-feedback"
              />
            </div>
          </div>

          <div className="row g-3 mb-4 my-4 justify-content-center ">
            {/* <div className="d-flex  gap-4">
              <h4>{intl.formatMessage({ id: "Attachments" })}</h4>
              <div>
                <ImAttachment className="fs-1" />
              </div>
            </div> */}

            <div className="col-5">
              <label htmlFor="tags" className="form-label">
                {intl.formatMessage({ id: "Key" })}
              </label>
              <TagsInput
                disabled={view === "view"}
                name="tags"
                value={formik.values.tags}
                onChange={(tags) => formik.setFieldValue("tags", tags)}
                onBlur={() => formik.setFieldTouched("tags", true)}
              />
              <ErrorMessage
                name="tags"
                component="div"
                className="invalid-feedback d-block"
              />
            </div>

            {/* Metric Color */}
            <div className="col-5 end mt-5 ">
              <ColorPicker formik={formik} view={view} />
            </div>
          </div>
          <div className="d-flex justify-content-end">
            <div>
              <button
                type="button"
                className="btn btn-secondary mx-3"
                onClick={handleCancel}
              >
                {intl.formatMessage({ id: "Cancel" })}
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={view === "view"}
              >
                {intl.formatMessage({ id: "Save" })}
              </button>
            </div>
          </div>
        </FormikForm>
      </FormikProvider>
    </KTCard>
  );
};

export default CreateKpiMetrics;
