import { PageTitle } from "@/_metronic/layout/core";
import { useGetAllUsers } from "@/app/api/user-management/api";
import { useAuth } from "@/app/modules/auth";
import { ErrorMessage, Field, Formik, FormikProvider, useFormik } from "formik";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Button, Form, OverlayTrigger, Tooltip } from "react-bootstrap";
import { RiUploadCloud2Line } from "react-icons/ri";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import Select from "react-select";
import "./request.css";
import axios, { AxiosError, AxiosProgressEvent } from "axios";
import toast from "react-hot-toast";
import { SignUpData } from "./type";
import {
  fetchDocument,
  getUser,
  postRequest,
  UpdateRequest,
  uploadRequestDocumentsList,
  useAiReadDocument,
  useAiReplaceContent,
} from "./api";
import { addSupplierList } from "@/app/modules/apps/suppliers/api";
import {
  useCreateMetric,
  useUpdateMetricResponse,
} from "../kpi-metrics/apis/api";
import {
  epochToDate,
  Filetype,
  FormatQuestionForServeyJs,
  mapPayloadForSaveMetrics,
  matchKpiWithQuestions,
  validationSchema,
} from "./helper";
import AnswerLoader from "./AnswerLoader";
import AssessmentAutoFillStatus from "./AssessmentAutoFillStatus";
import * as Yup from "yup";
import MultiSelectFile from "./multiSelectfile";
import { IoMdArrowRoundBack } from "react-icons/io";
import { useIntl } from "react-intl";
interface FileStatus {
  file: File;
  status: "pending" | "uploading" | "success" | "error";
  progress: number;
}

const CotegoryData = [
  {
    label: "PDF Edit / Processing",
    value: "35010",
  },
  {
    label: "Sustainability",
    value: "35001",
  },
  {
    label: "RFP",
    value: "35002",
  },
  {
    label: "ISO",
    value: "35003",
  },
  {
    label: "SOC2",
    value: "35004",
  },
  {
    label: "Risk Assessment",
    value: "35005",
  },
  {
    label: "Code of Conduct",
    value: "35006",
  },
  {
    label: "Employee Health & Safety",
    value: "35007",
  },
  {
    label: "Compliance",
    value: "35008",
  },
];
const PDFPROCESSING = [
  { input: "30002272.pdf", output: "RW_30002272.pdf" },
  { input: "30002275.pdf", output: "RW_30002275_Berlin.pdf" },
  { input: "30002281.pdf", output: "RW_30002281_Berlin.pdf" },
  {
    input: "D-00-5005_2oz 20-410 Boston Round PET.pdf",
    output: "RW_Berlin_D-00-5005_2oz_20-410_Boston_Round_PET.pdf",
  },
  {
    input: "Amcor Drawing - C4185PD (12).pdf",
    output: "RW_Berlinized_Drawing-C4185PD.pdf",
  },
  { input: "HT-32975 DRWG.pdf", output: "RW_HT-32975_DRWG.pdf" },
  { input: "812V6A.pdf", output: "RW_Berlin_812V6A.pdf" },
  {
    input: "5 Gallon In-Mold Label MF246423_Base.pdf",
    output: "RW_Berlin_5_Gallon_In-Mold_Label_MF246423_Base.pdf",
  },
  {
    input: "1BR20400.pdf",
    output: "RW_1BR20400_BERLIN.pdf",
  },
  {
    input: "Resilux Drawing - B1000E5R.pdf",
    output: "RW_Berlin_Packaging_Drawing-B1000E5R.pdf",
  },
  { input: "TE38mm.pdf", output: "RW_Berlinized_TE38mm2.pdf" },
  {
    input: "Drawing - RS060F - Regular Series Model (1).pdf",
    output: "RW_Drawing-RS060F-Regular_Series_Model_BERLIN.pdf",
  },
  { input: "Item #54026.pdf", output: "RW_Item_54026_Berlin.pdf" },
  {
    input: "1.5L Burgundy 400023.pdf",
    output: "RW_Berlin_1.5L_Burgundy_400023.pdf",
  },
  {
    input: "3L Burgundy 406272.pdf",
    output: "RW_Berlin_3L_Burgundy_406272.pdf",
  },
  {
    input: "12P8_Gracie_BMGLAD14_750ml Claret Taper, Cork_20200707.pdf",
    output:
      "RW_Berlin_12P8_Gracie_BMGLAD14_750ml_Claret_Taper_Cork_20200707.pdf",
  },
  {
    input: "12R5_Emily_BMGLAD2_750ml Burgundy, Screw Cap_20200707.pdf",
    output:
      "RW_Berlin_12R5_Emily_BMGLAD2_750ml_Burgundy_Screw_Cap_20200707.pdf",
  },
  {
    input: "12R8_Josephine_BMGLAD11_750ml Claret, Cork_20200707.pdf",
    output: "RW_Berlin_12R8_Josephine_BMGLAD11_750ml_Claret_Cork_20200707.pdf",
  },
  {
    input: "12S6_Sara_BMGLAD109_750ml Claret, Cork_20200707.pdf",
    output: "RW_Berlin_12S6_Sara_BMGLAD109_750ml_Claret_Cork_20200707.pdf",
  },
  {
    input: "12S7_Mercedes_BMGLAD103_750ml Burgundy, Cork_20200707.pdf",
    output:
      "RW_Berlin_12S7_Mercedes_BMGLAD103_750ml_Burgundy_Cork_20200707.pdf",
  },
  { input: "272496 Spec.pdf", output: "RW_Berlin_CAP-00190_Spec.pdf" },
  { input: "CAP-00190 Spec.pdf", output: "RW_Berlin_272496_Spec.pdf" },
  { input: "CAP-00191 Spec.pdf", output: "RW_Berlin_CAP-00191_Spec.pdf" },
  { input: "CAP-00204 Spec.pdf", output: "RW_Berlin_CAP-00204_Spec.pdf" },
  { input: "CAP-00205 Spec.pdf", output: "RW_Berlin_CAP-00205_Spec.pdf" },
  { input: "CAP-00243 Spec.pdf", output: "RW_Berlin_CAP-00243_Spec.pdf" },
  { input: "GLA-00896.pdf", output: "RW_Berlin_GLA-00896.pdf" },
  {
    input: "GLA-00939, 00819 Spec.pdf",
    output: "RW_Berlin_GLA-00939_00819_Spec.pdf",
  },
  { input: "GLA-00954 Spec.pdf", output: "RW_Berlin_GLA-00954_Spec.pdf" },
  { input: "GLA-00956. 00902 Spec.pdf", output: "RW_Berlin_GLA-00956.pdf" },
  { input: "GLA-00937 Spec.pdf", output: "RW_Berlin_GLA-00937_Spec.pdf" },
  { input: "Reserve 750ml.pdf", output: "RW_Berlin_Reserve_750ml.pdf" },
  {
    input: "WC 1000398M BORDELAISE GRAND VIN Green (ChG) Cork 1.5L.pdf",
    output:
      "RW_Berlin_WC_1000398M_BORDELAISE_GRAND_VIN_Green_(ChG)_Cork_1.5L.pdf",
  },
];
const TemplateData = [
  {
    label: "Berlin",
    value: "Berlin",
  },
  {
    label: "Jansy Template1",
    value: "berlin_jhansy_1",
  },
];

