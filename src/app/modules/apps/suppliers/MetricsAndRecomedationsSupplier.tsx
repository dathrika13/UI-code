import Recommendation from "@/app/pages/recommendations/recommend";
import React, { useEffect, useState } from "react";
import Sustainability from "./sustainability";
import { useExportReport } from "@/app/pages/reports/api/boldReportApi";
import { downloadFile } from "./utils";
import toast from "react-hot-toast";
import { useAuth } from "../../auth";
import { FaLock } from "react-icons/fa";
import { useKpiTableData } from "./api";
import { IoMdArrowRoundBack } from "react-icons/io";
import reports from "/RMI_CMRT_Redwoods.pdf";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import Suppliers from ".";
import MyEngagementCard from "@/app/pages/globalSearchAndAsk/MyEngagementCard";
import RequestList from "@/app/pages/my-request/requestList";
import NewRequest from "@/app/pages/my-request/newRequest";
import DocumentRepository from "../../documentRepository";
import { Button, Dropdown, Modal } from "react-bootstrap";
import dashboardImage from "/dashboard.png";
import { FormattedMessage, useIntl } from "react-intl";
import RequestSummary from "@/app/pages/my-request/RequestSummary";
import { fetchDocument } from "@/app/pages/my-request/api";
const MetricsAndRecomedationsSupplier = ({
  metricsInfo,
  setShowMetrics,
  othersData,
  allResponse,
  dataResponse,
}: {
  dataResponse?: any;
  allResponse?: any;
  metricsInfo?: any;
  setShowMetrics: (value: boolean) => void;
  othersData?: any;
}) => {
  const [activeTab, setActiveTab] = useState("metrics");
  const { currentUser } = useAuth();

  const [metrisDataForRecommondations, setMetrisDataForRecommondations] =
    useState<any>(null);
  const { setIsloader } = useAuth();
  const { mutateAsync: exportReports } = useExportReport();
  const [globalSearchItem, setGlobalSearchItem] = useState<string>("");
  const [selectedName, setSelectedName] = useState<string>(
    window.location.hash === "#/metrics/list"
      ? "Metrics with data"
      : "Key Metrics",
  );
  const intl = useIntl();
  const navigate = useNavigate();
  const params = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const page = searchParams.get("page");
  const updateQueryParam = (searchValue) => {
    const updatedParams = new URLSearchParams(searchParams);
    updatedParams.set("page", searchValue);
    if (searchParams.get("request") && typeof +searchParams.get("request")!!) {
      updatedParams.set("request", "");
    }
    if (searchParams.get("place") === "create-request") {
      updatedParams.set("place", "request");
    }
    setSearchParams(updatedParams);
  };

  const [openModalExport, setOpenModalExport] = useState<boolean>(false);
  const [attachmentsFiles, setAttachmentsFiles] = useState<any>(null);
  const [checkedItems, setCheckedItems] = useState<{ [key: number]: boolean }>(
    {},
  );

  const [mainExportFile, setMainExportFile] = useState<boolean>(true);
  const [requestFlow, setRequestFlow] = useState<boolean>(true);

  useEffect(() => {
    if (searchParams.get("page") === "attach-document") {
      setActiveTab("datahub");
    } else {
      // setActiveTab("metrics")
    }
  }, []);

  const handleCloseModal = () => {
    setOpenModalExport(false);
  };

  // Handle checkbox change
  const handleCheckboxChange = (id: number) => {
    setCheckedItems((prev) => ({
      ...prev,
      [id]: !prev[id], // Toggle the checkbox state
    }));
  };

  const mainExportFileSelect = () => {
    setMainExportFile(!mainExportFile);
  };

  console.log(mainExportFile, "mainExportFile");

  const handleDownload = () => {
    const selectedFiles = attachmentsFiles.filter(
      (item) => checkedItems[item.id],
    );

    if (selectedFiles.length === 0) {
      toast.error("Supported Files are Not selected!");
      setOpenModalExport(false);
    }

    if (mainExportFile) {
      exportCallApi();
      setOpenModalExport(false);
    }

    selectedFiles.forEach((file) => {
      const link = document.createElement("a");
      link.href = file.url;
      link.download = file.name; // Sets the filename
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    });
  };

  async function exportCallApi() {
    const parameters1 = `{'tenantId':['${metricsInfo?.id}'],'requestId':['${
      searchParams.get("request")
        ? searchParams.get("request")
        : metricsInfo?.requestId || ""
    }'],'year':['${searchParams.get("year") ? searchParams.get("year") : metricsInfo?.year || 2025}']}`;
    const parameters2 = `{'tenantId':['${metricsInfo?.id}']}`;
    setIsloader(true);
    const payload = {
      // ReportId: "ae62aedf-4756-40c4-9f18-034abdf298d6",
      ServerPath: `Sample Reports/${metricsInfo?.requestId ? "My Request Sustainability" : searchParams.get("place") || searchParams.get("request") ? "My Request Sustainability" : "Supplier Sustainability Report"}`,
      ExportType: "Pdf",
      FilterParameters: page ? parameters1 : parameters2,
    };
    try {
      const resp = await exportReports(payload);
      if (resp?.data) {
        downloadFile(resp?.data?.FileContent, metricsInfo?.displayName, `.Pdf`);
      }
      setIsloader(false);

      toast.success(
        intl.formatMessage({ id: `Reports Downloaded successfully` }),
      );
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      setIsloader(false);
      toast.error("Something went wrong: " + error.message);
    }
  }

  const {
    data: dataKpi,
    isLoading,
    refetch: refetchKpisData,
  } = useKpiTableData(
    currentUser,
    allResponse,
    metricsInfo?.id,
    searchParams.get("request")
      ? searchParams.get("request")
      : metricsInfo?.requestId,
    searchParams.get("year") ? searchParams.get("year") : metricsInfo?.year,
  );
  console.log(dataKpi, "metricsInfo");

  useEffect(() => {
    if (page === "attach-document") {
      setActiveTab("datahub");
    }
    if (
      page === "attach-document" &&
      searchParams.get("place") == "create-request"
    ) {
      setActiveTab("my-request");
    }
    if (params.place === "request") {
      setSelectedName("Key Metrics");
    }
    if (searchParams.get("request")) {
      setSelectedName("Key Metrics");
      setActiveTab("metrics");
      metricsInfo.year = searchParams.get("year");
      refetchKpisData();
      return;
    } else if (page === "reccomendation") {
      setActiveTab("recommendations");
      setMetrisDataForRecommondations("");
    } else if (page === "suppliers") {
      setActiveTab("suppliers");
    } else if (page === "engagement") {
      setActiveTab("engagement");
      updateQueryParam("customers");
    } else if (page === "Metrics") {
      // setActiveTab("recommendations");
      setSelectedName("All Metrics");
    } else if (
      page === "request" &&
      searchParams.get("place") === "create-request"
    ) {
      setActiveTab("my-request");
    } else if (
      page === "request" &&
      searchParams.get("place") === "show-request-metrics"
    ) {
      setActiveTab("metrics");
    } else if (page === "request") {
      setActiveTab("my-request");
    }
  }, [page, metricsInfo, searchParams]);

  useEffect(() => {
    if (isLoading) {
      setIsloader(true);
    } else {
      setIsloader(false);
    }
  }, [isLoading]);

  const ClcikRecomendation = () => {
    setActiveTab("recommendations");
    setMetrisDataForRecommondations("");
  };

  console.log(metricsInfo, "metricsInfo");

  const datahub = () => {
    setActiveTab("datahub");
    setMetrisDataForRecommondations("documents");
    if (page) {
      navigate("?page=attach-document");
    }
  };

  const handleBack = () => {
    if (page === "Metrics") {
      // setActiveTab("recommendations");
      setSelectedName("Metrics with data");
    }
    setShowMetrics(false);
  };
  const composeFun = () => {
    if (page) {
      navigate("?page=request&place=create-request");
    } else {
      const updatedParams = new URLSearchParams(searchParams);
      updatedParams.set("place", "create-request");
      setSearchParams(updatedParams);
    }
  };
  const reportsExcel = `${process.env.PUBLIC_URL}/SOC_PreScope_Datasheet_Orig.xlsx`;

  const paramsm = new URLSearchParams(window.location.href.split("?")[1]);
  const requestId = paramsm.get("request");

  const exportOpenmodal = async () => {
    setOpenModalExport(true);
    const payload = {
      tenantId: currentUser?.tenantId,
      id: requestId,
    };
    const attachmentsRes = await fetchDocument(payload);
    setAttachmentsFiles(attachmentsRes);
  };

  return (
    <div className="container " key={searchParams.get("place") || "Metrics"}>
      {!allResponse && (
        <div className="row d-flex ">
          {requestFlow && (
            <div className="">
              <div className="fs-1 d-flex justify-content-start align-items-center my-4 gap-2">
                {!page && (
                  <>
                    <div
                      className="d-flex align-items-center justify-content-center "
                      style={{
                        cursor: "pointer",
                        backgroundColor: "#EBEBEB",
                        borderRadius: "50%",
                        width: "30px", // Set a fixed width and height
                        height: "30px",
                        marginRight: "6px",
                      }}
                      onClick={handleBack}
                    >
                      <IoMdArrowRoundBack
                        className="fs-1 mt-1"
                        style={{
                          fontSize: "1.5rem",

                          color: "#59636E", // Optional: Customize the arrow color
                        }}
                      />

                      {/* <span style={{ fontSize: "0.9rem", fontWeight: "bold" }}>Back</span> */}
                    </div>
                    <h1 className="fs-1 font-weight-bold m-0">
                      {metricsInfo?.name}
                    </h1>
                  </>
                )}
                {/* <h2 className="fs-1 mb-1">{metricsInfo?.displayName}</h2> */}
              </div>
              <div className="fs-6 d-flex justify-content-between">
                <div className="p-2 px-4 rounded-pill bg-light-info">
                  <ul className="d-flex nav">
                    {/* <li className="nav-item">
                  <IoArrowBackCircleSharp
                    className="fs-3 my-3 mx-3 "
                    style={{ cursor: "pointer" }}
                    onClick={() => setShowMetrics(false)}
                  />
                  <button
                    className="btn btn-primary btn-sm mx-1"
                    style={{ cursor: "pointer" }}
                    onClick={() => setShowMetrics(false)}
                  >
                    Back
                  </button>
                </li> */}
                    {page && (
                      <li className="nav-item">
                        {/* <button
                      className={`nav-link font-weight`}
                      style={{
                        color: activeTab !== "dashboard" ? "#3e97ff" : "white",
                        borderColor: activeTab !== "dashboard" ? "#3e97ff" : "",
                        borderBottom: activeTab !== "dashboard" ? "0px" : "",
                        width: activeTab !== "dashboard" ? "110px" : "110px",
                        background: activeTab !== "dashboard" ? "" : "#3e97ff",
                        borderRadius:
                          activeTab == "dashboard" ? "0px 0px 20px 0px" : "",
                      }}
                      onClick={() => {
                        updateQueryParam("customers");
                        setActiveTab("dashboard");
                      }}
                    >
                      Dashboard
                    </button> */}
                        <button
                          className="nav-link font-weight"
                          style={{
                            color:
                              activeTab !== "summary" ? "#3e97ff" : "white",
                            background:
                              activeTab === "summary" ? "#3e97ff" : "",
                            borderRadius: activeTab === "summary" ? "20px" : "",
                          }}
                          onClick={() => setActiveTab("summary")}
                        >
                          {intl.formatMessage({ id: "Summary" })}
                        </button>
                      </li>
                    )}
                    {/* {page && (
                  <li className="nav-item">
                    <button
                      className={`nav-link font-weight`}
                      style={{
                        color: activeTab !== "engagement" ? "#3e97ff" : "white",
                        borderColor:
                          activeTab !== "engagement" ? "#3e97ff" : "",
                        borderBottom: activeTab !== "engagement" ? "0px" : "",
                        width: activeTab !== "engagement" ? "110px" : "110px",
                        background: activeTab !== "engagement" ? "" : "#3e97ff",
                        borderRadius:
                          activeTab == "engagement" ? "0px 0px 20px 0px" : "",
                      }}
                      onClick={() => {
                        updateQueryParam("customers");
                        setActiveTab("engagement");
                      }}
                    >
                      Engagement
                    </button>
                  </li>
                )} */}
                    {page && (
                      <li className="nav-item">
                        <button
                          className={`nav-link font-weight`}
                          style={{
                            color:
                              activeTab !== "my-request" &&
                              activeTab !== "metrics" &&
                              activeTab !== "recommendations" &&
                              !(
                                searchParams.get("year") &&
                                searchParams.get("request")
                              )
                                ? "#3e97ff"
                                : "white",
                            borderColor:
                              activeTab !== "my-request" &&
                              activeTab !== "metrics" &&
                              activeTab !== "recommendations" &&
                              !(
                                searchParams.get("year") &&
                                searchParams.get("request")
                              )
                                ? "#3e97ff"
                                : "",
                            borderBottom:
                              activeTab !== "my-request" &&
                              activeTab !== "metrics" &&
                              activeTab !== "recommendations" &&
                              !(
                                searchParams.get("year") &&
                                searchParams.get("request")
                              )
                                ? "0px"
                                : "",
                            width:
                              activeTab !== "my-request" ? "110px" : "110px",
                            background:
                              activeTab !== "my-request" &&
                              activeTab !== "metrics" &&
                              activeTab !== "recommendations" &&
                              !(
                                searchParams.get("year") &&
                                searchParams.get("request")
                              )
                                ? ""
                                : "#3e97ff",
                            borderRadius:
                              activeTab == "my-request" ||
                              (searchParams.get("year") &&
                                searchParams.get("request"))
                                ? "20px "
                                : "",
                          }}
                          onClick={() => {
                            // updateQueryParam("request");
                            navigate("?page=request");
                            setActiveTab("my-request");
                          }}
                        >
                          {intl.formatMessage({ id: "MENU.AUTOFILL" })}
                        </button>
                      </li>
                    )}
                    {/* {page && (
                  <li className="nav-item">
                    <button
                      className={`nav-link font-weight`}
                      style={{
                        color: activeTab !== "suppliers" ? "#3e97ff" : "white",
                        borderColor: activeTab !== "suppliers" ? "#3e97ff" : "",
                        borderBottom: activeTab !== "suppliers" ? "0px" : "",
                        width: activeTab !== "suppliers" ? "110px" : "110px",
                        background: activeTab !== "suppliers" ? "" : "#3e97ff",
                        borderRadius:
                          activeTab == "suppliers" ? "0px 0px 20px 0px" : "",
                      }}
                      onClick={() => {
                        updateQueryParam("suppliers");
                        setActiveTab("suppliers");
                      }}
                    >
                      Supplier
                    </button>
                  </li>
                )} */}
                    {!page && (
                      <li className="nav-item">
                        <button
                          className={`nav-link font-weight`}
                          style={{
                            color:
                              activeTab !== "metrics" ? "#3e97ff" : "white",
                            borderColor:
                              activeTab !== "metrics" ? "#3e97ff" : "",
                            borderBottom: activeTab !== "metrics" ? "0px" : "",
                            width: activeTab !== "metrics" ? "110px" : "110px",
                            background:
                              activeTab !== "metrics" ? "" : "#3e97ff",

                            borderRadius: activeTab == "metrics" ? "20px" : "",
                          }}
                          onClick={() => setActiveTab("metrics")}
                        >
                          {/* Metrics */}
                          {intl.formatMessage({ id: "RESPONSES" })}
                        </button>
                      </li>
                    )}
                    {/* {!page && (
                    <li className="nav-item">
                      <button
                        className={`nav-link`}
                        style={{
                          color:
                            activeTab !== "recommendations"
                              ? "#3e97ff"
                              : "white",
                          borderColor:
                            activeTab !== "recommendations" ? "#3e97ff" : "",
                          borderBottom:
                            activeTab !== "recommendations" ? "0px" : "",
                          width:
                            activeTab !== "recommendations" ? "170px" : "170px",
                          background:
                            activeTab !== "recommendations" ? "" : " #3e97ff",

                          borderRadius:
                            activeTab == "recommendations"
                              ? "20px"
                              : "#3e97ff",
                        }}
                        onClick={ClcikRecomendation}
                      >
                        AI Recommendations
                      </button>
                    </li>
                  )} */}
                    {/* <li className="nav-item">
                  <button
                    className={`nav-link`}
                    onClick={() => setActiveTab("AI Insights")}
                    disabled={true}
                  >
                    AI Insights <FaLock />
                  </button>
                </li> */}

                    <li className="nav-item">
                      <button
                        className={`nav-link`}
                        style={{
                          color: activeTab !== "datahub" ? "#3e97ff" : "white",
                          borderColor: activeTab !== "datahub" ? "#3e97ff" : "",
                          borderBottom: activeTab !== "datahub" ? "0px" : "",
                          width: activeTab !== "datahub" ? "120px" : "120px",
                          background: activeTab !== "datahub" ? "" : " #3e97ff",

                          borderRadius:
                            activeTab == "datahub" ? "20px" : "#3e97ff",
                        }}
                        onClick={datahub}
                      >
                        {intl.formatMessage({ id: "Repository" })}
                      </button>
                    </li>
                  </ul>
                </div>
                <div className="d-flex flex-end gap-1">
                  {page && !searchParams.get("place") && (
                    <div>
                      <Button
                        className="btn btn-success btn-sm fs-6 cursor-pointer px-2"
                        onClick={composeFun}
                      >
                        + <FormattedMessage id="NEW_REQUEST" />
                      </Button>
                    </div>
                  )}

                  {requestId !== null && (
                    <Dropdown>
                      <Dropdown.Toggle
                        variant="success"
                        className="btn btn-success btn-sm px-4"
                        id="dropdown-basic"
                        style={{ fontSize: "14px" }}
                      >
                        {intl.formatMessage({ id: "Export" })}
                      </Dropdown.Toggle>
                      <Dropdown.Menu>
                        {/* <Dropdown.Item onClick={exportOpenmodal} eventKey="PDF">
                        PDF
                      </Dropdown.Item> */}
                        <Dropdown.Item onClick={exportCallApi} eventKey="PDF">
                          {intl.formatMessage({ id: "PDF" })}
                        </Dropdown.Item>
                        {/* <Dropdown.Item onClick={exportCallApi} eventKey="Word">
                        Word
                      </Dropdown.Item>
                      <Dropdown.Item
                        onClick={() =>
                          handleDownloadExcel(
                            "Sustainability_Questionnaire_Redwoods.xlsx",
                          )
                        }
                        eventKey="Excel"
                      >
                        Excel
                      </Dropdown.Item> */}
                      </Dropdown.Menu>
                    </Dropdown>
                  )}
                  {!page && (
                    <Dropdown>
                      <Dropdown.Toggle
                        variant="success"
                        className="btn btn-success btn-sm px-4"
                        id="dropdown-basic"
                        style={{ fontSize: "14px" }}
                      >
                        {intl.formatMessage({ id: "Export" })}
                      </Dropdown.Toggle>
                      <Dropdown.Menu>
                        <Dropdown.Item onClick={exportCallApi} eventKey="PDF">
                          {intl.formatMessage({ id: "PDF" })}
                        </Dropdown.Item>
                        {/* <Dropdown.Item onClick={exportCallApi} eventKey="Word">
                        Word
                      </Dropdown.Item>
                      <Dropdown.Item
                        onClick={() =>
                          handleDownloadExcel(
                            "Sustainability_Questionnaire_Redwoods.xlsx",
                          )
                        }
                        eventKey="Excel"
                      >
                        Excel
                      </Dropdown.Item> */}
                      </Dropdown.Menu>
                    </Dropdown>
                  )}
                </div>
              </div>
            </div>
          )}

          <div></div>
        </div>
      )}
      {window.location.hash !== "#/metrics/list" && <hr className="mt-0" />}
      {activeTab === "metrics" && (
        <div
          className="tab-pane fade show active "
          key={
            (dataKpi as any)?.totalCount +
            metricsInfo?.id +
            (metricsInfo?.requestId ?? "")
          }
        >
          <Sustainability
            allResponse={allResponse}
            selectedName={selectedName}
            setSelectedName={setSelectedName}
            dataKpi={dataKpi || dataResponse}
            globalSearchItem={globalSearchItem}
            setGlobalSearchItem={setGlobalSearchItem}
            metricsInfo={metricsInfo}
            setActiveTab={setActiveTab}
            setMetrisDataForRecommondations={setMetrisDataForRecommondations}
            refetchKpisData={refetchKpisData}
          />
        </div>
      )}
      {activeTab === "recommendations" && (
        <div className="tab-pane fade show active">
          <Recommendation
            selectedName={selectedName}
            dataKpi={dataKpi}
            matrics={"matricsValue"}
            globalSearchItem={globalSearchItem}
            metricsInfo={metricsInfo}
            metrisDataForRecommondations={metrisDataForRecommondations}
          />
        </div>
      )}
      {activeTab === "suppliers" && <Suppliers />}
      {activeTab === "engagement" && (
        <MyEngagementCard setActiveTab={setActiveTab} />
      )}
      <div className="mt-5">
        {activeTab === "my-request" &&
          searchParams.get("place") === "create-request" &&
          !metricsInfo?.requestId && (
            <NewRequest setRequestFlow={setRequestFlow} />
          )}
      </div>

      <div className="mt-5">
        {activeTab === "my-request" &&
          searchParams.get("place") === "create-request" &&
          page === "attach-document" &&
          !metricsInfo?.requestId && (
            <NewRequest setRequestFlow={setRequestFlow} />
          )}
      </div>
      {activeTab === "my-request" &&
        searchParams.get("place") !== "create-request" &&
        searchParams.get("place") !== "show-request-metrics" && <RequestList />}

      {/* {activeTab === "datahub" && <DocumentRepository modalsOpen={true} />} */}
      {activeTab === "datahub" && (
        <DocumentRepository metricsInfo={metricsInfo} />
      )}

      {activeTab === "dashboard" && (
        <div
          style={{
            overflowY: "auto",
            maxHeight: "100vh",
            display: "flex",
            justifyContent: "center",
          }}
        >
          <img
            src={dashboardImage}
            alt="dashboard"
            style={{ maxWidth: "100%", height: "auto" }}
          />
        </div>
      )}
      {activeTab === "summary" && (
        <div className="p-3">
          <RequestSummary />
        </div>
      )}

      <Modal show={openModalExport} onHide={handleCloseModal}>
        <Modal.Header closeButton>
          <Modal.Title>
            {" "}
            <FormattedMessage id="Export" />
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div>
            <div className="d-flex gap-4 justify-content-start fs-1 align-items-center m-0 ">
              <input
                type="checkbox"
                defaultChecked
                onChange={mainExportFileSelect}
              />
              <h2 className="m-0">{metricsInfo?.displayName}</h2>
            </div>

            {attachmentsFiles?.map((item: any) => {
              return (
                <div key={item?.id}>
                  {item.keywords === "S" && (
                    <div className="d-flex gap-4 justify-content-start fs-1 align-items-center m-0 ">
                      <input
                        type="checkbox"
                        checked={!!checkedItems[item.id]}
                        onChange={() => handleCheckboxChange(item.id)}
                      />
                      <h2 className="m-0">{item?.name}</h2>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="primary" onClick={handleDownload}>
            <FormattedMessage id="Download" />
          </Button>
          <Button variant="secondary" onClick={handleCloseModal}>
            <FormattedMessage id="CLOSE" />
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default MetricsAndRecomedationsSupplier;

function handleDownload(fileUrl, fileName) {
  const link = document.createElement("a");
  link.href = fileUrl;
  link.setAttribute("download", fileName); // Set the download file name
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function handleDownloadExcel(fileName) {
  const fileUrl = `${window.location.origin}/${fileName}`;
  const link = document.createElement("a");
  link.href = fileUrl;
  link.setAttribute("download", fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
