import { KTCard } from "@/_metronic/helpers";
import { PageTitle } from "@/_metronic/layout/core";
import { useCallback, useMemo, useState } from "react";
import {
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { Model, Serializer } from "survey-core";
import { Survey } from "survey-react-ui";
import { Loader as Treeloader } from "@/app/components/Loader";
import {
  useAutoFillAssessment,
  useGetAssessmentFormById,
  useGetAssignAssessmentById,
  useGetSupplierAttemptedAssessment,
  usePUTtSupplierAsseStatus,
  usePostAttemptAssessment,
  useUpdateAttemptAssessment,
} from "../../../modules/Assessments-Management/assessments-api/api";
import toast from "react-hot-toast";
import { Loader } from "../../../modules/environment/loader";
import { FormattedMessage, useIntl } from "react-intl";

import "survey-core/defaultV2.min.css";
import { useAuth } from "@/app/modules/auth";
import { Button, Modal, OverlayTrigger, Tooltip } from "react-bootstrap";
import { FaTimeline } from "react-icons/fa6";
import { useExportReport } from "../../reports/api/boldReportApi";
import { downloadFile } from "@/app/modules/apps/suppliers/utils";
import deflogo from "/ai agent2.png";
import {
  useCreateMetric,
  useUpdateMetricResponse,
} from "../../kpi-metrics/apis/api";
import {
  mapKpiIdToElementNames,
  mapPayloadForSaveMetricsCreation,
} from "@/app/modules/Assessments-Management/assessments-api";
// Register 'score' as a custom property (do this once, outside useMemo)
Serializer.addProperty("question", {
  name: "score",
  type: "number",
  default: 0,
});
Serializer.addProperty("question", {
  name: "tags",
  type: "multiplevalues",
  choices: ["Critical", "Optional", "Reference", "Example"],
  category: "general",
  default: [],
  visibleIndex: 4,
  isArray: true,
});
export const AttemptAssessments = ({
  isEditMode,
}: {
  isEditMode?: boolean;
}) => {
  const { id, place } = useParams();
  const intl = useIntl();
  const [searchParams] = useSearchParams();
  const { state } = useLocation();
  const [isShowSave, setShowSave] = useState(true);
  const [formData, setFormData] = useState({});
  const [loader, setLoader] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const { currentUser, setIsloader } = useAuth();
  const [autoFillres, setAutoFillRes] = useState(null);
  const navigate = useNavigate();
  const { data: modelData, isLoading, isError } = useGetAssessmentFormById(id);
  const { mutateAsync: attemptAssessmentFormUpdate } =
    useUpdateAttemptAssessment();
  const { mutateAsync: attemptPostAssessmentForm } = usePostAttemptAssessment();
  const { mutateAsync: updateStatusOfAssessment } = usePUTtSupplierAsseStatus();
  const { mutateAsync: autoFillAns } = useAutoFillAssessment();
  const { mutateAsync: updateMetrics } = useUpdateMetricResponse();
  const { mutateAsync: createMetric } = useCreateMetric();

  const { data: assignById } = useGetAssignAssessmentById(
    state && (state as any)?.item?.assmnt_subtnt_id,
    Boolean((state as any)?.item?.assmnt_subtnt_id),
  );
  const { data: answeredAssessment } = useGetSupplierAttemptedAssessment(
    state && (state as any)?.item?.assmnt_subtnt_frm_id,
    Boolean((state as any)?.item?.assmnt_subtnt_frm_id),
  );
  const { mutateAsync: exportReports } = useExportReport();
  console.log("assignById", state, answeredAssessment, modelData);

  const createUpdateMetrics = async (kpis, isUpdate: boolean) => {
    const payload = {
      requestId: "",
      kpis: kpis,
    };
    try {
      if (!isUpdate) {
        const response = await createMetric({
          data: payload,
        });
        return response?.data;
      } else {
      }
    } catch (error: any) {
      toast.error(error.message);
      console.log(error);
      setIsloader(false);
      return null;
    }
  };

  const handleAutoFillAns = async () => {
    try {
      setIsloader(true);
      const payload = JSON.parse(modelData?.data?.formData);
      const ans = await autoFillAns({
        data: payload,
        tenantId: currentUser?.tenantId,
      });
      if (ans) {
        if (Object.keys(ans?.data)?.length === 0) {
          toast.success(
            "The AI agent could not find a relevant answer for your assessment.",
            {
              duration: 5000,
            },
          );
        }
        setAutoFillRes(ans.data);
      }
      console.log("autofilled ans", ans.data);
    } catch (error) {
      console.log(error);
      toast.error(intl.formatMessage({ id: "Something went wrong" }));
    } finally {
      setIsloader(false);
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setShowSave(true);
    if (place === "request") {
      navigate("/my-request/list");
    } else {
      navigate(
        `/my-assessment/attempt-assessment/${id}?userType=${(state as any)?.activeTab}&status=${searchParams.get("status")}`,
        {
          state: state,
        },
      );
    }
  };

  const onYes = async () => {
    const values = surveyModel?.data;
    const payload = {
      formData: JSON.stringify(values),
      assessmentSubtenantId: (state as any)?.item?.assmnt_subtnt_id,
      kpiMap: answeredAssessment?.data?.kpiMap ?? null,
    };
    if (Object.keys(values)?.length === 0) {
      toast.error(
        intl.formatMessage({ id: "Please answer minimum one question" }),
      );

      return;
    }
    let mappedKPI = answeredAssessment
      ? answeredAssessment?.data?.kpiMap
      : undefined;
    if (!Boolean((state as any)?.item?.assmnt_subtnt_frm_id)) {
      const metricsRes = await createUpdateMetrics(
        mapPayloadForSaveMetricsCreation(
          JSON.parse(modelData.data?.formData)?.pages,
          (state as any)?.item?.category,
          currentUser?.tenantId,
        ),
        false,
      );
      if (metricsRes?.data) {
        mappedKPI = JSON.stringify(
          mapKpiIdToElementNames(
            JSON.parse(modelData.data?.formData),
            metricsRes?.data,
          ),
        );
      }
    }
    try {
      setShowModal(false);
      setLoader(true);
      // await updateMetrics({
      //   data: transFormDataForSaveRes(values),
      // });
      if (
        !answeredAssessment?.data &&
        !(state as any)?.item?.assmnt_subtnt_frm_id
      ) {
        await attemptPostAssessmentForm({ ...payload, kpiMap: mappedKPI });
        await updateStatusOfAssessment({
          ...assignById?.data,
          status: "Completed",
          completionDate: new Date(Date.now()).getTime(),
        });
      } else {
        await attemptAssessmentFormUpdate({
          ...payload,
          id: (state as any)?.item?.assmnt_subtnt_frm_id,
        });
        await updateStatusOfAssessment({
          ...assignById?.data,
          status: "Completed",
          completionDate: new Date(Date.now()).getTime(),
        });
      }
      await updateMetrics({
        data: transFormDataForSaveRes(
          Object.keys(values)?.length === 0
            ? JSON.parse(answeredAssessment?.data?.formData)
            : values,
          JSON.parse(mappedKPI),
          modelData.data?.formData,
        ),
      });
      setLoader(false);
      if (place === "request") {
        navigate("/my-request/list");
      } else {
        navigate(
          `/my-assessment?userType=${(state as any)?.activeTab}&status=${searchParams.get("status")}`,
        );
      }

      setShowSave(false);
      toast.success(
        intl.formatMessage({ id: "Assessment completed successfully" }),
      );
    } catch (error: any) {
      console.log(error);
      toast.error(error?.message);
      setLoader(false);
    }
  };

  const onSave = useCallback(
    async (sender: Model, options: any) => {
      const values = sender.data;
      if (!values) {
        return;
      }
      setShowModal(true);
      setShowSave(false);
      return;
    },
    [isEditMode, assignById, state, answeredAssessment],
  );
  // const surveyModell = useMemo(() => {
  //   console.log(assignById?.data, "assignById?.data?.status");
  //   if (!modelData) {
  //     return null;
  //   }
  //   let metaData = modelData?.data?.formData;
  //   const model = new Model(metaData);
  //   model.onComplete.add(onSave);
  //   if (isEditMode) {
  //     model.data = {};
  //   }

  //   if (state && answeredAssessment) {
  //     const data = answeredAssessment.data.formData;
  //     model.data = JSON.parse(data);
  //   }
  //   return model;
  // }, [isEditMode, modelData, state, answeredAssessment, onSave]);

  const surveyModel = useMemo(() => {
    //added
    console.log(assignById?.data, "assignById?.data?.status");
    if (!modelData) return null;

    const metaData = modelData.data?.formData;
    const model = new Model(metaData);
    model.onComplete.add(onSave);
    // Customize rendering to show score
    model.onAfterRenderQuestion.add((sender, options) => {
      const surveyQuestion = options.question;
      const score = surveyQuestion.score; // Custom property: score
      const tags = surveyQuestion.tags; // Custom property: tags (array of strings)
      const titleElement = options.htmlElement.querySelector(
        ".sd-question__title",
      );

      if (titleElement) {
        // Append score next to the title
        if (score) {
          const scoreElement = document.createElement("span");
          scoreElement.style.marginLeft = "10px";
          scoreElement.style.color = "gray";
          scoreElement.innerHTML = `(Weightage: ${score})`;
          titleElement.appendChild(scoreElement);
        }

        // Append tags below the question title (within titleElement)
        if (tags && Array.isArray(tags) && tags.length > 0) {
          const tagsElement = document.createElement("div");
          tagsElement.style.marginTop = "5px";
          tagsElement.style.color = "gray";
          tagsElement.style.fontSize = "12px";
          tagsElement.style.paddingTop = "3px";
          tagsElement.innerHTML = `Tags: ${tags.join(", ")}`;
          titleElement.appendChild(tagsElement); // Add to titleElement, not options.htmlElement
        }
      }
    });
    // Set data only if in edit mode
    if (isEditMode) {
      model.data = {};
    }

    // Load answered data if available
    if (answeredAssessment) {
      model.data = JSON.parse(answeredAssessment.data.formData);
    }
    if (autoFillres) {
      model.data = autoFillres;
    }
    // Add the condition here to set mode based on status
    if (assignById?.data?.status === "17005") {
      model.mode = "display"; // Disable edit if status is approved
    } else if (
      assignById?.data?.status === "17006" ||
      assignById?.data?.status === "17001" ||
      assignById?.data?.status === "17002" ||
      assignById?.data?.status === "17003"
    ) {
      console.log("edit");
      model.mode = "edit"; // Enable edit if status is not approved
    }
    return model;
  }, [
    isEditMode,
    modelData,
    answeredAssessment,
    onSave,
    assignById,
    autoFillres,
  ]);
  function transFormDataForSaveRes(formData, mappedKPI, questionData) {
    console.log(formData, mappedKPI, "Input Data");

    let totalScore = 0; // Initialize total score

    // Extract elements (questions) from the questionData JSON
    const questions =
      JSON.parse(questionData)?.pages?.flatMap((page) => page.elements) || [];

    const data = Object.keys(formData).map((el) => {
      // Find the matching question by 'name' in questionData
      const matchedQuestion = questions.find((q) => q.name === el);

      // Extract the score (default to 0 if not found)
      const score = matchedQuestion ? matchedQuestion.score || 0 : 0;

      // Accumulate total score
      totalScore += +score;

      return {
        response: formData[el],
        kpiId: mappedKPI[el],
      };
    });

    const saveRespayload = {
      tenantId: currentUser?.tenantId,
      year: 2025,
      data: data,
      totalEsgScore: totalScore, // Return total score
    };

    console.log(saveRespayload, "Save Response Payload");
    return saveRespayload;
  }

  //Partial submission of assessments
  const HandleSave = async () => {
    if (
      (Object.keys(formData)?.length === 0 && !answeredAssessment) ||
      (answeredAssessment &&
        Object.keys(answeredAssessment?.data?.formData)?.length === 0)
    ) {
      toast.error(
        intl.formatMessage({ id: "Please answer minimum one question" }),
      );
      return;
    }
    const payload = {
      formData: JSON.stringify(formData),
      assessmentSubtenantId: (state as any)?.item?.assmnt_subtnt_id,
      kpiMap: answeredAssessment?.data?.kpiMap ?? null,
    };
    if (
      Object.keys(formData)?.length === 0 &&
      answeredAssessment?.data?.formData
    ) {
      payload.formData = answeredAssessment?.data?.formData;
    }
    let mappedKPI = answeredAssessment
      ? answeredAssessment?.data?.kpiMap
      : undefined;
    try {
      setLoader(true);
      if (!Boolean((state as any)?.item?.assmnt_subtnt_frm_id)) {
        const metricsRes = await createUpdateMetrics(
          mapPayloadForSaveMetricsCreation(
            JSON.parse(modelData.data?.formData)?.pages,
            (state as any)?.item?.category,
            currentUser?.tenantId,
          ),
          false,
        );
        if (metricsRes?.data) {
          mappedKPI = JSON.stringify(
            mapKpiIdToElementNames(
              JSON.parse(modelData.data?.formData),
              metricsRes?.data,
            ),
          );
        }
      }
      console.log(
        "mappedKPI",
        mappedKPI,
        Object.keys(formData)?.length === 0
          ? JSON.parse(answeredAssessment?.data?.formData)
          : formData,
        JSON.parse(mappedKPI),
      );

      if (
        !answeredAssessment?.data &&
        !(state as any)?.item?.assmnt_subtnt_frm_id
      ) {
        await attemptPostAssessmentForm({ ...payload, kpiMap: mappedKPI });

        await updateStatusOfAssessment({
          ...assignById?.data,
          status: "In Progress",
        });
      } else {
        await attemptAssessmentFormUpdate({
          ...payload,
          id: (state as any)?.item?.assmnt_subtnt_frm_id,
        });
        await updateStatusOfAssessment({
          ...assignById?.data,
          status: "In Progress",
        });
      }
      await updateMetrics({
        data: transFormDataForSaveRes(
          Object.keys(formData)?.length === 0
            ? JSON.parse(answeredAssessment?.data?.formData)
            : formData,
          JSON.parse(mappedKPI),
          modelData.data?.formData,
        ),
      });
      toast.success(
        intl.formatMessage({ id: "Assessment saved successfully" }),
      );
      setLoader(false);
      if (place === "request") {
        navigate("/my-request/list");
      } else {
        navigate(
          `/my-assessment?userType=${(state as any)?.activeTab}&status=${searchParams.get("status")}`,
        );
      }
    } catch (error: any) {
      toast.error(error?.message);
      setLoader(false);
    }
  };
  const handleQuestionChange = async (survey, options) => {
    setFormData(survey.data);
  };

  if (
    currentUser?.userType === "Customer" &&
    ((state as any)?.item?.category === "Pledge" ||
      (state as any)?.item?.category === "Timeline" ||
      (state as any)?.item?.category === "Questionnaire")
  ) {
  } else if (
    (currentUser?.userType === "Customer" &&
      (state as any)?.activeTab === "Customer") ||
    assignById?.data?.status === "17003" ||
    assignById?.data?.status === "17005" ||
    assignById?.data?.status === "17006"
  ) {
    if (!surveyModel) {
      return;
    }
    surveyModel.mode = "display";
  }

  //report export
  async function exportCallApi() {
    let row: ReportData = {
      CanClone: false,
      CanCopy: false,
      CanCreateItem: false,
      CanDelete: false,
      CanDownload: false,
      CanMove: false,
      CanOpen: false,
      CanRead: false,
      CanSchedule: false,
      CanWrite: false,
      CategoryId: "",
      CategoryName: "",
      CreatedByDisplayName: "",
      CreatedById: 0,
      CreatedDate: "",
      Description: "",
      Id: "",
      ItemCreatedDate: "",
      ItemModifiedDate: "",
      ItemType: 0,
      ModifiedByFullName: "",
      ModifiedById: 0,
      ModifiedDate: "",
      Name: "",
      ReportId: "",
      Tags: [],
    };
    // if (boldReportList) {
    //   const rowdata = boldReportList.filter(
    //     (Row: ReportData) => Row.Name === "KPI Report Using DataBase"
    //   );
    //   console.log(rowdata, "sdsd");
    //   if (rowdata?.length === 0) {
    //     toast.error("Sorry currently we dont have your report.");
    //     return;
    //   }
    //   row = rowdata[0];
    // }

    setIsloader(true);
    const payload = {
      // ReportId: "ae62aedf-4756-40c4-9f18-034abdf298d6",
      ServerPath: `Sample Reports/TWE Metrics Report v2.0`,
      ExportType: "Pdf",
      FilterParameters: `{'tenantId':['${currentUser?.tenantId}']}`,
    };
    try {
      const resp = await exportReports(payload);
      if (resp?.data) {
        downloadFile(resp?.data?.FileContent, "Gen AI Reports", `.Pdf`);
      }
      setIsloader(false);
      toast.success(
        `${row.Name} ${intl.formatMessage({ id: "Reports Downloaded successfully" })}`,
      );
      console.log(row.Id);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      setIsloader(false);
      toast.error(
        intl.formatMessage({ id: "Something went wrong: " }) + error.message,
      );
    }
  }
  console.log(searchParams.get("status"));
  return (
    <>
      <div className="d-flex">
        <div>
          <PageTitle
            breadcrumbs={[
              {
                title:
                  place === "request"
                    ? "Back"
                    : intl.formatMessage({ id: "My Assessment" }),
                path:
                  place === "request"
                    ? "/my-request/autofill-status"
                    : `/my-assessment?userType=${(state as any)?.activeTab}&status=${searchParams?.get("status")}`,
                isActive: false,
                isSeparator: false,
              },
              // { title: "", path: "", isActive: false, isSeparator: true },
            ]}
            leftComponent={
              <OverlayTrigger
                placement="top"
                overlay={
                  <Tooltip id="tooltip-bottom">Auto-fill assessments</Tooltip>
                }
              >
                <div
                  className="text-truncate mx-1 py-1"
                  style={{ cursor: "pointer" }}
                  onClick={handleAutoFillAns}
                >
                  <img src={deflogo} alt="" height={30} />
                </div>
              </OverlayTrigger>
            }
          >
            {place === "request" ? "Auto Filled Assessments" : "Assessment"}
          </PageTitle>
          {place === "request" && (
            <div>
              <button
                onClick={exportCallApi}
                className="btn btn-sm btn-success"
              >
                Gen AI Report
              </button>
            </div>
          )}
        </div>
      </div>
      <KTCard className="py-4 min-h-500px">
        <div className="position-relative">
          {isLoading && <Loader />}
          {loader && <Treeloader />}
          {isError && (
            <p className="text-center">
              {" "}
              <FormattedMessage id="Error in loading the data" />
            </p>
          )}
          {!isLoading && !isError && !surveyModel && (
            <p className="text-center">
              {" "}
              <FormattedMessage id="No Data available" />
            </p>
          )}

          {!isLoading && !isError && !loader && surveyModel && (
            <Survey model={surveyModel} onValueChanged={handleQuestionChange} />
          )}
          {isShowSave &&
            !loader &&
            (currentUser?.userType === "Supplier" ||
              (currentUser?.userType === "Customer" &&
                ((state as any)?.item?.category === "Pledge" ||
                  (state as any)?.item?.category === "Timeline" ||
                  (state as any)?.item?.category === "Questionnaire")) ||
              (state as any)?.activeTab === "Supplier") &&
            assignById?.data?.status !== "17003" &&
            assignById?.data?.status !== "17005" &&
            assignById?.data?.status !== "17006" && (
              <button
                className="btn btn-warning position-absolute p-4"
                style={{
                  bottom: "1%",
                  right: "16%",
                  width: "11%",
                }}
                onClick={HandleSave}
              >
                Save
              </button>
            )}
        </div>
      </KTCard>
      <Modal show={showModal} onHide={handleCloseModal}>
        <Modal.Header closeButton className=" py-2">
          <Modal.Title>Submission confirmation</Modal.Title>
        </Modal.Header>
        <Modal.Body className="py-2">
          <div>
            <p>Are you sure you want to submit the Assessment? </p>
            <p>
              <strong>
                {" "}
                Note that you will not be able to change the responses once you
                click on "Yes" button.
              </strong>{" "}
            </p>
            <p>Click on "No" button to cancel the submission.</p>
          </div>
        </Modal.Body>
        <Modal.Footer className="py-2">
          <Button
            variant="secondary"
            onClick={handleCloseModal}
            className="py-2"
          >
            {/* <FormattedMessage id="CLOSE" /> */}
            No
          </Button>
          <Button onClick={onYes} variant="primary" className="py-2">
            {/* <FormattedMessage id="DELETE" /> */}
            Yes
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};
