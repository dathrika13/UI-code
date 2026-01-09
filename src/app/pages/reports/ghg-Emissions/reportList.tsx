import { PageTitle } from "@/_metronic/layout/core";

import { useAuth } from "@/app/modules/auth";
import "./index.css";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useIntl } from "react-intl";
import { useNavigate } from "react-router-dom";
import {
  useDeleteReport,
  useDownloadReport,
  useExportReport,
  useGetBoldReportsByID,
  useGetBoldReportsList,
} from "../api/boldReportApi";
import toast from "react-hot-toast";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import "react-datepicker/dist/react-datepicker.css";
import { setHours, setMinutes } from "date-fns";
import dayjs from "dayjs";
import { ColumnConfiguration } from "@/app/components/TableGrid/types";
import { TableActions } from "@/app/components/TableGrid/TableActions";
import { KTCard } from "@/_metronic/helpers";
import { TableGridComponent } from "@/app/components/TableGrid";
import CreateIconsWhite from "/Create-white.svg";
import "./index.css";
import ReportViewer from "./ReportsViewer";
import DefaultReportViewer from "./defaultReportViewer";
import { MdAdd } from "react-icons/md";
import noRecordsImg from "/No Records Found.svg";
const sampleReportFilePath = "/data/VSME ESRS Report.pdf";