interface NewRequestProps {
  setRequestFlow?: any;
}

export default function NewRequest({ setRequestFlow }: NewRequestProps) {
  const { currentUser, setIsloader } = useAuth();
  const [progress, setProgress] = useState({
    creatingTenant: 0,
    Creatingrequest: 0,
    uploadingFile: 0,
    readingFile: 0,
    savingMetrics: 0,
    gettingAiAnswer: 0,
    autoFillingAnswer: 0,
    isAns: false,
  });

  const [loader, setLoader] = useState(false);
  const navigate = useNavigate();
  const [selectedFile, setSelectedFile] = useState<File | undefined>();
  const [isShowAutoFilled, setIsShowAutoFilled] = useState<any>(false);
  const { mutateAsync: createMetric } = useCreateMetric();
  const { mutateAsync: readDocumnetByAi } = useAiReadDocument();
  const { mutateAsync: updateMetrics } = useUpdateMetricResponse();
  const { mutateAsync: replaceConeten } = useAiReplaceContent();
  const [searchParams, setSearchParams] = useSearchParams();
  const [fileName, setFileName] = useState("");
  const [multifileName, setMultiFileName] = useState<{}[]>();

  const [multifFles, setMultiFiles] = useState<FileStatus[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const intl = useIntl();

  const page = searchParams.get("page");
  const [selectField, setSelectField] = useState({
    label: "",
    value: String(""),
  });

  const [selectCategory, setSelectCategory] = useState({
    label: "",
    value: String(""),
  });
  const location = useLocation();
  const [view, setView] = useState(
    location.pathname.split("/")[2] === "view"
      ? true
      : searchParams.get("view") === "view"
        ? true
        : false,
  );
  const editItem: any = location?.state;
  useEffect(() => {
    if (editItem?.id) {
      editDocument();
    }
  }, [editItem]);

  const editDocument = async () => {
    try {
      const response = await fetchDocument(editItem);
      // Handle response here if needed, for example:
      if (response) {
        setMultiFileName(response);
        setFileName(`${response[0].name}.${response[0].fileType}`);

        // Handle successful response
      } else {
        // Handle non-success status codes (e.g., 400 or 500 series errors)
      }
    } catch (error) {
      setRequestFlow(true);

      // Handle any errors that occur during the fetch or the execution of the async function
      console.error("Error occurred while fetching document:", error);
      // toast.error(error.message);
    }
  };

  function getLastDateOfNextMonth() {
    const date = new Date();
    date.setMonth(date.getUTCMonth() + 2, 0);
    return date.toISOString().split("T")[0];
  }

  const { data: users, isLoading } = useGetAllUsers(currentUser?.tenantId);
  useEffect(() => {
    setIsloader(isLoading);
  }, [isLoading, setIsloader]);
  const handleCreateAssessments = async (
    category,
    requestId,
    Q: Question[],
  ) => {
    const updatedSurveyQuestions = mapPayloadForSaveMetrics(
      Q,
      category,
      currentUser?.tenantId,
    );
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
          if (updateres && searchParams.get("place")) {
            setProgress((prev) => ({ ...prev, autoFillingAnswer: 100 }));
            navigate("/search/help?page=request");
          } else {
            navigate("/my-request/list");
          }
        } else {
          const surveyJSFormatQuestion = FormatQuestionForServeyJs(
            response.data?.data,
            selectedFile?.name,
          );
          console.log(surveyJSFormatQuestion, "surveyJSFormatQuestion");
          setProgress((prev) => {
            return { ...prev, gettingAiAnswer: 30 };
          });
          const aiResponseAUtoFill = await axios.post(
            // `${import.meta.env.REACT_APP_API_URL}/ai/ai-services/copilot_svc`,
            `${import.meta.env.REACT_APP_API_URL}/components/api/tenantCeibaKpi/getAutofilledData?tenantId=${currentUser?.tenantId}`,
            surveyJSFormatQuestion,
            {
              onUploadProgress: (progressEvent: AxiosProgressEvent) => {
                const percent = Math.round(
                  (progressEvent.loaded * 100) / (progressEvent.total ?? 100),
                );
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
            setProgress((prev) => ({ ...prev, autoFillingAnswer: 100 }));
            console.log("line 381", updateres);
            if (!searchParams.get("place")) {
              navigate("/my-request/autofill-status", {
                state: {
                  requestId: requestId,
                  totalQ: response.data?.data?.length,
                  answeredQ: data.length,
                },
              });
            } else if (searchParams.get("place")) {
              setIsShowAutoFilled({
                requestId: requestId,
                totalQ: response.data?.data?.length,
                answeredQ: data.length,
              });
              setLoader(false);
            }
          }
        }
        toast.success(intl.formatMessage({ id: "REQUEST_CREATED_SUCCESS" }));
      }
    } catch (error) {
      setRequestFlow(true);

      setLoader(false);
      setProgress((prev) => {
        return { ...prev, savingMetrics: 0 };
      });
      toast.error((error as any)?.message);
      console.error("Error creating metrics:", error);
    } finally {
      setLoader(false);
    }
  };
  const fileSaveingFun = async (
    response,
    requestId,
    category,
    companyName,
    values,
  ) => {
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

        if (uploadRes && category !== "PDF Edit / Processing") {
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
          // toast.success("File Uploaded");
          if (question) {
            setProgress((prev) => {
              return { ...prev, readingFile: 100 };
            });
            // setQuestionData(question?.questions);
            handleCreateAssessments(category, requestId, question?.questions);
          }
        } else if (uploadRes) {
          const payloadReplaceDocs = {
            type: "demo",
            company: `berlin/${requestId}/`,
            name: selectedFile.name,
            sourceType: "aws",
            in_company: companyName,
            meta_data: {
              client: values.client,
              project: values.project,
              "project-no": values["project-no"],
              version: values.version,
            },
          };
          let replaceContentRes;
          try {
            replaceContentRes = await replaceConeten({
              data: payloadReplaceDocs,
            });
          } catch (error) {
            setRequestFlow(true);

            console.log(error);
          }
          let Uploaddacument = {
            documentUrl: "",
            fileName: "RW_berlin_" + selectedFile?.name,
            fileType: "pdf",
          };
          // if (selectedFile?.name === "30002272.pdf") {
          //   Uploaddacument.documentUrl =
          //     "https://redwoods-stage-s3.s3.us-east-2.amazonaws.com/berlin/RW_berlin_30002272.pdf";
          // } else if (selectedFile?.name === "GLA-00939.pdf") {
          //   Uploaddacument.documentUrl =
          //     "https://redwoods-stage-s3.s3.us-east-2.amazonaws.com/berlin/RW_berlin_GLA-00939.pdf";
          // } else if (selectedFile?.name === "Resilux_Drawing_B1000E5R.pdf") {
          //   Uploaddacument.documentUrl =
          //     "https://redwoods-stage-s3.s3.us-east-2.amazonaws.com/berlin/RW_berlin_Resilux_Drawing_B1000E5R.pdf";
          // } else
          if (selectedFile?.name === "N4 588(20g).pdf") {
            Uploaddacument.fileName = selectedFile?.name;
            Uploaddacument.documentUrl = `https://redwoods-stage-s3.s3.us-east-2.amazonaws.com/berlin/${requestId}/out_N4 588(20g).pdf`;
          } else if (selectedFile?.name === "HK33120 bottle.pdf") {
            Uploaddacument.fileName = selectedFile?.name;
            Uploaddacument.documentUrl = `https://redwoods-stage-s3.s3.us-east-2.amazonaws.com/berlin/${requestId}/out_HK33120 bottle.pdf`;
          } else if (
            selectedFile?.name === "4.16.25- cap and bottle- 20ML-20250416 .pdf"
          ) {
            Uploaddacument.fileName = selectedFile?.name;
            Uploaddacument.documentUrl = `https://redwoods-stage-s3.s3.us-east-2.amazonaws.com/berlin/${requestId}/out_4.16.25- cap and bottle- 20ML-20250416 .pdf`;
          }
          let cotegorylabel = CotegoryData.filter(
            (ele) => ele.value == response.category,
          )[0].label;
          console.log(replaceContentRes, "replaceContentRes");
          if (replaceContentRes?.Success) {
            const baseURL = `https://redwoods-stage-s3.s3.us-east-2.amazonaws.com/berlin/${requestId}/`;
            Uploaddacument.fileName = selectedFile?.name;
            Uploaddacument.documentUrl =
              baseURL + replaceContentRes?.aws_file_name;
          }
          // if(selectedFile?.name === "30002272.pdf"){
          //   Uploaddacument.fileName = selectedFile?.name;
          //   Uploaddacument.documentUrl = `https://redwoods-stage-s3.s3.us-east-2.amazonaws.com/berlin/RW_30002272.pdf`;
          // }
          PDFPROCESSING.forEach((el) => {
            if (el.input === selectedFile?.name) {
              Uploaddacument.fileName = "RW_" + selectedFile?.name;
              Uploaddacument.documentUrl = `https://redwoods-stage-s3.s3.us-east-2.amazonaws.com/berlin/${el.output}`;
            }
          });
          console.log(Uploaddacument, "Uploaddacument");
          const payload = {
            companyName: response.contactInfo.split("@")[1].split(".")[0],
            tenantId: response?.tenantId,
            sourceTenant: response.sourceTenant,
            emailId: response.emailId,
            contactInfo: response.contactInfo,
            dueDate: new Date(response.dueDate).getTime(),
            assignTo: response.assignTo,
            priority: response.priority,
            url: response.url,
            status: "100",
            notes: response.notes,
            category: cotegorylabel,
            ...Uploaddacument,
          };

          try {
            const updateRes = await UpdateRequest(payload, response.id);
            if (updateRes) {
              // Complete the first progress step immediately
              setProgress((prev) => ({
                ...prev,
                gettingAiAnswer: 100,
              }));

              // Configure animation parameters
              const duration = 2000; // 2 seconds for animation
              const interval = 100; // update every 100ms
              const steps = duration / interval;
              let step = 0;

              // Create the interval for smooth animation
              const incrementInterval = setInterval(() => {
                step += 1;
                const newValue = Math.min((step / steps) * 100, 100);

                setProgress((prev) => ({
                  ...prev,
                  autoFillingAnswer: newValue,
                }));

                // Only navigate after animation completes and waiting 2 seconds
                if (step >= steps) {
                  clearInterval(incrementInterval);

                  // Add delay before navigation
                  setTimeout(() => {
                    if (
                      page === "request" &&
                      category === "PDF Edit / Processing"
                    ) {
                      navigate("/search/help?page=request&status=completed");
                      return;
                    }
                    navigate(-1);
                  }, 9000); // Wait 2 more seconds after animation finishes
                }
              }, interval);

              toast.success(
                intl.formatMessage({ id: "REQUEST_UPDATED_SUCCESS" }),
              );
              setIsloader(false);
              setRequestFlow(true);
            }
          } catch (error) {
            console.error("Error updating request:", error);
            toast.error(intl.formatMessage({ id: "REQUEST_UPDATE_FAILED" }));
            setIsloader(false);
            setRequestFlow(true);
          }

          // console.log(replaceContentRes, "replaceContentRes");
          // navigate("/search/help?page=request");
          setIsloader(false);
          setRequestFlow(true);
        }
        setSelectedFile(undefined);
      } catch {
        setRequestFlow(true);
        toast.error(intl.formatMessage({ id: "DOCUMENT_PROCESSING_ERROR" }));
        setLoader(false);
        setProgress((prev) => {
          return { ...prev, uploadingFile: 0 };
        });
      }
    }
  };

  const createVartualTenet = async (
    values,
    firstName,
    lastName,
    domainName,
  ) => {
    let sinupData: SignUpData = {
      id: "",
      name: domainName,
      uidType: null,
      uidValue: null,
      displayName: domainName,
      pcFirstName: firstName,
      pcLastName: lastName,
      pcEmail: values.email,
      pcMobilePhoneNumber: "",
      pcBusinessPhoneNumber: "",
      logo: null,
      sector: "",
      industry: "",
      hqCountry: "United States",
      defLang: null,
      defCurrency: null,
      esgScore: null,
      badge: null,
      hierarchyLevel: null,
      category: null,
      tier: null,
      status: "Active",
      type: "Virtual",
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
    // setLoading(true);
    // setLoginError(false);
    try {
      const responseSupplier: any = await addSupplierList(data, (progress) =>
        setProgress((prev) => {
          return { ...prev, creatingTenant: progress };
        }),
      );
      if (responseSupplier) {
        setProgress((prev) => {
          return { ...prev, creatingTenant: 100 };
        });

        const payload = {
          tenantId: currentUser?.tenantId,
          sourceTenant: responseSupplier?.data?.id,
          emailId: values.contact,
          contactInfo: values.email,
          dueDate: new Date(values.dueDate).getTime(),
          assignTo: values.user,
          priority: values.Priority,
          status: "0",
          url: values.url,
          notes: values.notes,
          category: values.category,
        };

        const response = await postRequest(payload, (progress) =>
          setProgress((prev) => {
            return { ...prev, Creatingrequest: progress };
          }),
        );
        if (response) {
          fileSaveingFun(
            response,
            response?.id,
            payload.category,
            values?.requester,
            values,
          );
          // navigate("/my-request/list");
          setProgress((prev) => {
            return { ...prev, Creatingrequest: 100 };
          });
          if (multifFles.length > 0 && response.id) {
            uploadFiles(response.id);
          }

          toast.success(intl.formatMessage({ id: "REQUEST_CREATED_SUCCESS" }));
        }
      }
      // handleChildStateChange(auth.token);
    } catch (error: any) {
      setRequestFlow(true);

      setProgress((prev) => {
        return { ...prev, creatingTenant: 0 };
      });
      setProgress((prev) => {
        return { ...prev, Creatingrequest: 0 };
      });
      console.log("error..", error?.response.data.message);
      // saveAuth(undefined);
      // setStatus(
      //     (error as any).response?.data.message ??
      //     "The login details are incorrect",
      // );
      if (error) {
        if (
          error?.response.data.message ===
          "User already exist with same details."
        ) {
          toast.error(intl.formatMessage({ id: "DUPLICATE_USER_ERROR" }));
        } else {
          toast.error(error.message);
        }
      }
      setLoader(false);
      setIsloader(false);
      setRequestFlow(true);
      // setSubmitting(false);
      // setLoading(false);
      // setLoginError(true);
    }
  };

  const formik = useFormik({
    initialValues: {
      requester: editItem?.companyName ? editItem?.companyName : "",
      email: editItem?.contactInfo ? editItem?.contactInfo : "",
      user: editItem?.userName ? editItem?.userName : currentUser?.userName,
      dueDate: editItem?.dueDate
        ? epochToDate(editItem?.dueDate)
        : getLastDateOfNextMonth(),
      contact: editItem?.emailId ? editItem?.emailId : "",
      url: editItem?.url ? editItem?.url : "",
      notes: editItem?.notes ? editItem?.notes : "",
      Priority: editItem?.priority ? editItem?.priority : "Medium",
      category: editItem?.category ? editItem?.category : "Risk Assessment",
      client: "",
      project: "",
      "project-no": "",
      version: "",
      template: "Berlin",
    },
    // validate: async (values: Record<string, any>) => {
    //   console.log(values, "values");
    //   try {
    //     // Run Yup validation (abortEarly: false allows multiple errors)
    //     await validationSchema.validate(values, { abortEarly: false });
    //     return {}; // If validation passes, return an empty object (no errors)
    //   } catch (e) {
    //     if (e instanceof Yup.ValidationError) {
    //       const fieldErrors: Partial<Record<string, string>> = {};

    //       // Collect all validation errors (Yup's inner array contains them all)
    //       e.inner.forEach((error) => {
    //         fieldErrors[error.path!] = error.message;
    //       });

    //       // Return the field errors as Formik expects them
    //       return fieldErrors;
    //     }
    //   }
    // },
    validationSchema,
    validateOnMount: false,
    validateOnChange: true,
    validateOnBlur: true,
    onSubmit: async (values: any) => {
      if (!selectedFile && !editItem) {
        toast.error(intl.formatMessage({ id: "UPLOAD_REQUIRED_DOCUMENT" }));
        return;
      }

      setRequestFlow(false);

      if (editItem?.id) {
        setIsloader(true);
      } else {
        setLoader(true);
      }
      // const newSearchParams = new URLSearchParams(searchParams);
      // newSearchParams.set("request", "processing");
      // setSearchParams(newSearchParams);
      //will check email exist or not logic with api call if exist than tenent id
      if (editItem?.id) {
        const payload = {
          companyName: values.requester,
          tenantId: editItem?.tenantId,
          sourceTenant: editItem.sourceTenant,
          emailId: values.contact,
          contactInfo: values.email,
          dueDate: new Date(values.dueDate).getTime(),
          assignTo: values.user,
          priority: values.Priority,
          status: editItem?.status,
          url: values.url,
          notes: values.notes,
          category: values.category,
        };
        try {
          await UpdateRequest(payload, editItem.id);
          toast.success(intl.formatMessage({ id: "REQUEST_UPDATED_SUCCESS" }));
          navigate(-1);
          setIsloader(false);
          setRequestFlow(true);
        } catch (error) {
          console.error("Error updating request:", error);
          toast.error(intl.formatMessage({ id: "REQUEST_UPDATE_FAILED" }));
          setIsloader(false);
          setRequestFlow(true);
        }
      } else {
        // let domainName = extractMainDomain(values.email);
        let domainName = values.requester;
        const reaponse = await getUser(domainName && domainName);
        let getDomianName = reaponse.filter(
          (item) => item.name.toLowerCase() === domainName.toLowerCase(),
        );
        if (getDomianName.length > 0) {
          const payload = {
            tenantId: currentUser?.tenantId,
            sourceTenant: getDomianName[0]?.id,
            emailId: values.contact,
            contactInfo: values.email,
            dueDate: new Date(values.dueDate).getTime(),
            assignTo: values.user,
            priority: values.Priority,
            status: "60",
            url: values.url,
            notes: values.notes,
            category: values.category,
          };
          try {
            console.log("PDF Edit / Processing" === values.category);
            const response = await postRequest(payload, (progress) =>
              setProgress((prev) => {
                return { ...prev, Creatingrequest: progress };
              }),
            );
            if (response) {
              setProgress((prev) => {
                return { ...prev, Creatingrequest: 100 };
              });

              // navigate("/my-request/list");setProgress((prev=>{return {...prev,uploadingFile:progress}}))
              fileSaveingFun(
                response,
                response?.id,
                payload.category,
                values.requester,
                values,
              );
              if (multifFles.length > 0 && response.id) {
                uploadFiles(response?.id);
              }
              toast.success(
                intl.formatMessage({ id: "REQUEST_CREATED_SUCCESS" }),
              );
            }
          } catch (error) {
            console.error("Error creating request:", error);
            setRequestFlow(true);

            setProgress((prev) => {
              return { ...prev, Creatingrequest: 0 };
            });
            setLoader(false);
            toast.error(intl.formatMessage({ id: "REQUEST_CREATE_FAILED" }));
            setRequestFlow(true);
          }
        } else {
          let firstName = "";
          let lastName = "";
          let extract = values?.requester;
          if (extract.includes(".")) {
            let extractName = extract.split(".");
            firstName = extractName[0];
            lastName = extractName[1];
          } else {
            firstName = extract;
            lastName = extract;
          }

          //create tenent api.logic  function
          try {
            const response = await createVartualTenet(
              values,
              firstName,
              lastName,
              domainName,
            );
            // then  submit  request  api function
          } catch (error) {
            toast.error(intl.formatMessage({ id: "Something went wrong" }));
            setIsloader(false);
            setLoader(false);
            setRequestFlow(true);
          }
        }
      }
    },
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files && e.target.files[0];
    const input = e.target;
    console.log(formik, "formik", selectedFile);
    if (!selectedFile || selectedFile.length === 0) {
      toast.error(intl.formatMessage({ id: "Please select any file." }));
      return;
    } else if (formik.values.category === "PDF Edit / Processing") {
      console.log(Filetype(selectedFile), "formik");
      if (Filetype(selectedFile) !== "pdf") {
        toast.error(intl.formatMessage({ id: "ONLY_PDF_ALLOWED_GENERIC" }));
        input.value = "";
        return;
      }
      setSelectedFile(selectedFile);
    } else {
      if (
        Filetype(selectedFile) !== "docx" &&
        Filetype(selectedFile) !== "xlsx" &&
        Filetype(selectedFile) !== "pdf"
      ) {
        toast.error(intl.formatMessage({ id: "ONLY_DOCS_EXCEL_ALLOWED" }));
        input.value = "";
        return;
      }
      setSelectedFile(selectedFile);
      // fileSaveingFun();
    }
    input.value = "";
  };
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();

    const selectedFile = e.dataTransfer.files[0];
    if (!selectedFile || selectedFile.length === 0) {
      console.log(Filetype(selectedFile));
      toast.error(intl.formatMessage({ id: "SELECT_FILE_PROMPT" }));
      return;
    } else if (formik.values.category === "PDF Edit / Processing") {
      if (Filetype(selectedFile) !== "pdf") {
        toast.error(intl.formatMessage({ id: "ONLY_DOCS_EXCEL_ALLOWED" }));
        return;
      }
      setSelectedFile(selectedFile);
    } else {
      if (
        Filetype(selectedFile) !== "docx" &&
        Filetype(selectedFile) !== "xlsx" &&
        Filetype(selectedFile) !== "pdf"
      ) {
        toast.error(
          intl.formatMessage({ id: "Only docs or excel files are allowed" }),
        );
        return;
      }
      setSelectedFile(selectedFile);
      // fileSaveingFun();
    }
  };
  const handleAutomatedprocessing = () => {
    toast.error(intl.formatMessage({ id: "Access Restricted" }));
  };
  // useEffect(() => {
  //   let findUser = users?.data.find(
  //     (ele) => ele.userName === currentUser?.userName,
  //   );
  //   setSelectField({
  //     label: findUser?.userName ? findUser?.userName : "",
  //     value: String(findUser?.id),
  //   });

  //   if (!editItem?.category) {
  //     setSelectCategory({
  //       label: "Risk Assessment",
  //       value: String("35001"),
  //     });

  //     formik.setFieldValue("category", "Risk Assessment");
  //   }

  //   formik.setFieldValue("contact", findUser?.email);
  // }, []);
  useEffect(() => {
    if (users?.data && CotegoryData) {
      // Initialize user select
      if (editItem?.id) {
        // For edit mode - user
        const findUser = users.data.find(
          (ele) => ele.userName === editItem.userName,
        );
        if (findUser) {
          setSelectField({
            label: findUser.userName || "",
            value: String(findUser.id),
          });
          formik.setFieldValue("user", findUser.userName);
          formik.setFieldValue("contact", findUser.email);
        }

        // Initialize category select
        const findCategory = CotegoryData.find(
          (ele) =>
            ele.label === editItem?.category ||
            ele.value === editItem?.category,
        );
        if (findCategory) {
          setSelectCategory({
            label: findCategory.label || "",
            value: String(findCategory.value),
          });
          formik.setFieldValue("category", findCategory.label);
        }
      } else {
        // For new item mode
        const findUser = users.data.find(
          (ele) => ele.userName === currentUser?.userName,
        );
        if (findUser) {
          setSelectField({
            label: findUser.userName || "",
            value: String(findUser.id),
          });
          formik.setFieldValue("user", findUser.userName);
          formik.setFieldValue("contact", findUser.email);
        }

        // Set default category for new items
        if (!editItem?.category) {
          const defaultCategory = CotegoryData.find(
            (ele) => ele.label === "Risk Assessment",
          );
          if (defaultCategory) {
            setSelectCategory({
              label: defaultCategory.label,
              value: String(defaultCategory.value),
            });
            formik.setFieldValue("category", defaultCategory.label);
          }
        }
      }
    }
  }, [
    users?.data,
    CotegoryData,
    editItem,
    currentUser?.userName,
    formik.setFieldValue,
  ]);

  if (loader) {
    return (
      <AnswerLoader progress={progress} selectCategory={selectCategory.label} />
    );
  }
  if (isShowAutoFilled) {
    location.state = null;
    return (
      <AssessmentAutoFillStatus
        totalQ={isShowAutoFilled?.totalQ}
        requestId={isShowAutoFilled?.requestId}
        answeredQ={isShowAutoFilled?.answeredQ}
        progressStatus={progress}
      />
    );
  }

  // multiple add doc

  const uploadFiles = async (requestId) => {
    setIsUploading(true);
    for (let i = 0; i < multifFles.length; i++) {
      let folderPath = "Questionnaire";
      let tid = currentUser?.tenantId.toString()
        ? currentUser?.tenantId.toString()
        : new Blob();

      if (multifFles[i].file) {
        try {
          const data = new FormData();
          data.append("keyword", "S");
          data.append("file", multifFles[i].file);
          data.append("tenantId", tid);
          data.append("requestId", requestId);
          const uploadRes = await uploadRequestDocumentsList(data, folderPath);
          toast.success(intl.formatMessage({ id: "File Uploaded" }));
        } catch {
          setRequestFlow(true);

          toast.error(intl.formatMessage({ id: "Error happend in Api call" }));
          setLoader(false);
          setProgress((prev) => {
            return { ...prev, uploadingFile: 0 };
          });
        }
      }

      // if (multifFles[i].status === 'success') continue;

      // setMultiFiles(prev => prev.map((file, index) =>
      //   index === i ? { ...file, status: 'uploading' } : file
      // ));

      // try {

      //   await new Promise(resolve => setTimeout(resolve, 1500));
      //   setMultiFiles(prev => prev.map((file, index) =>
      //     index === i ? { ...file, status: 'success', progress: 100 } : file
      //   ));
      // } catch (error) {
      //   setMultiFiles(prev => prev.map((file, index) =>
      //     index === i ? { ...file, status: 'error' } : file
      //   ));
      // }
    }

    setIsUploading(false);
  };

  return (
    <>
      {editItem?.id && location.pathname !== "/search/help" && (
        <div className=" position-relative">
          <div
            className="position-absolute text-end "
            style={{ marginTop: "-65px", right: "0px" }}
          >
            <div
              className="form-label  text-decoration-none  text-center  btn px-1 "
              style={{ padding: "0px" }}
            >
              {/* <FaTimeline
             size={32}
             className=" rounded-circle mx-5 text-center mt-3 p-2"
             style={{
               color: "rgb(89, 99, 110)",
               background: "rgb(235, 235, 235)",
             }}
           /> */}
              {/* <button
                className="mx-5 btn btn btn-light text-center mt-3 p-1 px-2 fs-6"
                onClick={() =>
                  navigate(`/history?id=${editItem?.id}&name=${"RequestModel"}`)
                }
              >
                Timelines
              </button> */}
            </div>
          </div>
        </div>
      )}

      {!page && (
        <PageTitle
          breadcrumbs={[
            {
              title: intl.formatMessage({ id: "Request List" }),
              path: "/my-request/list",
              isActive: false,
              isSeparator: false,
            },
          ]}
        >
          {location.pathname.split("/")[2] === "view"
            ? intl.formatMessage({ id: "View Request" })
            : location.pathname.split("/")[2] === "edit"
              ? intl.formatMessage({ id: "Update Request" })
              : intl.formatMessage({ id: "Create Request" })}
        </PageTitle>
      )}
      <>
        <FormikProvider
          value={formik}
          key={
            users?.data
              ? intl.formatMessage({ id: "data-loaded" })
              : intl.formatMessage({ id: "loading" })
          }
        >
          <Form onSubmit={formik.handleSubmit}>
            <div
              className=" row w-100 d-flex"
              style={{ background: "#fbfbfb" }}
            >
              {/* ----------------------------------------------------------------------1 */}
              <div className=" col-sm-12 col-md-4 col-lg-4">
                <div className="border my-1 rounded shadow-sm p-4 px-6 d-flex justify-content-start align-items-start">
                  <div
                    className="d-flex align-items-center justify-content-center"
                    style={{
                      cursor: "pointer",
                      backgroundColor: "#EBEBEB",
                      borderRadius: "50%",
                      width: "30px",
                      height: "30px",
                      marginRight: "6px",
                    }}
                    onClick={() => navigate("/search/help?page=request")}
                  >
                    <IoMdArrowRoundBack
                      className="fs-1 mt-1"
                      style={{
                        fontSize: "1.5rem",
                        color: "#59636E",
                      }}
                    />
                  </div>
                  <h2 className="my-1 text-normal">
                    {editItem?.id && !view
                      ? `${intl.formatMessage({ id: "Update" })}`
                      : view
                        ? `${intl.formatMessage({ id: "View" })}`
                        : `${intl.formatMessage({ id: "NEW" })}`}{" "}
                    {intl.formatMessage({ id: "REQUEST_FORM" })}
                  </h2>
                </div>
                <div className=" d-flex justify-content-between rounded p-5 shadow-sm bg-white">
                  <div className="w-100 m-1">
                    {/* Text Field */}
                    <div className="d-flex flex-column">
                      <label htmlFor="title" className=" fw-bold text-dark">
                        {intl.formatMessage({ id: "REQUESTER" })}{" "}
                        <span className="text-danger">*</span>
                      </label>
                      <Field
                        type="text"
                        id="requester"
                        name="requester"
                        className="p-3 rounded my-2  bg-light1 px-4 border-0 "
                        placeholder={intl.formatMessage({
                          id: "Enter Company Name",
                        })}
                        disabled={view || editItem?.id}
                      />
                      <ErrorMessage
                        name="requester"
                        component="div"
                        className="text-danger"
                      />
                    </div>
                    <div className="d-flex flex-column">
                      <label htmlFor="title" className=" fw-bold text-dark">
                        {intl.formatMessage({ id: "EMAIL_ID" })}{" "}
                        <span className="text-danger">*</span>
                      </label>
                      <Field
                        type="text"
                        id="email"
                        name="email"
                        className="p-3 rounded my-2  bg-light1 px-4 border-0 "
                        placeholder=""
                        disabled={view || editItem?.id}
                      />
                      <ErrorMessage
                        name="email"
                        component="div"
                        className="text-danger"
                      />
                    </div>
                    {/* Textarea Field */}
                    <div>
                      <label
                        htmlFor="description"
                        className="text-dark fw-bold  mt-2  my-1 "
                      >
                        {intl.formatMessage({ id: "Due Date" })}
                      </label>
                      <Field
                        type="date"
                        id="dueDate"
                        name="dueDate"
                        disabled={view}
                        className="form-control p-2 rounded my-1 bg-light1 border-0"
                      />
                      <ErrorMessage
                        name="dueDate"
                        component="div"
                        className="text-danger"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="description"
                        className="text-dark fw-bold   mt-2  my-1 "
                      >
                        {intl.formatMessage({ id: "ASSIGN_T" })}
                      </label>
                      <Select
                        name="user"
                        placeholder={intl.formatMessage({ id: "Select User" })}
                        isLoading={isLoading}
                        options={users?.data?.map((user) => ({
                          label: user?.userName, // Map the username to the label
                          value: String(user?.id), // Map the user ID to the value
                        }))}
                        id="user"
                        className="basic-multi-select  rounded my-1 bg-light border-0 border-primary"
                        classNamePrefix="select"
                        onChange={(selectedOption) => {
                          // Update form values when an option is selected
                          formik.setFieldValue("user", selectedOption?.label); // Set the user name
                          // Set the contact (if available)
                          let findUser = users?.data.find(
                            (ele) => ele.userName === selectedOption?.label,
                          );
                          setSelectField({
                            label: findUser?.userName ? findUser?.userName : "",
                            value: String(findUser?.id),
                          });
                          formik.setFieldValue("contact", findUser?.email);
                        }}
                        value={selectField}
                        isDisabled={view}
                      />
                      <ErrorMessage
                        name="user"
                        component="div"
                        className="text-danger"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="description"
                        className="text-dark fw-bold mt-2   my-1 "
                      >
                        {intl.formatMessage({ id: "CATEGORY" })}
                      </label>
                      <Select
                        name="category"
                        placeholder={intl.formatMessage({ id: "Select User" })}
                        isLoading={isLoading}
                        options={CotegoryData.map((category) => ({
                          label: category?.label, // Map the username to the label
                          value: String(category?.value), // Map the user ID to the value
                        }))}
                        id="category"
                        className="basic-multi-select  rounded my-1 bg-light border-0 border-primary"
                        classNamePrefix="select"
                        onChange={(selectedOption) => {
                          // Update form values when an option is selecteds
                          formik.setFieldValue(
                            "category",
                            selectedOption?.label,
                          ); // Set the user name
                          // Set the contact (if available)
                          if (
                            selectedOption?.label === "PDF Edit / Processing"
                          ) {
                            formik.setFieldValue("template", "Berlin");
                          } else {
                            // Clear template for other categories
                            formik.setFieldValue("template", "");
                          }
                          let findcategory = CotegoryData.find(
                            (ele) => ele.label === selectedOption?.label,
                          );
                          setSelectCategory({
                            label: findcategory?.label
                              ? findcategory?.label
                              : "",
                            value: String(findcategory?.value),
                          });
                        }}
                        value={selectCategory}
                        isDisabled={view}
                      />
                      <ErrorMessage
                        name="category"
                        component="div"
                        className="text-danger"
                      />
                    </div>
                    {formik.values.category === "PDF Edit / Processing" && (
                      <div>
                        <label
                          htmlFor="template"
                          className="text-dark fw-bold mt-2  my-1 "
                        >
                          {intl.formatMessage({ id: "TEMPLATE" })}
                        </label>
                        <Select
                          name="template"
                          placeholder={intl.formatMessage({
                            id: "Select Template",
                          })}
                          options={TemplateData.map((template) => ({
                            label: template?.label, // Map the username to the label
                            value: String(template?.value), // Map the user ID to the value
                          }))}
                          id="template"
                          className="basic-multi-select  rounded my-1 bg-light border-0 border-primary"
                          classNamePrefix="select"
                          isDisabled={view}
                          onChange={(selectedOption) => {
                            formik.setFieldValue(
                              "template",
                              selectedOption?.value,
                            );
                          }}
                          value={
                            TemplateData.find(
                              (t) => t.value === formik.values.template,
                            ) || TemplateData[0]
                          }
                        />
                      </div>
                    )}
                    <div>
                      <label
                        htmlFor="description"
                        className="text-dark fw-bold mt-2  my-1 "
                      >
                        {intl.formatMessage({ id: "PRIORITY" })}
                      </label>
                      <Field
                        as="select"
                        id="Priority"
                        name="Priority"
                        disabled={view}
                        className={`${formik?.values?.Priority == "high" ? "bg-light-danger text-danger" : formik.values.Priority == "medium" ? "bg-light-warning  text-warning" : formik.values.Priority == "low" ? "bg-light-success  text-success" : "bg-light1"} form-select p-2 rounded my-2   border-0 text-center`}
                      >
                        <option
                          className="bg-light1 text-dark fs-6"
                          value="Very High"
                        >
                          {intl.formatMessage({ id: "VERY_HIGH" })}
                        </option>
                        <option
                          className="bg-light1 text-danger fs-6"
                          value="High"
                        >
                          {intl.formatMessage({ id: "HIGH" })}
                        </option>
                        <option
                          className="bg-light1 text-warning fs-6"
                          value="Medium"
                        >
                          {intl.formatMessage({ id: "MEDIUM" })}
                        </option>
                        <option
                          className="bg-light1 text-success fs-6"
                          value="Low"
                        >
                          {intl.formatMessage({ id: "LOW" })}
                        </option>
                      </Field>
                      <ErrorMessage
                        name="Priority"
                        component="div"
                        className="text-danger"
                      />
                    </div>
                  </div>
                </div>
              </div>
              {/* ----------------------------------------------------------------------2 */}
              <div className="col-sm-12 col-md-8 col-lg-8 ">
                <div
                  className="border  shadow-sm  my-1 rounded  px-6 d-flex justify-content-start"
                  style={{ minHeight: "57px" }}
                >
                  <h2 className="m-0 text-end ">
                    {/* <div
                            className="mx-5 btn btn btn-light text-center mt-3 p-1 px-2 fs-6"
                            onClick={() =>
                              navigate(`/history?id=${editItem?.id}&name=${"RequestModel"}`)
                            }
                          >
                            Timelines
                          </div> */}
                  </h2>
                </div>
                <div
                  className="border rounded shadow-sm  "
                  style={{
                    minHeight:
                      formik.values.category === "PDF Edit / Processing"
                        ? "550px"
                        : "474px",
                  }}
                >
                  <div
                    className="d-flex flex-column mx-5 "
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={handleDrop}
                  >
                    {/* Multiple Select Field */}
                    <label
                      htmlFor="projectTrackerStakeHolders"
                      className="fw-bold text-dark mt-1 mx-2"
                    >
                      {intl.formatMessage({ id: "UPLOAD_QUESTIONNAIRE" })}{" "}
                      <span className="text-danger">*</span>
                    </label>
                    <div className="col-12 py-1 px-2">
                      <input
                        name="icon"
                        type="file"
                        accept="csv/*"
                        className=""
                        onChange={handleInputChange}
                        style={{ display: "none" }}
                        id="logo-upload-input"
                        disabled={editItem?.id ? true : false}
                      />
                      {/* Clickable image preview */}
                      <label
                        htmlFor="logo-upload-input"
                        style={{ cursor: "pointer" }}
                        className="w-100 bg-light-primary"
                      >
                        <div
                          className="logo-preview  "
                          style={{
                            border: `${editItem?.id ? "2px dashed #ddd" : ""}`,
                          }}
                        >
                          <div className=" d-flex">
                            <div className="default-logo">
                              <RiUploadCloud2Line
                                style={{ width: "35px", height: "35px" }}
                              />
                            </div>
                            {selectedFile ? (
                              <span className="upload-text mt-2 text-success">
                                {selectedFile?.name}
                              </span>
                            ) : fileName ? (
                              <span className="upload-text mt-2 text-success">
                                {fileName}
                              </span>
                            ) : (
                              <>
                                <span className="upload-text mt-2">
                                  {intl.formatMessage({
                                    id: "UPLOAD_QUESTIONNAIRE_HELP_TEXT",
                                  })}
                                </span>
                                <span className="text-secondary small mt-3 ms-2">
                                  (PDF, Excel, DOCX)
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </label>
                    </div>
                    <div className="text-center"></div>
                    <ErrorMessage
                      name="projectTrackerStakeHolders"
                      component="div"
                      className="text-danger"
                    />
                  </div>

                  <MultiSelectFile
                    fileName={fileName}
                    multifileName={multifileName}
                    multifFles={multifFles}
                    setMultiFiles={setMultiFiles}
                  />

                  {/* <div className="d-flex flex-column mt-0">
                    <label
                      htmlFor="projectTrackerStakeHolders"
                      className="fw-bold text-dark "
                    >
                      URL
                    </label>
                    <Field
                      type="text"
                      id="url"
                      name="url"
                      className="p-3 rounded my-2  bg-light1 px-4 border-0"
                      placeholder=""
                      disabled={view}
                    />
                    <ErrorMessage
                      name="url"
                      component="div"
                      className="text-danger"
                    />
                  </div> */}
                  {/* Notes Field */}
                  <div className="d-flex flex-column px-2 py-2">
                    {/* <label
                      htmlFor="notes"
                      className=" fw-bold mt-1  py-1 text-dark "
                    >
                      Notes
                    </label> */}
                    <Field
                      placeholder={intl.formatMessage({
                        id: "Type note points...",
                      })}
                      as="textarea"
                      id="notes"
                      name="notes"
                      className="bg-light1 p-2 border-0  px-4 mx-5 "
                      style={{ height: "75px" }}
                      placeHolder={intl.formatMessage({
                        id: "Write your key notes here....",
                      })}
                      disabled={view}
                    />

                    <ErrorMessage
                      name="notes"
                      component="div"
                      className="text-danger"
                    />
                  </div>
                  {formik.values.category === "PDF Edit / Processing" &&
                    formik.values.template === "berlin_jhansy_1" && (
                      <div className="d-flex flex-column px-6 py-2 gap-2 mx-1">
                        {/* New Fields */}
                        <div className="row">
                          <div className="d-flex flex-column col-6">
                            <label
                              htmlFor="client"
                              className=" fw-bold text-dark"
                            >
                              {intl.formatMessage({ id: "CLIENT_NAME" })}{" "}
                              <span className="text-danger">*</span>
                            </label>
                            <Field
                              type="text"
                              id="client"
                              name="client"
                              className="p-3 rounded my-2  bg-light1 px-4 border-0 "
                              placeholder={intl.formatMessage({
                                id: "Enter Client Name",
                              })}
                              disabled={view || editItem?.id}
                            />
                            <ErrorMessage
                              name="client"
                              component="div"
                              className="text-danger"
                            />
                          </div>
                          <div className="d-flex flex-column col-6">
                            <label
                              htmlFor="project"
                              className=" fw-bold text-dark"
                            >
                              {intl.formatMessage({ id: "PROJECT_NAME" })}{" "}
                              <span className="text-danger">*</span>
                            </label>
                            <Field
                              type="text"
                              id="project"
                              name="project"
                              className="p-3 rounded my-2  bg-light1 px-4 border-0 "
                              placeholder={intl.formatMessage({
                                id: "Enter Project Name",
                              })}
                              disabled={view || editItem?.id}
                            />
                            <ErrorMessage
                              name="project"
                              component="div"
                              className="text-danger"
                            />
                          </div>
                        </div>
                        <div className="row">
                          <div className="d-flex flex-column col-6">
                            <label
                              htmlFor="project-no"
                              className=" fw-bold text-dark"
                            >
                              {intl.formatMessage({ id: "PROJECT_NO" })}{" "}
                              <span className="text-danger">*</span>
                            </label>
                            <Field
                              type="number"
                              id="project-no"
                              name="project-no"
                              className="p-3 rounded my-2  bg-light1 px-4 border-0 "
                              placeholder={intl.formatMessage({
                                id: "Enter Project number",
                              })}
                              disabled={view || editItem?.id}
                            />
                            <ErrorMessage
                              name="project-no"
                              component="div"
                              className="text-danger"
                            />
                          </div>
                          <div className="d-flex flex-column col-6">
                            <label
                              htmlFor="version"
                              className=" fw-bold text-dark"
                            >
                              {intl.formatMessage({ id: "VERSION" })}
                              {/* <span className="text-danger">*</span> */}
                            </label>
                            <Field
                              type="text"
                              id="version"
                              name="version"
                              className="p-3 rounded my-2  bg-light1 px-4 border-0 "
                              placeholder={intl.formatMessage({
                                id: "Enter version",
                              })}
                              disabled={view || editItem?.id}
                            />
                            <ErrorMessage
                              name="version"
                              component="div"
                              className="text-danger"
                            />
                          </div>
                        </div>
                        {/* Original buttons */}
                        <div className="d-flex justify-content-around mb-2">
                          <button
                            className="btn btn-primary btn-sm col-5"
                            onClick={handleAutomatedprocessing}
                            type="button"
                          >
                            {intl.formatMessage({
                              id: "CONFIGURE_EMAIL_PROCESSING",
                            })}
                          </button>
                          <button
                            className="btn btn-primary btn-sm col-5"
                            onClick={handleAutomatedprocessing}
                            type="button"
                          >
                            {intl.formatMessage({
                              id: "CONFIGURE_SECURE_FOLDER",
                            })}
                          </button>
                        </div>
                        <div className="d-flex justify-content-center pb-6">
                          <button
                            className="btn btn-primary btn-sm col-11"
                            onClick={handleAutomatedprocessing}
                            type="button"
                          >
                            {intl.formatMessage({
                              id: "FREQUENCY_ONE_TIME_RECURRING",
                            })}
                          </button>
                        </div>
                      </div>
                    )}
                </div>
              </div>
            </div>

            {/* ----------------------------------------------------------------------4 Save */}

            {!view && (
              <>
                <div className="bg-white  rounded w-100 d-flex justify-content-end p-3 align-item-end ">
                  {/* Submit Button */}
                  <div
                    className="btn btn-secondary mx-5"
                    onClick={() => navigate(-1)}
                  >
                    {intl.formatMessage({ id: "Cancel" })}
                  </div>
                  <button className="btn btn-primary " type="submit">
                    {editItem?.id
                      ? intl.formatMessage({ id: "Save" })
                      : intl.formatMessage({ id: "NEXT" })}
                  </button>
                </div>
              </>
            )}
          </Form>
        </FormikProvider>
      </>
    </>
  );
}
