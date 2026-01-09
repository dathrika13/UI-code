import { useCallback, useRef, useState } from "react";
import { FormattedMessage, useIntl } from "react-intl";
import {
  Button,
  ButtonGroup,
  Dropdown,
  Modal,
  OverlayTrigger,
  Tooltip,
} from "react-bootstrap";
import importFile from "/importFile.svg";
import {
  Filetype,
  FormatQuestionForServeyJs,
  matchKpiWithQuestions,
} from "@/app/pages/my-request/helper";
import toast from "react-hot-toast";
import {
  postRequest,
  uploadAttachment,
  uploadRequestDocumentsList,
  useAiReadDocument,
} from "@/app/pages/my-request/api";
import { useAuth } from "../../auth";
import {
  useCreateMetric,
  useUpdateMetricResponse,
} from "@/app/pages/kpi-metrics/apis/api";
import { useNavigate } from "react-router-dom";
import axios, { AxiosProgressEvent } from "axios";
import AnswerLoader from "@/app/pages/my-request/AnswerLoader";
import loaderIcon from "/loader.gif";
import { motion } from "framer-motion";

export function AttachDacument({
  refetchKpisData,
  showModal,
  setShowModal,
  addAttachment,
  AttachItem,
  // requestId,
}: {
  showModal: boolean;
  setShowModal: any;
  refetchKpisData: any;
  addAttachment?: boolean;
  AttachItem?: any;
  // requestId?: number|undefined;
}) {
  const [selectedFile, setSelectedFile] = useState<File | null>();
  const [steps, setSteps] = useState("1");
  const importRef = useRef<HTMLInputElement | null>(null);
  const intl = useIntl();
  const navigate = useNavigate();

  const { currentUser, setIsloader } = useAuth();
  const [loader, setLoader] = useState(false);
  const { mutateAsync: readDocumnetByAi } = useAiReadDocument();
  const { mutateAsync: updateMetrics } = useUpdateMetricResponse();

  const { mutateAsync: createMetric } = useCreateMetric();
  const [isShowAutoFilled, setIsShowAutoFilled] = useState<any>(false);

  const [progress, setProgress] = useState({
    creatingTenant: 0,
    Creatingrequest: 0,
    uploadingFile: 0,
    readingFile: 0,
    savingMetrics: 0,
    gettingAiAnswer: 0,
    autoFillingAnswer: 0,
  });
  const [progressBar, setProgressBar] = useState<number>(0);

  const handleCloseModal = () => {
    // setNewFolderModel(false);
    setShowModal(false);
    // setSelectedFile(null);
    // setTextAreaState("");
    // setShowRedirectPrompt(false);

    // if (location.search === "?page=attach-document") {
    //   //  navigate(-1);
    // }
  };
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    setSelectedFile(droppedFile);
  };

  const onImport = useCallback(() => {
    importRef.current?.click();
  }, []);

  const handleInputChange = (e: any) => {
    const selectedFile = e.target.files[0];
    if (selectedFile.length === 0) {
      toast.error(intl.formatMessage({ id: "Please select any file." }));

      return;
    } else if (
      Filetype(selectedFile) !== "docx" &&
      Filetype(selectedFile) !== "xlsx" &&
      Filetype(selectedFile) !== "pdf" &&
      Filetype(selectedFile) !== "csv"
    ) {
      toast.error(
        intl.formatMessage({
          id: "Only docs, excel, csv & pdf files are allowed",
        }),
      );
      return;
    } else {
      setSelectedFile(selectedFile);
      //   setShowRedirectPrompt(true);
    }
  };

  const addQuestion = async () => {
    console.log(addAttachment);
    if (addAttachment) {
      console.log(AttachItem);
      if (selectedFile) {
        // CODE TO ATTACHE A DOCUMENT AT QUESTION LEVEL
        let tid = currentUser?.tenantId.toString()
          ? currentUser?.tenantId.toString()
          : new Blob();
        console.log(selectedFile);
        const newdata = new FormData();
        // newdata.append("keyword", "Q");
        newdata.append("responseId", AttachItem?.responseId);
        newdata.append("file", selectedFile);
        newdata.append("tenantId", tid);
        await uploadAttachment(newdata, "Questionnaire");
        setShowModal(false);
        toast.success(intl.formatMessage({ id: "UPDATED_SUCCESSFULLY" }));
        // write here attachment api ---
      } else {
        toast.error(intl.formatMessage({ id: "Please Upload Document" }));
      }
    } else {
      if (selectedFile) {
        console.log(selectedFile);
        setSteps("2");

        addRequest();
      } else {
        toast.error(intl.formatMessage({ id: "Please Upload Document" }));
      }
    }
  };

  const addRequest = async () => {
    // {
    //     "tenantId": 185,
    //     "sourceTenant": 6327,
    //     "emailId": "ravi.redwoods131@gmails.com",
    //     "contactInfo": "info@redwoodslife.ai",
    //     "dueDate": 1745971200000,
    //     "assignTo": "Demo.Customer",
    //     "priority": "Medium",
    //     "status": "60",
    //     "url": "",
    //     "notes": "",
    //     "category": "Risk Assessment"
    // }
    console.log(currentUser);
    const payload = {
      tenantId: currentUser?.tenantId,
      sourceTenant: currentUser?.tenantId,
      emailId: currentUser?.email,
      contactInfo: currentUser?.email,
      dueDate: new Date().getTime(),
      assignTo: currentUser?.userName,
      priority: "Medium",
      status: "0",
      url: "",
      notes: "",
      category: "Risk Assessment",
    };
    setLoader(true);
    const response: any = await postRequest(payload, (progress) =>
      setProgress((prev) => {
        return { ...prev, Creatingrequest: progress };
      }),
    );
    if (response) {
      setProgressBar(10);
      fileSaveingFun(response?.id, payload.category);
      // navigate("/my-request/list");
      setProgress((prev) => {
        return { ...prev, Creatingrequest: 100 };
      });
      // toast.success("Request created successfully!");
    }
  };

  const fileSaveingFun = async (requestId, category) => {
    let folderPath = "Questionnaire";
    let tid = currentUser?.tenantId.toString()
      ? currentUser?.tenantId.toString()
      : new Blob();
    if (selectedFile) {
      try {
        const data = new FormData();
        data.append("keyword", "Q");
        data.append("file", selectedFile);
        data.append("tenantId", tid);
        data.append("requestId", requestId);
        const uploadRes = await uploadRequestDocumentsList(
          data,
          folderPath,
          (progress) =>
            setProgress((prev) => {
              return { ...prev, uploadingFile: progress };
            }),
        );
        if (uploadRes) {
          setProgressBar(25);
          setProgress((prev) => {
            return { ...prev, uploadingFile: 100 };
          });
          const redaDocByAi = {
            type: "loadQuestionnaire",
            year: new Date().getFullYear(),
            company: `${currentUser?.tenantId}/Questionnaire/${requestId}`,
            ragType: 0,
            sourceType: "aws",
            force: true,
            files: [selectedFile.name],
          };
          const question = await readDocumnetByAi({
            data: redaDocByAi,
            onProgress: (progress) =>
              setProgress((prev) => ({ ...prev, readingFile: progress })),
          });
          console.log("file uploaded", question);
          // toast.success("File Uploaded");
          if (question) {
            setProgressBar(40);

            setProgress((prev) => {
              return { ...prev, readingFile: 100 };
            });
            // setQuestionData(question?.questions);
            handleCreateAssessments(category, requestId, question?.questions);
          }
        }
        setSelectedFile(undefined);
      } catch {
        toast.error(
          intl.formatMessage({ id: "Error happend in processing document" }),
        );
        setLoader(false);
        setSteps("1");
        setProgress((prev) => {
          return { ...prev, uploadingFile: 0 };
        });
      }
    }
  };

  const handleCreateAssessments = async (
    category,
    requestId,
    Q: Question[],
  ) => {
    const updatedSurveyQuestions = mapPayloadForSaveMetrics(Q, category);
    console.log(updatedSurveyQuestions, "survey questions");
    if (!updatedSurveyQuestions.Q?.length) return;
    try {
      if (updatedSurveyQuestions?.Q?.length > 0) {
        const metricsPayload = {
          requestId: requestId,
          kpis: updatedSurveyQuestions?.Q,
        };
        const response = await createMetric({
          data: metricsPayload, // Your request data
          onProgress: (progress) =>
            setProgress((prev) => {
              return { ...prev, savingMetrics: progress };
            }), // Track progress
        });
        console.log(response);
        if (!response) throw new Error("Failed to create metrics");
        setProgress((prev) => {
          return { ...prev, savingMetrics: 100 };
        });
        setProgressBar(100);

        if (updatedSurveyQuestions.isAns) {
          const ansArray = matchKpiWithQuestions(response.data?.data, Q);
          const payload = {
            requestId: requestId,
            tenantId: currentUser?.tenantId,
            year: 2025,
            data: ansArray,
          };
          const updateres = await updateMetrics({
            data: payload,
            onProgress: (progress) =>
              setProgress((prev) => ({ ...prev, autoFillingAnswer: progress })),
          });
          console.log(updateres, "updateres");
          if (updateres) {
            setProgressBar(100);
            refetchKpisData();
            setTimeout(() => {
              setShowModal(false);
            }, 10000);

            setProgress((prev) => ({ ...prev, autoFillingAnswer: 100 }));
            // navigate("/search/help?page=request");
          }
        } else {
          const surveyJSFormatQuestion = FormatQuestionForServeyJs(
            response.data?.data,
            selectedFile?.name,
          );
          console.log(surveyJSFormatQuestion, "surveyJSFormatQuestion");
          const aiResponseAUtoFill = await axios.post(
            // `${import.meta.env.REACT_APP_API_URL}/ai/ai-services/copilot_svc`,
            `${import.meta.env.REACT_APP_API_URL}/components/api/tenantCeibaKpi/getAutofilledData?tenantId=${currentUser?.tenantId}`,
            surveyJSFormatQuestion,
            {
              onUploadProgress: (progressEvent: AxiosProgressEvent) => {
                const percent = Math.round(
                  (progressEvent.loaded * 100) / (progressEvent.total ?? 100),
                );
                setProgressBar(80);
                setProgress((prev) => {
                  return { ...prev, gettingAiAnswer: percent };
                });
              },
            },
          );

          console.log("aiResponseAUtoFill", aiResponseAUtoFill);
          const data = Object.keys(aiResponseAUtoFill.data).map((el) => ({
            response: aiResponseAUtoFill?.data[el],
            kpiId: el,
          }));
          const payload = {
            requestId: requestId,
            tenantId: currentUser?.tenantId,
            year: 2025,
            data: data,
          };
          console.log("line 373", payload);
          const updateres = await updateMetrics({
            data: payload,
            onProgress: (progress) =>
              setProgress((prev) => ({ ...prev, autoFillingAnswer: progress })),
          });
          if (updateres) {
            setProgressBar(100);

            setProgress((prev) => ({ ...prev, autoFillingAnswer: 100 }));
            setIsShowAutoFilled({
              requestId: requestId,
              totalQ: response.data?.data?.length,
              answeredQ: data.length,
            });
          }
        }
        // toast.success("Request created successfully");
        refetchKpisData();
        setTimeout(() => {
          setShowModal(false);
        }, 10000);
      }
    } catch (error) {
      setSteps("1");
      setLoader(false);
      setProgress((prev) => {
        return { ...prev, savingMetrics: 0 };
      });
      toast.error((error as any)?.message);
    } finally {
      // setSteps("1");

      // setLoader(false);
      refetchKpisData();
    }
  };

  const mapPayloadForSaveMetrics = (
    questionData: Question[],
    category: string,
  ) => {
    let isAns = false;
    if (!questionData) {
      return { Q: [], isAns: isAns };
    }

    const updatedQuestion = questionData.map((q: Question) => {
      if (!isAns && q.Answer) {
        isAns = true;
      }
      return {
        kpiName: q.Question,
        rwKpiUnits: "text",
        kpiType:
          q.Question_type.toLowerCase() === "text"
            ? "7"
            : q.Question_type.toLowerCase() === "boolean"
              ? "8"
              : "99",
        kpiCategory: category,
        id: null,
        tenantId: currentUser?.tenantId,
        kpiId: null,
        kpiIndicator: null,
        kpiShortName: "",
        tags: "",
        color: "",
        isKeyMetric: true,
        recommendation: "",
        rwKpiResponse: q.Answer ?? "",
      };
    });
    return { Q: updatedQuestion, isAns: isAns };
  };

  return (
    <div>
      <Modal
        size="lg"
        aria-labelledby="contained-modal-title-vcenter"
        centered
        show={showModal}
        onHide={handleCloseModal}
        backdrop="static"
      >
        {steps == "1" && (
          <>
            {" "}
            <Modal.Header closeButton>
              <Modal.Title>
                <FormattedMessage id="Upload File" />
              </Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <div className="d-flex w-100">
                <>
                  <div
                    style={{ height: "auto", width: 300 }}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={handleDrop}
                    onClick={onImport}
                    className="drag-and-drop w-100 d-flex justfy-content-center align-items-center border border-primary ml-2 flex-column p-3  bg-light-primary border-dotted border-2 h-100 rounded-4 ${
                 "
                  >
                    <div className="m-3">
                      <img src={importFile} alt="" />
                      <input
                        type="file"
                        name="importFile"
                        ref={importRef}
                        className="d-none form-control"
                        multiple={true}
                        onChange={handleInputChange}
                      />
                    </div>
                    <label htmlFor="fileInput">
                      {selectedFile ? (
                        <div className="d-flex">
                          <p>{intl.formatMessage({ id: "File Selected" })}:</p>
                          <p className="ms-1 fw-bold">{selectedFile?.name}</p>
                        </div>
                      ) : (
                        <>
                          <FormattedMessage id="Drag and Drop file here or " />
                          <a className="font-weight-bold">
                            {intl.formatMessage({ id: "click to import" })}
                          </a>
                        </>
                      )}
                    </label>
                  </div>
                </>
              </div>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={handleCloseModal}>
                <FormattedMessage id="CANCEL" />
              </Button>
              <Button variant="primary" onClick={addQuestion}>
                <FormattedMessage id="SAVE" />
              </Button>
            </Modal.Footer>
          </>
        )}

        {loader && steps == "2" && (
          <>
            <Modal.Body>
              <div className="d-flex w-100 justify-content-center align-items-center flex-column">
                {/* Centered Processing Message */}
                <div className="col-12 text-center mt-3">
                  <h1 className="mb-4">
                    {intl.formatMessage({ id: "Processing…" })}
                  </h1>
                  <img
                    src={loaderIcon}
                    alt="Loading"
                    className="mt-2"
                    style={{ width: "150px", height: "100px" }}
                  />
                </div>

                {/* Centered Progress Bar */}
                <div className="w-100 d-flex justify-content-center align-items-center flex-column">
                  <p className="m-0 mt-2 fs-6">
                    {intl.formatMessage({ id: "Processing your document" })}.
                  </p>
                  <div
                    style={{
                      width: "70%",
                      background: "#ddd",
                      borderRadius: 5,
                      marginTop: 10,
                      marginBottom: 10,
                    }}
                  >
                    <motion.div
                      initial={{ width: "0%" }}
                      animate={{ width: `${progressBar}%` }}
                      transition={{ duration: 5 }}
                      style={{
                        height: "15px",
                        background: "#4caf50",
                        borderRadius: "5px",
                      }}
                    />
                  </div>
                </div>
              </div>
            </Modal.Body>
          </>
        )}
      </Modal>{" "}
    </div>
  );
}