const AUTH_TOKEN = import.meta.env.REACT_APP_API_BOLD_REPORTS_AUTH_TOKEN;
const apiBaseUrl = import.meta.env.REACT_APP_API_URL;
const fileExtension = {
  EXCEL: "xlsx",
  HTML: "html",
  PDF: "pdf",
  WORD: "docx",
  PPT: "pptx",
  CSV: "csv",
  XML: "xml",
};
const sampleReport = {
  Id: "sample-id",
  Name: "VSME ESRS BP Report",
  CategoryName: "SampleReports",
  CreatedByDisplayName: "Admin",
  CreatedDate: dayjs().format("YYYY-MM-DD hh:mm A"),
  filePath: sampleReportFilePath,
};
export const ReportsList = () => {
  const navigate = useNavigate();
  const [isHoveredCreate, setIsHoveredCreate] = useState(false);
  const { setIsloader, currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState("tab1");
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);

  const intl = useIntl();
  const {
    data: boldReportList,
    isLoading,
    refetch,
    isError,
  } = useGetBoldReportsList("Report");

  useEffect(() => {
    setIsloader(isLoading);
  }, [isLoading]);
  const { mutateAsync: deleteReports } = useDeleteReport({
    onSuccess: () => {},
  });
  const { mutateAsync: downloadReports } = useDownloadReport();
  const { mutateAsync: exportReports } = useExportReport();

  // const {data:boldReportsByID} = useGetBoldReportsByID("9c87ed63-7f35-421a-a051-ef4c95a1e3d3")
  //converting from base64 to required file type
  const downloadFile = (fileContent, itemName, extension) => {
    if (itemName === "Sustainability Report") {
      // Download sample report from public folder
      const link = document.createElement("a");
      link.href = sampleReport.filePath;
      link.setAttribute("download", `${itemName}.${extension}`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success(
        `${itemName}  ${intl.formatMessage({ id: "Reports Downloaded successfully" })}`,
      );
      return;
    }
    // Assuming fileContent is base64 encoded
    const byteCharacters = atob(fileContent); // Decode base64
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: "application/octet-stream" });
    const url = URL.createObjectURL(blob);

    // Create a link element
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `${itemName}${extension}`);

    // Append link to the body
    document.body.appendChild(link);

    // Trigger the download by programmatically clicking the link
    link.click();

    // Cleanup
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };
  const accessRestricted = () => {
    toast("Access Restricted", {
      style: {
        textAlign: "center",
        borderRadius: "10px",
        fontSize: "15px",
      },
    });
  };
  async function exportCallApi(row: ReportData, title: string) {
    if (row.Id === "sample-id") {
      const restrictedTitle = ["EXCEL", "XML", "PPT"];
      if (restrictedTitle.includes(title)) {
        toast("Access Restricted", {
          style: {
            textAlign: "center",
            borderRadius: "10px",
            fontSize: "15px",
            color: "red",
          },
        });
        return;
      }
      // Download the uploaded sample report file
      console.log("downloading sample reports");
      const link = document.createElement("a");
      link.href = sampleReportFilePath;
      link.setAttribute("download", `${row.Name}.${fileExtension[title]}`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setIsloader(false);
      toast.success(
        `${row.Name} ${intl.formatMessage({
          id: "Report Downloaded Successfully",
        })} `,
      );
      return;
    }
    const token = currentUser?.boldReportsToken ?? AUTH_TOKEN;
    const payload = {
      ReportId: row.Id,
      ServerPath: `${row.CategoryName}/${row.Name}`,
      ExportType: title,
      FilterParameters: `{'tenantId':['${currentUser?.tenantId}'],'Token':['${currentUser?.token}'],'apiUrl':['${apiBaseUrl}']}`,
    };
    try {
      setIsloader(true);
      const resp = await exportReports(payload);
      if (resp?.data) {
        downloadFile(
          resp?.data?.FileContent,
          row.Name,
          `.${fileExtension[title]}`,
        );
        console.log(resp);
      }
      setIsloader(false);
      toast.success(
        `${row.Name} ${intl.formatMessage({ id: "Reports Downloaded successfully" })}`,
      );
      // refetch()
      console.log(row.Id);
    } catch (error) {
      setIsloader(false);
      toast.error(intl.formatMessage({ id: "Something went wrong" }));
      console.log(error);
    }
  }

  const columnConfig = useMemo(
    (): ColumnConfiguration<ReportData>[] => [
      {
        id: "Name",
        title: intl.formatMessage({ id: "Name" }),

        sort: {
          value: (item) => item.Name,
        },
        render: (item) => item.Name,
        isSearchable: true,
      },
      // {
      //   id: "Description",
      //   title: intl.formatMessage({ id: "Description" }),

      //   render: (item) => {
      //     if (!item) {
      //       return "--";
      //     }
      //     if (!item.Description) {
      //       return <p>--</p>;
      //     }

      //     return item.Description;
      //   },
      //   isSearchable: true,
      // },
      // {
      //   id: "CategoryName",
      //   title: intl.formatMessage({ id: "Category" }),

      //   render: (item) => {
      //     if (!item) {
      //       return "--";
      //     }
      //     if (!item.CategoryName) {
      //       return <p>--</p>;
      //     }

      //     return item.CategoryName;
      //   },
      //   isSearchable: true,
      // },
      {
        id: "CreatedByDisplayName",
        title: intl.formatMessage({ id: "Created By" }),

        render: (item) => {
          if (!item) {
            return "--";
          }
          if (!item.CreatedByDisplayName) {
            return <p>--</p>;
          }

          return item.CreatedByDisplayName;
        },
        isSearchable: true,
      },
      {
        id: "CreatedDate",
        title: intl.formatMessage({ id: "Created On" }),

        render: (item) => {
          if (!item) {
            return "--";
          }
          if (!item.CreatedDate) {
            return <p>--</p>;
          }

          return (
            <span>
              {dayjs(item.CreatedDate, "MM/DD/YYYY hh:mm A").format(
                "YYYY-MM-DD hh:mm A",
              )}
            </span>
          );
        },
        isSearchable: true,
      },
      // {
      //   id: "ModifiedByFullName",
      //   title: intl.formatMessage({ id: "UPDATED BY" }),

      //   render: function (item, items, index, isLoading) {
      //     if (isLoading) return <Loader />;
      //     if (!item?.ModifiedByFullName) {
      //       return "--";
      //     }
      //     if (!item?.ModifiedByFullName) {
      //       return <p>--</p>;
      //     }
      //     return item.ModifiedByFullName;
      //   },
      // },
      {
        id: "action",
        title: intl.formatMessage({ id: "ACTIONS" }),
        size: 70,
        className: "px-0",
        render: (item, items, index, isLoading) => {
          if (isLoading) return <span>--</span>;
          return (
            <TableActions
              hideOption={false}
              options={[
                {
                  title: intl.formatMessage({ id: "View" }),
                  onClick: () => {
                    if (item?.Id === "sample-id") {
                      accessRestricted();
                      return;
                    }
                    navigate(`/reports/view/${item.Name}`, {
                      state: item,
                    });
                  },
                },
                {
                  title: intl.formatMessage({ id: "EDIT" }),
                  onClick: () => {
                    if (item?.Id === "sample-id") {
                      accessRestricted();
                      return;
                    }
                    navigate(`/reports/edit/${item.Name}`, {
                      state: item,
                    });
                  },
                },
                {
                  title: intl.formatMessage({ id: "DELETE" }),
                  disabled: true,
                  onClick: async () => {
                    accessRestricted();
                    // try {
                    //   setIsloader(true);
                    //   await deleteReports(item.Id);
                    //   toast.success(
                    //     `${item.Name} Reports deleted successfully`,
                    //   );
                    //   refetch();
                    //   console.log(item.Id);
                    // } catch (error) {
                    //   toast.error("Something went wrong");
                    //   console.log(error);
                    // } finally {
                    //   setIsloader(false);
                    // }
                  },
                },
                {
                  title: intl.formatMessage({ id: "Schedule" }),

                  onClick: () => {
                    // setShowModal(true);
                    if (item?.Id === "sample-id") {
                      accessRestricted();
                      return;
                    }
                    navigate("/reports/create-schedule", { state: item });
                  },
                },
                {
                  title: intl.formatMessage({ id: "Download" }),

                  onClick: async () => {
                    if (item.Id === "sample-id") {
                      // If the sample report is selected, download the static file
                      const link = document.createElement("a");
                      link.href = sampleReport.filePath; // Use filePath from sample report
                      link.setAttribute(
                        "download",
                        "Sustainability_Report.pdf",
                      );
                      document.body.appendChild(link);
                      link.click();
                      document.body.removeChild(link);
                      toast.success(
                        intl.formatMessage({
                          id: "Sustainability Report Downloaded Successfully",
                        }),
                      );
                      return;
                    }
                    // Regular API-based download for other reports
                    const payload = new FormData();
                    payload.append("ItemId", item.Id);
                    try {
                      setIsloader(true);
                      const resp = await downloadReports(payload);
                      if (resp?.data) {
                        downloadFile(
                          resp?.data?.FileContent,
                          resp?.data?.ItemName,
                          resp?.data?.Extension,
                        );
                      }
                      toast.success(
                        `${item.Name} ${intl.formatMessage({ id: "Reports Downloaded successfully" })}`,
                      );
                    } catch (error) {
                      toast.error(
                        intl.formatMessage({ id: "Something went wrong" }),
                      );
                      console.log(error);
                    } finally {
                      setIsloader(false);
                    }
                  },
                },
              ]}
            />
          );
        },
      },
      {
        id: "export",
        title: intl.formatMessage({ id: "Export" }),
        className: "px-0",
        size: 70,
        render: (item, items, index, isLoading) => {
          if (isLoading) return <span>--</span>;
          return (
            <TableActions
              hideOption={false}
              options={[
                {
                  title: "PDF",
                  onClick: () => {
                    exportCallApi(item, "PDF");
                  },
                },
                {
                  title: "EXCEL",
                  onClick: () => {
                    exportCallApi(item, "EXCEL");
                  },
                },
                // {
                //   title: "CSV",
                //   onClick: () => {
                //     exportCallApi(item, "CSV");
                //   },
                // },
                // {
                //   title: "WORD",
                //   onClick: () => {
                //     exportCallApi(item, "WORD");
                //   },
                // },
                {
                  title: "XBRL",
                  onClick: () => {
                    exportCallApi(item, "XML");
                  },
                },
                {
                  title: "PPT",
                  onClick: () => {
                    exportCallApi(item, "PPT");
                  },
                },
                // {
                //   title: "HTML",
                //   onClick: () => {
                //     exportCallApi(item, "HTML");
                //   },
                // },
              ]}
            />
          );
        },
      },
    ],

    [intl],
  );
  const handleMouseEnterCreate = () => {
    setIsHoveredCreate(true);
  };

  const handleMouseLeaveCreate = () => {
    setIsHoveredCreate(false);
  };
  const tableItems =
    currentUser?.userName === "dvadmin"
      ? [sampleReport]
      : isError
        ? [sampleReport]
        : (boldReportList ?? []);

  const getDefaultReport = useCallback(async () => {
    const payload = {
      ServerPath: `Sample Reports/TWE Metrics Report v2.0`,
      ExportType: "Pdf",
      FilterParameters: `{'tenantId':['${currentUser?.tenantId}']}`,
    };

    try {
      // setIsloader(true);
      const resp = await exportReports(payload);

      if (resp?.data?.FileContent) {
        // Convert Base64 to Blob
        const byteCharacters = atob(resp?.data?.FileContent);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: "application/pdf" });

        // Create Blob URL
        const url = URL.createObjectURL(blob);
        setPdfUrl(url);
        console.log("Generated Blob URL:", url);
      }
    } catch (error) {
      toast.error(intl.formatMessage({ id: "Something went wrong" }));
      console.error(error);
    } finally {
      setIsloader(false);
    }
  }, []);

  // useEffect(() => {
  //   if (!pdfUrl) {
  //     getDefaultReport();
  //   }
  // }, []);
  console.log(isError, "sdsdsd");
  return (
    <>
      <PageTitle>{intl.formatMessage({ id: "Reports" })}</PageTitle>
      <style> {`.table-responsive {overflow-x: visible;}`} </style>
      <KTCard resetSidePaddings={true} className="px-1">
        {/* <div className="d-flex">
          <ul className="nav nav-tabs mb-3">
            <li className="nav-item">
              <button
                className={`nav-link ${activeTab === "tab1" ? "" : "active"}`}
                onClick={() => setActiveTab("tab1")}
              >
                Reports List
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link ${activeTab === "tab2" ? "" : "active"}`}
                onClick={() => setActiveTab("tab2")}
              >
                Default Report
              </button>
            </li>
          </ul>
        </div> */}
        {!isLoading && (
          <div className="tab-content p-3 border rounded">
            {activeTab === "tab1" && (
              <TableGridComponent<ReportData>
                // isLoading={isLoading}
                // isError={isError}
                isError={currentUser?.userName === "dvadmin" ? isError : false}
                items={boldReportList ?? []}
                columnConfig={columnConfig}
                isSelectable={true}
                showDummy
                isSearchFilter={true}
                isShowDeleteButton={false}
                messages={{
                  error: (
                    <>
                      <img
                        src={noRecordsImg}
                        alt="Please Add Records To Display Here"
                      />
                      <h3>{intl.formatMessage({ id: "No Records Found" })}</h3>
                    </>
                  ),
                  empty: (
                    <>
                      <img
                        src={noRecordsImg}
                        alt="Please Add Records To Display Here"
                      />
                      <h3>{intl.formatMessage({ id: "No Records Found" })}</h3>
                    </>
                  ),
                }}
                actions={[
                  {
                    component: (
                      <div
                        style={{ display: "inline-block" }}
                        onMouseEnter={handleMouseEnterCreate}
                        onMouseLeave={handleMouseLeaveCreate}
                      >
                        <div
                          className="btn btn-success"
                          onClick={() => navigate("/reports/design")}
                        >
                          {/* <img
                              src={CreateIconsWhite}
                              alt="Create Icon"
                              className="mx-3"
                            /> */}
                          <h5 className="m-0 text-white mx-2">
                            <MdAdd className="gap-3 mb-1 text-white fs-1 m-0 p-0" />
                            {intl.formatMessage({ id: "New Report" })}
                          </h5>
                        </div>
                      </div>
                    ),
                  },
                ]}
              />
            )}
            {activeTab === "tab2" && <DefaultReportViewer />}
            {/* {activeTab === "tab2" && (
              <ReportViewer
                CategoryName="Sample Reports"
                ReportName={"	Default Sample Report"}
              />
            )} */}
          </div>
        )}
      </KTCard>
    </>
  );
};
