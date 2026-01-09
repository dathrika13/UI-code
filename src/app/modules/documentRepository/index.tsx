import { useMutation, useQuery } from "@tanstack/react-query";
import { TableGridComponent } from "../../components/TableGrid";
import { Loader } from "../../components/TableGrid/loader";
import {
  ColumnConfiguration,
  Props,
  SortDirection,
} from "../../components/TableGrid/types";
import { ShareDocs, UpLoadDocs } from "./headerMenu";
import { DocumentsData } from "./types";
import {
  bulkshare,
  deletefunctionality,
  downloadApiCall,
  fetchDocumentsList,
} from "./api";
import { FailureBanner, SuccessBanner } from "./banner";
import { useEffect, useRef, useState } from "react";
import { EmailModalTemplet } from "./emailModal";
import { TableActions } from "../../components/TableGrid/TableActions";
import DeleteModal from "../../pages/GhgCalculator/GHGTabsComponnet/GHGSubTabs/DeleteModal";
import toast from "react-hot-toast";
import { useAuth } from "../auth";
import { Table } from "@tanstack/react-table";
import dayjs from "dayjs";
import { FormattedMessage, useIntl } from "react-intl";
import { useLocation, useNavigate } from "react-router-dom";
import { Button, Modal } from "react-bootstrap";
import { data } from "@/app/pages/insights/data";
import utc from "dayjs/plugin/utc";
import noRecordsImg from "/No Records Found.svg";
import { SiVowpalwabbit } from "react-icons/si";
import "./dacument.scss";
import { FaFolder } from "react-icons/fa";
import { CiFileOn } from "react-icons/ci";
import { IoArrowBack, IoShareSocial } from "react-icons/io5";
import { CustomDeleteToast } from "./customeDeleteToast";
import { metricTypes } from "../../pages/kpi-metrics/component/metricSchema";
import { IoMdArrowRoundBack } from "react-icons/io";

export const toAbsoluteUrl = (pathname: string) => {
  const baseURL = import.meta.env.BASE_URL;
  let url = pathname;
  if (baseURL === "/") {
    return url;
  }
  return baseURL + url;
};
interface LocationState {
  supplierData: any; // Change `any` to the actual type of `supplierData`
}

dayjs.extend(utc);

