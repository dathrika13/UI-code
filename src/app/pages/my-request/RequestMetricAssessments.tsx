import React, { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { RiUploadCloud2Line } from "react-icons/ri";
import { FaFileExcel } from "react-icons/fa";
import { SiGoogledocs } from "react-icons/si";
import { useAuth } from "@/app/modules/auth";
import { uploadDocumentsList } from "@/app/modules/documentRepository/api";
import { useGetKpiList } from "../kpi-metrics/apis/api";
import { FormValues } from "../kpi-metrics/component/metricSchema";
import { useNavigate } from "react-router-dom";
import { useIntl } from "react-intl";

const Qdata = {
  questions: [
    {
      question: "Name of the Company",
      type: "text",
      response: "",
    },
  ],
};
const RequestMetricAssessments = () => {
  const [selectedFile, setSelectedFile] = useState<File | undefined>();
  const [questionData, setQuestionData] = useState<QuestionDataType[]>([]);
  const { currentUser, setIsloader } = useAuth();
  const navigate = useNavigate();
  const intl = useIntl();

  const { data: KPILISTDATA, isLoading } = useGetKpiList(currentUser?.tenantId);
  useEffect(() => {
    setIsloader(isLoading);
  }, [isLoading, setIsloader]);

  const updatedSurveyQuestions = useMemo(() => {
    // filtering uploaded data if question is already in database KPILISTDATA
    //  removing it and also updating all the required key for creating the metrics
    const updatedSurveyQuestions = questionData
      .filter(
        (q: QuestionDataType) =>
          !KPILISTDATA.some((kpi: FormValues) => kpi.kpiName === q.question),
      )
      .map((q: QuestionDataType) => ({
        kpiName: q.question,
        rwKpiUnits: "text",
        kpiType:
          q.type.toLowerCase() === "text"
            ? "7"
            : q.type.toLowerCase() === "boolean"
              ? "8"
              : "99",
        kpiCategory: "soc 2",
        id: null,
        tenantId: currentUser?.tenantId,
        kpiId: null,
        kpiIndicator: null,
        kpiShortName: null,
        tags: null,
        color: null,
        keyMetric: true,
        recommendation: null,
      }));

    console.log(updatedSurveyQuestions);
    return updatedSurveyQuestions;
  }, [questionData]);
  //upload documents after selecting file or dropping file in upload file section
  const fileSaveingFun = async () => {
    setQuestionData(Qdata?.questions);
    return;
    // let usernameLogin = currentUser?.userName.toString()
    //   ? currentUser?.userName.toString()
    //   : new Blob();
    // let folderPath = "Questionnaire";
    // let tid = currentUser?.tenantId.toString()
    //   ? currentUser?.tenantId.toString()
    //   : new Blob();
    // if (selectedFile) {
    //   try {
    //     setIsloader(true);
    //     const data = new FormData();
    //     data.append("file", selectedFile);
    //     data.append("description", selectedFile?.name);
    //     data.append("username", usernameLogin);
    //     data.append("folderPath", folderPath);
    //     data.append("tenantId", tid);
    //     const uploadRes = await uploadDocumentsList(data, folderPath);
    //     console.log("file uploaded", uploadRes);
    //     toast.success("File Uploaded");
    //     setSelectedFile(undefined);
    //     setQuestionData(Qdata?.questions);
    //   } catch {
    //     toast.error("Error happend in Api call");
    //   } finally {
    //     setIsloader(false);
    //   }
    // }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files && e.target.files[0];
    if (!selectedFile || selectedFile.length === 0) {
      toast.error(intl.formatMessage({ id: "Please select any file." }));
      return;
    } else {
      if (
        Filetype(selectedFile) !== "docx" &&
        Filetype(selectedFile) !== "xlsx"
      ) {
        toast.error(
          intl.formatMessage({ id: "Only docs or excel files are allowed" }),
        );
        return;
      }
      setSelectedFile(selectedFile);
      fileSaveingFun();
    }
  };
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const selectedFile = e.dataTransfer.files[0];
    if (!selectedFile || selectedFile.length === 0) {
      console.log(Filetype(selectedFile));
      toast.error(intl.formatMessage({ id: "Please select any file." }));

      return;
    } else {
      if (
        Filetype(selectedFile) !== "docx" &&
        Filetype(selectedFile) !== "xlsx"
      ) {
        toast.error(
          intl.formatMessage({ id: "Only docs or excel files are allowed" }),
        );
        return;
      }
      setSelectedFile(selectedFile);
      fileSaveingFun();
    }
  };
  const handleNext = () => {
    navigate("/my-request/questionnaire-list", {
      state: {
        updatedSurveyQuestions: updatedSurveyQuestions,
        uploadedQuestion: questionData,
        title: selectedFile?.name,
      },
    });
  };
  console.log(selectedFile);
  return (
    <div>
      <div className="col-sm-12 col-md-8 col-lg-8">
        <div className="card p-4 mx-3">
          <div
            className="d-flex flex-column "
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
          >
            {/* Multiple Select Field */}
            <label
              htmlFor="projectTrackerStakeHolders"
              className="fw-bold text-dark"
            >
              {intl.formatMessage({ id: "Upload Questionnaire" })}
            </label>
            <div className="col-12 py-4">
              <input
                name="icon"
                type="file"
                accept="csv/*"
                className=""
                onChange={handleInputChange}
                style={{ display: "none" }}
                id="logo-upload-input"
              />

              {/* Clickable image preview */}
              <label
                htmlFor="logo-upload-input"
                style={{ cursor: "pointer" }}
                className="w-100"
              >
                <div className="logo-preview px-20 py-8">
                  <div className=" d-flex px-15">
                    <div className="default-logo">
                      <RiUploadCloud2Line
                        style={{ width: "40px", height: "40px" }}
                      />
                    </div>
                    <span className="upload-text mt-0">
                      {intl.formatMessage({
                        id: "Upload here the questionnaire you want to complete.",
                      })}

                      <br />
                      {intl.formatMessage({
                        id: "You will be able to download the AI answers at the last step.",
                      })}
                    </span>
                  </div>
                </div>

                {/* <div className="position-relative col-12">
                                      <div className="position-absolute "><div className="btn bg-light-primary " style={{ marginLeft: "0.1vw", marginTop: "-77px", height: "50px" }}></div></div>
                                    </div> */}
              </label>
            </div>
          </div>
        </div>
      </div>
      <div className="text-end mx-3">
        {" "}
        <button
          className="btn btn-primary text-capitalize"
          onClick={handleNext}
        >
          {intl.formatMessage({ id: "Next" })}
        </button>
      </div>
    </div>
  );
};

export default RequestMetricAssessments;

//function to check the required file type before saving to s3 bucket
function Filetype(file: File): string {
  let extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  const mimeType = file.type;

  const fileTypesMap: Record<string, string> = {
    xls: "xlsx", // Normalize older Excel format
    xlsx: "xlsx",
    doc: "docx", // Normalize older Word format
    docx: "docx",
  };

  // Checking MIME type
  if (
    mimeType ===
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  ) {
    extension = "xlsx"; // Modern Excel file
  } else if (mimeType === "application/vnd.ms-excel") {
    extension = "xls"; // Older Excel file
  } else if (
    mimeType ===
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    extension = "docx"; // Modern Word file
  } else if (mimeType === "application/msword") {
    extension = "doc"; // Older Word file
  }

  return fileTypesMap[extension] || extension;
}
