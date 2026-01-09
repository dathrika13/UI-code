import React, { useEffect, useState } from "react";
import { Modal, ProgressBar, Button, Badge } from "react-bootstrap";
import { useLocation } from "react-router-dom";
import { downloadFile } from "./utils";
import { useAuth } from "../../auth";
import { useExportReport } from "@/app/pages/reports/api/boldReportApi";
import toast from "react-hot-toast";
import { useIntl } from "react-intl";

const initialValues = [
  { value: 0, title: "Accessing Document Repository", duration: 200 },
  { value: 0, title: "Running LLM Engine", duration: 400 },
  // { value: 0, title: "Indexing, Chunking and Processing", duration: 10000 },
  { value: 0, title: "Parsing, Chunking, and Vectorizing data", duration: 600 },
  { value: 0, title: "Creating structured data", duration: 1000 },
  { value: 0, title: "Finalizing Dashboards", duration: 2000 },
];
const initialValues2 = [
  { value: 0, title: "Data preparation for the Report", duration: 3000 },
  { value: 0, title: "Select the report template", duration: 4000 },
  // { value: 0, title: "Indexing, Chunking and Processing", duration: 10000 },
  { value: 0, title: "Prepare the report", duration: 3000 },
  { value: 0, title: "Ready to download", duration: 4000 },
];

function DashboardProgressModal({ showModal, handleCloseModal }) {
  const intl = useIntl();
  const [currentBar, setCurrentBar] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const location = useLocation();
  const { currentUser, setIsloader } = useAuth();
  const queryParams = new URLSearchParams(location.search);
  const page = queryParams.get("page");
  const { mutateAsync: exportReports } = useExportReport();

  const [progress, setProgress] = useState(
    page === "reports" ? [...initialValues2] : [...initialValues],
  );
  useEffect(() => {
    if (page === "reports") {
      exportCallApi();
    }
    console.log("reports");
  }, []);

  useEffect(() => {
    if (showModal) {
      const updateProgress = (index) => {
        const currentProgress = progress[index];
        const step = 100 / (currentProgress.duration / 75); // Adjust step based on the specified duration for each bar

        const interval = setInterval(() => {
          setProgress((prevProgress) => {
            const updatedProgress = [...prevProgress];
            const currentBarProgress = updatedProgress[index];

            if (currentBarProgress.value < 100) {
              currentBarProgress.value += step;
              if (currentBarProgress.value > 100) {
                currentBarProgress.value = 100; // Ensure it doesn't exceed 100%
              }
            } else {
              clearInterval(interval); // Stop current interval when progress reaches 100%
              if (index < progress.length - 1) {
                updateProgress(index + 1); // Move to the next progress bar
              } else {
                setIsCompleted(true); // Mark the entire progress as completed
                setCurrentBar(0);
                setProgress(
                  resetprogressBar(
                    page === "reports" ? initialValues2 : initialValues,
                  ),
                );
                handleCloseModal();
              }
            }

            return updatedProgress;
          });
        }, 75); // Update every 75ms
      };

      // Start updating the first progress bar
      updateProgress(0);

      return () => {
        setProgress(
          resetprogressBar(page === "reports" ? initialValues2 : initialValues),
        ); // Reset on component unmount or when modal closes
        setCurrentBar(0);
        setIsCompleted(false);
      };
    } else {
      // Reset progress when modal is closed
      setProgress(
        resetprogressBar(page === "reports" ? initialValues2 : initialValues),
      );
      setCurrentBar(0);
      setIsCompleted(false);
    }
  }, [showModal, currentBar, setProgress, progress.length]);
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

    // setIsloader(true);
    const payload = {
      // ReportId: "ae62aedf-4756-40c4-9f18-034abdf298d6",
      ServerPath: `Sample Reports/TWE Metrics Report v2.0`,
      ExportType: "Pdf",
      FilterParameters: `{'tenantId':['6244']}`,
    };
    try {
      const resp = await exportReports(payload);
      if (resp?.data) {
        downloadFile(resp?.data?.FileContent, "Metric Report", `.Pdf`);
      }
      setIsloader(false);
      toast.success(
        `${row.Name} ${intl.formatMessage({ id: "Reports Downloaded successfully" })}`,
      );
      console.log(row.Id);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      // setIsloader(false);
      toast.error(
        intl.formatMessage({ id: "Something went wrong:" }) + error.message,
      );
    }
  }
  const handleOk = () => {
    setCurrentBar(0);
    setIsCompleted(false);
    setProgress(
      resetprogressBar(page === "reports" ? initialValues2 : initialValues),
    );
    handleCloseModal();
  };

  const variant = ["success", "success", "success", "success", "success"];
  function resetprogressBar(data) {
    return data.map((items) => {
      return { ...items, value: 0 };
    });
  }
  return (
    <Modal
      show={showModal}
      aria-labelledby="contained-modal-title-vcenter"
      centered
    >
      <Modal.Header className="py-2">
        {/* <Modal.Title id="contained-modal-title-vcenter">Analyzing</Modal.Title> */}
      </Modal.Header>
      <Modal.Body className="py-2">
        <div>
          {progress.map((item, index) => (
            <div key={index}>
              <p>{item.title}</p>
              <ProgressBar
                now={item.value}
                label={`${Math.round(item.value)}%`}
                striped
                animated={item.value < 100}
                className="mb-2"
                variant={variant[index]}
              />
            </div>
          ))}
          {isCompleted && (
            <p className="text-center mt-4">
              <Button
                style={{ width: "280px", textAlign: "center" }}
                variant="success"
                onClick={handleOk}
                disabled={!isCompleted}
              >
                {intl.formatMessage({ id: "Analysis completed successfully" })}
              </Button>
            </p>
          )}
          {!isCompleted && (
            <p className="text-center mt-4">
              <Button
                style={{ width: "280px", textAlign: "center" }}
                onClick={handleOk}
                disabled={!isCompleted}
              >
                {intl.formatMessage({ id: "Analysis In Progress" })}
              </Button>
            </p>
          )}
        </div>
      </Modal.Body>
    </Modal>
  );
}

export default React.memo(DashboardProgressModal);
