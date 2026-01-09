import React, { useCallback, useRef } from "react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Modal,
  Button,
  Dropdown,
  OverlayTrigger,
  Tooltip,
  ButtonGroup,
} from "react-bootstrap";
import {
  deleteNotification,
  exportDataList,
  getNotificationsByTenantId,
  getNotificationsExport,
  useImportNotificationTemplate,
} from "../api";
import { TableGridComponent } from "../../../components/TableGrid";

import Icons from "/CreateIcon -1.svg";
import CreateIconsWhite from "/Create-white -1.svg";
import exportIcons from "/exportIcon.svg";
import importIcons from "/Asset 2.svg";
import importIconsWhite from "/import white.svg";
import exportIconsWhite from "/export white.svg";
import "../../../../../public/buttonStyles.css";
import importIcon from "../../../../../assets/Import 1.svg";
import exportIcon from "../../../../../assets/Export-Icon.svg";

import noRecordsImg from "/No Records Found.svg";

import {
  ColumnConfiguration,
  Props,
} from "../../../components/TableGrid/types";
import { useMutation, useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { FormattedMessage, useIntl } from "react-intl";
import { TableActions } from "@/app/components/TableGrid/TableActions";
import { useAuth } from "@/app/modules/auth";

import Papa from "papaparse";
import { queryClient } from "@/queryClient";
import { AxiosError } from "axios";
import { filterObject } from "../../import-export/common/importExportFunction";
import { CiExport, CiImport } from "react-icons/ci";
import { MdAdd } from "react-icons/md";

export const toAbsoluteUrl = (pathname: string) => {
  const baseURL = import.meta.env.BASE_URL;
  let url = pathname;
  if (baseURL === "/") {
    return url;
  }
  return baseURL + url;
};

const NotificationsList = () => {
  const intl = useIntl();
  const navigate = useNavigate();
  const { currentUser, setIsloader } = useAuth();
  const importRef = useRef<HTMLInputElement | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [showModalDelete, setShowModalDelete] = useState(false);
  const [selectedRow, setSelectedRow] = useState<any>(null);
  const [updatedRowData, setUpdatedRowData] = useState(null);
  const [deleteSelectedRow, setDeleteSelectedRow] = useState(null);
  const [selectedFile, setSelectedFile] = useState<File | null>();
  const { mutateAsync: importFile } = useImportNotificationTemplate();
  const [isHovered, setIsHovered] = useState(false);
  const [isHoveredexport, setIsHoveredexport] = useState(false);
  const [isHoveredCreate, setIsHoveredCreate] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  const handleMouseEnterExport = () => {
    setIsHoveredexport(true);
  };

  const handleMouseLeaveExport = () => {
    setIsHoveredexport(false);
  };
  const handleMouseEnterCreate = () => {
    setIsHoveredCreate(true);
  };

  const handleMouseLeaveCreate = () => {
    setIsHoveredCreate(false);
  };

  const { isError, isLoading, data, refetch } = useQuery({
    queryKey: ["get-Notifications-data-bytenantID"],
    queryFn: () => getNotificationsByTenantId(currentUser?.tenantId),
  });
  useEffect(() => {
    if (!selectedFile) return;
    importFile({ file: selectedFile })
      .then(() => {
        toast.success(intl.formatMessage({ id: "File Imported" }));
        refetch();
      })
      .catch((error) => {
        toast.error(error?.response?.data);
      });
  }, [importFile, selectedFile]);

  const viewRow = (newData) => {
    setIsEditMode(true);
    setUpdatedRowData(newData);
    navigate("/setup/notifications/view", {
      state: { updatedRowData: newData, isEditMode: true },
    });
  };

  const composeFun = () => {
    navigate("/setup/notifications/view");
  };
  const upDateRow = (newData) => {
    setUpdatedRowData(newData);
    navigate("/setup/notifications/edit", {
      state: { updatedRowData: newData, oneState: true },
    });
  };

  useEffect(() => {
    const beforeUnloadHandler = () => {
      window.history.replaceState(null, "");
    };
    window.addEventListener("beforeunload", beforeUnloadHandler);
    return () => {
      window.removeEventListener("beforeunload", beforeUnloadHandler);
    };
  }, []);

  const deleteRow = (id: any) => {
    setShowModalDelete(true);
    setDeleteSelectedRow(id);
  };

  const CustomDeleteToast = () => (
    <div style={{ display: "flex" }}>
      <span
        className="card shadow-md px-3 pt-2 d-flex justify-content-between shadoweffect"
        style={{
          marginLeft: "10px",
          marginRight: "10px",
          backgroundColor: "#FFF5F8",
          padding: "10px",
          display: "inline-block",
          width: "300px",
          height: "80px",
        }}
      >
        <h5 style={{ color: "#ff4b4b" }} className="mb-1">
          <img
            src={toAbsoluteUrl("/DeleteImage.svg")}
            alt="Notification Deleted"
            style={{ width: "25px", marginLeft: "10px", marginRight: "10px" }}
          />
          Deleted
        </h5>
        <div
          style={{ marginLeft: "45px", marginRight: "10px", color: "#ff4b4b" }}
        >
          {intl.formatMessage({ id: "Notification deleted successfully" })}
        </div>
      </span>
    </div>
  );

  const deleteNotificationFun = async () => {
    try {
      await deleteNotification(deleteSelectedRow, currentUser?.tenantId);
      toast.custom(<CustomDeleteToast />, {
        duration: 1000, // duration in milliseconds (4000ms = 4 seconds)
      });
      refetch();
    } catch (error: any) {
      toast.error(error?.message);
    }

    setShowModal(false);
    setShowModalDelete(false);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setShowModalDelete(false);
    setSelectedRow(null);
  };

  const columnConfig: ColumnConfiguration<INotification>[] = [
    {
      id: "notificationName",
      title: intl.formatMessage({ id: "NOTIFICATION NAME" }),
      render: function (item, items, index, isLoading) {
        if (isLoading) return <span>--</span>;
        return (
          <span className="fs-6 fw-normal text-gray">
            {item.notificationName}
          </span>
        );
      },

      size: 200,

      isSearchable: true,
      sort: {
        value: (value) => value.notificationName,
      },
    },
    // {
    //   id: "tenantId",
    //   title: intl.formatMessage({ id: "Tenant Id" }),
    //   render: function (item, items, index, isLoading) {
    //     if (isLoading) return <span>--</span>;
    //     return (
    //       <span className="fs-6 fw-normal text-gray">{item.tenantId}</span>
    //     );
    //   },
    //   size: 300,
    //   isSearchable: true,
    //   sort: {
    //     value: (value) => value.notificationName,
    //   },
    // },
    {
      id: "recipients",
      title: intl.formatMessage({ id: "TO" }),
      render: function (item, items, index, isLoading) {
        if (isLoading) return <span>--</span>;
        return (
          <span className="fs-6 fw-normal text-gray">{item.recipients}</span>
        );
      },
      size: 200,
      isSearchable: true,
    },
    {
      id: "cc",
      title: intl.formatMessage({ id: "CC" }),
      render: function (item, items, index, isLoading) {
        if (isLoading) return <span>--</span>;
        if (!item.cc) {
          return <span>--</span>;
        }
        return <span className="fs-6 fw-normal text-gray">{item.cc}</span>;
      },
      size: 200,
      isSearchable: true,
    },
    {
      id: "bcc",
      title: intl.formatMessage({ id: "BCC" }),
      render: function (item, items, index, isLoading) {
        if (isLoading) return <span>--</span>;
        if (!item.bcc) {
          return <span>--</span>;
        }
        return <span className="fs-6 fw-normal text-gray">{item.bcc}</span>;
      },
      size: 200,
      isSearchable: true,
    },
    {
      id: "notificationType",
      title: intl.formatMessage({ id: "NOTIFICATION TYPE" }),
      render: (item, items, index, isLoading) => {
        if (isLoading) return <span>--</span>;
        if (!item.notificationType) {
          item.notificationType = "";
        }
        return (
          <span className="fs-6 fw-normal text-gray">
            {item.notificationType}
          </span>
        );
      },
      size: 300,
      isSearchable: true,
    },
    {
      id: "action",
      title: intl.formatMessage({ id: "ACTIONS" }),
      render: (item, items, index, isLoading, table) => {
        if (isLoading) return <span>--</span>;
        return (
          <TableActions
            hideOption={false}
            options={[
              ...(item.tenantId == currentUser?.tenantId.toString()
                ? [
                    {
                      title: intl.formatMessage({ id: "VIEW" }),
                      onClick: () => {
                        viewRow(item);
                      },
                    },
                    {
                      title: intl.formatMessage({ id: "EDIT" }),
                      onClick: () => {
                        upDateRow(item);
                      },
                    },
                    {
                      title: intl.formatMessage({ id: "DELETE" }),
                      onClick: () => deleteRow(item?.id),
                    },
                  ]
                : [
                    {
                      title: intl.formatMessage({ id: "VIEW" }),

                      onClick: () => {
                        viewRow(item);
                      },
                    },
                  ]),
            ]}
          />
        );
      },
      size: 200,
    },
  ];

  const exportCalculator = useMutation({
    mutationKey: ["Export-calculator-list"],
    mutationFn: exportDataList,
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["expport  Calculator List"],
      });
      // cancel(false);
    },
    onError: (error) => {
      if (error instanceof AxiosError && error.response?.status === 409) {
        toast.error(intl.formatMessage({ id: "Export  Calculator List" }));
        return;
      }
    },
  });

  const onExport = async () => {
    setIsloader(true);

    const payload = {
      calculatorType: "notification",
      jobName: "exportNotification",
      tenantId: currentUser?.tenantId,
      templateId: 1,
      fileType: "json",
    };
    let CallData: any = await exportCalculator.mutateAsync(payload);
    // let ObjectValue = CallData.map((ele) => {
    //   const jsonString = ele.metaData;
    //   const jsonObject = jsonString && JSON.parse(jsonString);
    //   const formattedText = jsonObject && JSON.stringify(ObjectValue);
    //   return { ...ele, metaData: formattedText ? formattedText : "" };
    // });
    let ObjectValue = CallData.map(filterObject);
    try {
      const csv = Papa.unparse(ObjectValue);
      var csvData = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      var csvURL = window.URL.createObjectURL(csvData);

      var testLink = document.createElement("a");
      testLink.href = csvURL;
      testLink.setAttribute("test", "test.csv");
      testLink.download = `${"notification_"}${new Date(Date.now()).getTime().toString()}.csv`;
      testLink.click();

      setIsloader(false);
      toast.success(intl.formatMessage({ id: "Data Exported Successfully" }));
    } catch {
      setIsloader(false);
      toast.error(intl.formatMessage({ id: "Unable to export" }));
    }
  };

  const sampleFun = () => {
    window.open("./sample/notificationTemplates.csv");
  };

  const tableProps: Props<INotification> = {
    items: data || [],
    columnConfig,
    isLoading: isLoading,
    isError: isError,
    isSelectable: true,
    // messages: {
    //   error: <FormattedMessage id="ERROR IN LOADING LIST" />,
    //   empty: <FormattedMessage id="NO LIST AVAILABLE" />,
    // },
    messages: {
      error: (
        <>
          <img src={noRecordsImg} alt="Please Add Records To Display Here" />
          <h3> {intl.formatMessage({ id: "No Records Found " })}</h3>
          <p>
            {intl.formatMessage({ id: "Please Add Records To Display Here" })}
          </p>{" "}
        </>
      ),
      empty: (
        <>
          <img src={noRecordsImg} alt="Please Add Records To Display Here" />
          <h3> {intl.formatMessage({ id: "No Records Found " })}</h3>
          <p>
            {intl.formatMessage({ id: "Please Add Records To Display Here" })}
          </p>{" "}
        </>
      ),
    },
    isSearchFilter: true,
    Pagination: true,
    actions: [
      {
        component: (
          <div
            onMouseEnter={handleMouseEnterExport}
            onMouseLeave={handleMouseLeaveExport}
          >
            {/* <OverlayTrigger
              placement="bottom"
              overlay={
                <Tooltip id="NotificationListExportTooltip">
                  {intl.formatMessage({ id: "Export" })}
                </Tooltip>
              }
            >
              <div onClick={onExport}>
                <CiExport className="text-primary" style={{ fontSize: 30 }} />
              </div>
            </OverlayTrigger> */}
            <div
              className="d-flex align-items-center p-1 mx-1 px-3 mb-2 border border-dark gap-2 cursor-pointer"
              style={{ borderRadius: "4px" }}
              onClick={onExport}
            >
              <img src={exportIcon} alt="" height={23} />
              <p className="m-0 text-dark  py-2 px-2 ">
                {intl.formatMessage({ id: "EXPORT" })}
              </p>
            </div>
          </div>
        ),
      },
      {
        component: (
          <div
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            className="d-flex"
          >
            <input
              type="file"
              name="importFile"
              ref={importRef}
              className="d-none"
              accept=".csv,.pdf"
              multiple={false}
              onChange={(event) => {
                const files = event.target.files;
                if (!files || files.length === 0) {
                  toast.error(
                    intl.formatMessage({ id: "Please select any file." }),
                  );
                  return;
                }
                const file = files.item(0);
                setSelectedFile(file);
              }}
            />
            {/* <OverlayTrigger
              placement="bottom"
              overlay={
                <Tooltip id="NotificationListImportTooltip">
                  {intl.formatMessage({ id: "Import" })}
                </Tooltip>
              }
            >
              <div
              //  className="global-button import-export-button-drop import-export-button"
              >
                <CiImport
                  className="text-primary mx-3"
                  onClick={() => {
                    navigate("/setup/import-export/process?type=import", {
                      state: {
                        resource: "Notification Templates",
                        resourceId: 15,
                        service: "notification",
                        type: "notification",
                        sampleFile: "notificationTemplates",
                      },
                    });
                  }}
                  style={{ fontSize: 30 }}
                />
              </div>
            </OverlayTrigger> */}

            <div
              className="d-flex align-items-center p-1 mx-1 px-3 mb-2 border border-dark gap-2 cursor-pointer"
              style={{ borderRadius: "3px" }}
              onClick={() => {
                navigate("/setup/import-export/process?type=import", {
                  state: {
                    resource: "Notification Templates",
                    resourceId: 15,
                    service: "notification",
                    type: "notification",
                    sampleFile: "notificationTemplates",
                  },
                });
              }}
            >
              <img src={importIcon} alt="" height={23} />
              <p className="m-0 text-dark  py-2 px-2 ">
                {intl.formatMessage({ id: "IMPORT" })}
              </p>
            </div>

            {/* <Dropdown
              as={ButtonGroup}
              show={showDropdown}
              onMouseEnter={() => setShowDropdown(true)}
              onMouseLeave={() => setShowDropdown(false)}
            >
              <Dropdown.Toggle
                split
                style={{
                  backgroundColor: "#67ADFF",
                  opacity: "70%",
                  height: "44px",
                  borderTopRightRadius: "8px ",
                  borderBottomRightRadius: "8px",
                }}
                id="dropdown-custom-2"
                className="drop-down p-2"
              />
              <Dropdown.Menu className="super-colors">
                <Dropdown.Item onClick={sampleFun} eventKey="1">
                  {intl.formatMessage({ id: "Sample file" })}
                </Dropdown.Item>

                <Dropdown.Item
                  onClick={() => {
                    navigate("/setup/import-export/process?type=import", {
                      state: {
                        resource: "Notification Templates",
                        resourceId: 15,
                        service: "notification",
                        type: "notification",
                        sampleFile: "notificationTemplates",
                      },
                    });
                  }}
                  eventKey="2"
                >
                  <FormattedMessage id="Import" />
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown> */}
          </div>
        ),
      },
      {
        component: (
          <div
            onMouseEnter={handleMouseEnterCreate}
            onMouseLeave={handleMouseLeaveCreate}
          >
            <div className="global-button add-button mx-2" onClick={composeFun}>
              {/* <img
                src={CreateIconsWhite}
                alt="Create Icon"
                // alt="Create Icon"
                className="mx-3"
              /> */}
              <h5 className="m-0 text-white">
                <MdAdd className="gap-1 text-white fs-1 m-0 p-0" />
                {intl.formatMessage({ id: "Create Notification" })}
              </h5>
            </div>
          </div>
        ),
      },
    ],
  };

  return (
    <>
      <style> {`.table-responsive {overflow-x: visible;}`} </style>
      <h2>{intl.formatMessage({ id: "Notification List" })}</h2>

      <Modal show={showModalDelete} onHide={handleCloseModal}>
        <Modal.Header closeButton>
          <Modal.Title>
            <FormattedMessage id="DELETE" />
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div>
            <p>
              {" "}
              <FormattedMessage id="Are you sure to delete this Notification ?" />
            </p>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="danger" onClick={deleteNotificationFun}>
            <FormattedMessage id="DELETE" />
          </Button>
          <Button variant="secondary" onClick={handleCloseModal}>
            <FormattedMessage id="CLOSE" />
          </Button>
        </Modal.Footer>
      </Modal>
      <div className="card rounded p-1 mt-2">
        <TableGridComponent {...tableProps} Pagination={true} />
      </div>
    </>
  );
};

export default NotificationsList;