const DocumentRepository = ({
  modalsOpen,
  metricsInfo,
}: {
  modalsOpen?: boolean;
  metricsInfo?: any;
}) => {
  const { currentUser } = useAuth();
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [failureMessage, setFailureMessage] = useState<string>("");
  const [showModalDelete, setShowModalDelete] = useState(false);
  const [showModalShare, setShowModalShare] = useState(modalsOpen);
  const [deleteSelectedRow, setDeleteSelectedRow] = useState<any>(null);
  const [shareSelectedRow, setShareSelectedRow] = useState<any>(null);
  const location = useLocation();
  const supplierData = location.state as LocationState;
  console.log(supplierData?.supplierData, "dataSUp");
  console.log(metricsInfo, "metricsInfo");

  const queryParams = new URLSearchParams(location.search);

  const page = queryParams.get("page");

  const deleteItems = async () => {
    if (Array.isArray(deleteSelectedRow)) {
      // delete from table header by selecting checkbox for bulk delete
      try {
        for (const row of deleteSelectedRow) {
          const response = await deleteItem({ id: row });
        }
        toast.success(
          `${deleteSelectedRow.length} ${intl.formatMessage({ id: "delete successfully" })}`,
        );
      } catch (error) {
        toast.error(intl.formatMessage({ id: "Something went wrong" }));
        console.error("Delete failed", error);
      }
      refetch();
      setShowModalDelete(false);
      setDeleteSelectedRow(null);
    }
  };

  const { mutateAsync: deleteItem } = useMutation({
    // mutationKey: ["delete-form"],
    mutationKey: ["delete-items"],
    mutationFn: deletefunctionality,
    onSettled: () => {
      tableRef.current?.table.resetRowSelection();
    },
  });

  const handleCloseModal = () => {
    setShowModalDelete(false);
    setShowModalShare(false);
    setDeleteSelectedRow(null);
    setShareSelectedRow(null);
  };
  const deleteRow = (id: any) => {
    setShowModalDelete(true);
    setDeleteSelectedRow(id);
  };
  const ShareRow = (data: any) => {
    // console.log(data, "sharedata functions----")
    setModalBulkDetails(data);
  };

  const openFolder = (item: DocumentsData) => {
    navigate("/foldersList", { state: item });
    console.log("irsahs", { state: item });
  };

  console.log("page.............", page);

  // let params = {
  //   username: page !== "attach-document" ? currentUser?.userName : "",
  //   tenentId: currentUser?.tenantId,
  //   parentFolder: `${currentUser?.tenantId}/${page === "attach-document" ? "Questionnaire" : "DocumentRepo"}`,
  // };

  let params = {
    username:
      page !== "attach-document"
        ? supplierData?.supplierData === undefined
          ? metricsInfo !== undefined
            ? ""
            : currentUser?.userName
          : ""
        : "",
    tenentId: currentUser?.tenantId,
    parentFolder: `${
      supplierData?.supplierData === undefined
        ? metricsInfo === undefined
          ? currentUser?.tenantId
          : metricsInfo?.id
        : supplierData?.supplierData?.id
    }/${supplierData?.supplierData === undefined ? (page === "attach-document" || metricsInfo !== undefined ? "Questionnaire" : "DocumentRepo") : "Questionnaire"}`,
  };

  const {
    data: documentObj,
    isError,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: [
      "fetch-document-api",
      currentUser?.userName,
      page,
      supplierData?.supplierData,
      metricsInfo,
    ],
    queryFn: () => fetchDocumentsList(params),
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: false,
    retry: false, // Optionally disable retry to avoid multiple calls on failure
  });

  const tableRef = useRef<{ table: Table<DocumentsData> } | null>(null);
  const intl = useIntl();

  const navigate = useNavigate();

  const [modalDetails, setModalDetails] = useState<DocumentsData | null>(null);
  const handleShare = (data: DocumentsData) => {
    setModalDetails(data);
  };
  const [modalBulkDetails, setModalBulkDetails] =
    useState<DocumentsData | null>(null);
  const handleBulkShare = (data: DocumentsData) => {
    // console.log("handlebulkshare function--", data)
    setModalBulkDetails(data);
  };

  const handleDownload = async (item) => {
    if (!item) return;
    const data = {
      documentUrl: item.url,
      fileName: item.fileName,
      fileType: item.fileType,
    };
    try {
      const blobData = await downloadApiCall(data);
      const blob = new Blob([blobData], { type: item.fileType });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.setAttribute("download", `${item.fileName}.${item.fileType}`);

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download failed", error);
      toast.error(intl.formatMessage({ id: "Failed to download file" }));
    }
  };

  const handleDelete = async (item: any) => {
    await deletefunctionality(item);
    toast.custom(<CustomDeleteToast />, {
      duration: 1000, // duration in milliseconds (4000ms = 4 seconds)
    });
    refetch();
    setShowModalDelete(false);
  };

  const columnConfig: ColumnConfiguration<DocumentsData>[] = [
    {
      id: "fileName",
      title: intl.formatMessage({ id: "NAME" }),

      render: function (item: any, items, index, isLoading) {
        if (isLoading) return <Loader />;
        return (
          <>
            {item?.fileType === "folder" ? (
              <div
                className=" d-flex gap-5 linkPointer p-2 rounded "
                onClick={() => openFolder(item)}
              >
                <div className="text-warning">
                  {item.sharedUsers?.length > 0 && (
                    <div className="shareFolder">
                      <IoShareSocial size={18} />
                    </div>
                  )}

                  <div className="background">
                    <div className="file">
                      <div className="page page1">{/* <h4>File</h4> */}</div>
                    </div>
                    {/* <h2>Hover over the folder</h2> */}
                  </div>
                </div>
                <span className="fs-6 fw-normal  ">{item.fileName}</span>
              </div>
            ) : (
              <div className="d-flex ">
                <div className=" ">
                  {/* <h4>File</h4> */}
                  {item.sharedUsers?.length > 0 && (
                    <div className="shareFolder mt-4 mx-4">
                      <IoShareSocial size={15} />
                    </div>
                  )}
                  <CiFileOn style={{ width: "42px", height: "35px" }} />
                </div>
                <div className="fs-6  mt-2 fw-normal text-gray">
                  {item.fileName}
                </div>
              </div>
            )}
          </>
        );
      },
      isSearchable: true,
      sort: {
        value: (value) => value.fileName,
      },
    },
    {
      id: "fileType",
      title: intl.formatMessage({ id: "FILE TYPE" }),

      render: function (item, items, index, isLoading) {
        if (isLoading) return <Loader />;
        return (
          <span className="fs-6 fw-normal text-gray">{item.fileType}</span>
        );
      },
    },
    ...(page !== "attach-document"
      ? [
          {
            id: "description",
            title: intl.formatMessage({ id: "DESCRIPTION" }),

            render: function (item, items, index, isLoading) {
              if (isLoading) return <Loader />;
              return (
                <span className="fs-6 fw-normal text-gray">
                  {item.description}
                </span>
              );
            },
            sort: {
              value: (value) => value.description,
            },
          },
        ]
      : []),
    {
      id: "last_updated_on",
      title: intl.formatMessage({ id: "UPDATED AT" }),

      render: function (item, items, index, isLoading) {
        if (isLoading) return <span>--</span>;
        return (
          <span className="fs-6 fw-normal text-gray">
            {dayjs.utc(item?.last_updated_on).format("YYYY-MM-DD")}
          </span>
        );
      },
      sort: {
        value: (value) => value?.last_updated_on,
      },
    },
    {
      id: "created_on",
      title: intl.formatMessage({ id: "CREATED ON" }),

      render: function (item, items, index, isLoading) {
        if (isLoading) return <Loader />;
        return (
          <span className="fs-6 fw-normal text-gray">
            {dayjs.utc(item?.created_on).format("YYYY-MM-DD")}
          </span>
        );
      },
      sort: {
        value: (value) => value.created_on,
      },
    },
    {
      id: "createdBy",
      title: intl.formatMessage({ id: "UPDATED BY" }),

      render: function (item, items, index, isLoading) {
        if (isLoading) return <Loader />;
        return (
          <span className="fs-6 fw-normal text-gray">
            {item?.last_updated_by}
          </span>
        );
      },
      sort: {
        value: (value) => value.created_by,
      },
    },
    // {
    //   id: "action",
    //   title: intl.formatMessage({ id: "ACTIONS" }),

    //   render: (item, items, index, isLoading, table) => {
    //     if (isLoading) return <span>--</span>;
    //     return (
    //       <TableActions
    //         hideOption={false}
    //         options={
    //           item.fileType === "folder"
    //             ? [
    //               {
    //                 title: intl.formatMessage({ id: "SHARE" }),
    //                 onClick: () => {
    //                   handleShare(item);
    //                 },
    //               },
    //               {
    //                 title: intl.formatMessage({ id: "DELETE" }),

    //                 onClick: () => handleDelete(item),
    //               },
    //             ]
    //             : [
    //               {
    //                 title: intl.formatMessage({ id: "SHARE" }),
    //                 onClick: () => {
    //                   handleShare(item);
    //                 },
    //               },
    //               {
    //                 title: intl.formatMessage({ id: "DOWNLOAD" }),

    //                 onClick: () => {
    //                   handleDownload(item);
    //                 },
    //               },
    //               {
    //                 title: intl.formatMessage({ id: "DELETE" }),

    //                 onClick: () => handleDelete(item),
    //               },
    //             ]
    //         }
    //       />
    //     );
    //   },
    //   size: 200,
    // },
    ...(page !== "attach-document" // Condition to include the "action" object
      ? [
          {
            id: "action",
            title: intl.formatMessage({ id: "ACTIONS" }),

            render: (item, items, index, isLoading, table) => {
              if (isLoading) return <span>--</span>;
              return (
                <TableActions
                  hideOption={false}
                  options={
                    item.fileType === "folder"
                      ? [
                          {
                            title: intl.formatMessage({ id: "SHARE" }),
                            onClick: () => {
                              handleShare(item);
                            },
                          },
                          {
                            title: intl.formatMessage({ id: "DOWNLOAD" }),
                            onClick: () => {
                              handleDownload(item);
                            },
                          },
                          {
                            title: intl.formatMessage({ id: "DELETE" }),
                            onClick: () => handleDelete(item),
                          },
                        ]
                      : [
                          // {
                          //   title: intl.formatMessage({ id: "SHARE" }),
                          //   onClick: () => {
                          //     handleShare(item);
                          //   },
                          // },
                          {
                            title: intl.formatMessage({ id: "DOWNLOAD" }),
                            onClick: () => {
                              handleDownload(item);
                            },
                          },
                          // {
                          //   title: intl.formatMessage({ id: "DELETE" }),
                          //   onClick: () => handleDelete(item),
                          // },
                        ]
                  }
                />
              );
            },
            size: 200,
          },
        ]
      : [
          {
            id: "action",
            title: intl.formatMessage({ id: "ACTIONS" }),

            render: (item, items, index, isLoading, table) => {
              if (isLoading) return <span>--</span>;
              return (
                <TableActions
                  hideOption={false}
                  options={
                    item.fileType === "folder"
                      ? [
                          {
                            title: intl.formatMessage({ id: "SHARE" }),
                            onClick: () => {
                              handleShare(item);
                            },
                          },
                          {
                            title: intl.formatMessage({ id: "DOWNLOAD" }),
                            onClick: () => {
                              handleDownload(item);
                            },
                          },
                          {
                            title: intl.formatMessage({ id: "DELETE" }),
                            onClick: () => handleDelete(item),
                          },
                        ]
                      : [
                          // {
                          //   title: intl.formatMessage({ id: "SHARE" }),
                          //   onClick: () => {
                          //     handleShare(item);
                          //   },
                          // },
                          {
                            title: intl.formatMessage({ id: "DOWNLOAD" }),
                            onClick: () => {
                              handleDownload(item);
                            },
                          },
                          // {
                          //   title: intl.formatMessage({ id: "DELETE" }),
                          //   onClick: () => handleDelete(item),
                          // },
                        ]
                  }
                />
              );
            },
            size: 200,
          },
        ]),
  ];

  useEffect(() => {
    if (successMessage !== "" || failureMessage !== "") {
      setTimeout(() => {
        setSuccessMessage("");
        setFailureMessage("");
      }, 4000);
    }
  }, [successMessage, failureMessage]);

  const foldersLustfunction = () => {
    navigate("/foldersList");
  };

  const tableProps: Props<DocumentsData> = {
    items: documentObj?.data ?? [],
    columnConfig,
    isLoading: isLoading,
    isError: isError,
    isShowDeleteButton: true,
    isShowShareButton: true,
    async onDelete(rows) {
      const rowIDs = rows.map((row) => row.original.id);
      console.log(rowIDs, "delete");
      deleteRow(rowIDs);
    },
    async onShare(rows) {
      // const rowIDs = rows.map((row) => row.original.id);
      const rowIDs = rows.map((row) => row);
      // console.log(rowIDs);
      ShareRow(rowIDs);
    },
    messages: {
      error: (
        <>
          <img src={noRecordsImg} alt="Please Add Records To Display Here" />
          <h3>{intl.formatMessage({ id: "No Records Found" })}</h3>
        </>
      ),
      empty: (
        <>
          <img src={noRecordsImg} alt="Please Add Records To Display Here" />
          <h3>{intl.formatMessage({ id: "No Records Found" })}</h3>
        </>
      ),
    },
    isSearchFilter: true,
    Pagination: true,
    isSelectable: true,
    initialSort: {
      column: "fileName",
      direction: SortDirection.DESC,
    },
    actions: [
      {
        component: (
          <UpLoadDocs
            uploadIdFlag="supplierId"
            metricsInfo={metricsInfo}
            modalsOpen={modalsOpen}
            refetch={refetch}
            supplierData={supplierData}
            parentFolder={`${currentUser?.tenantId}/DocumentRepo`}
          />
        ),
      },

      // {
      //   component: (
      //     <ShareDocs
      //       table={tableRef.current?.table}
      //       setModalDetails={setModalDetails}
      //       modalDetails={modalDetails}
      //     />
      //   ),
      // },
    ],
  };

  return (
    <>
      <style> {`.table-responsive {overflow-x: visible;}`} </style>
      <Modal show={showModalDelete} onHide={handleCloseModal}>
        <Modal.Header closeButton>
          <Modal.Title>
            <FormattedMessage id="Delete ?" />
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div>
            <p>
              {" "}
              <FormattedMessage id="Are you sure you want to delete the selected documents?" />
            </p>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="danger" onClick={deleteItems}>
            <FormattedMessage id="DELETE" />
          </Button>
          <Button variant="secondary" onClick={handleCloseModal}>
            <FormattedMessage id="CLOSE" />
          </Button>
        </Modal.Footer>
      </Modal>
      <div>
        {/* {page === "attach-document" && (
          <button
            className="btn btn-sm btn-primary fs-6"
            style={{
              borderTopRightRadius: "0",
              borderTopLeftRadius: "0",
              borderBottomRightRadius: "25px",
              borderBottomLeftRadius: "0",
            }}
          >
            Data Hub
          </button>
        )} */}
        <div className="d-flex my-1 mx-2">
          {supplierData?.supplierData !== undefined && (
            <>
              <div
                className="d-flex align-items-center justify-content-center"
                style={{
                  cursor: "pointer",
                  backgroundColor: "#EBEBEB",
                  borderRadius: "50%",
                  width: "30px",
                  height: "30px",
                  marginTop: "4px",
                }}
                onClick={() => navigate("/tenant/suppliers")}
              >
                <IoMdArrowRoundBack
                  className="fs-1 mt-1"
                  style={{
                    fontSize: "1.5rem",
                    color: "#59636E",
                  }}
                />
              </div>
            </>
          )}
          <h2 className="ms-3 mt-2">
            {page !== "attach-document" && (
              <FormattedMessage id="Document Repository" />
            )}
          </h2>
        </div>
      </div>

      <div className="card rounded p-4">
        <EmailModalTemplet
          data={modalDetails}
          setData={setModalDetails}
          setSuccessMessage={setSuccessMessage}
          setFailureMessage={setFailureMessage}
        />
        <EmailModalTemplet
          data={modalBulkDetails}
          setData={setModalBulkDetails}
          setSuccessMessage={setSuccessMessage}
          setFailureMessage={setFailureMessage}
        />
        <SuccessBanner
          message={successMessage}
          setMessage={setSuccessMessage}
        />
        <FailureBanner
          message={failureMessage}
          setMessage={setFailureMessage}
        />

        <TableGridComponent<DocumentsData> {...tableProps} ref={tableRef} />
      </div>
    </>
  );
};

export default DocumentRepository;
