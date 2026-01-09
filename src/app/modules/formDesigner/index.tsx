import { useMutation } from "@tanstack/react-query";
import { TableGridComponent } from "../../components/TableGrid";
import { Loader } from "../../components/TableGrid/loader";
import { ColumnConfiguration, Props } from "../../components/TableGrid/types";
import { FormProps } from "./types";
import { deleteFormDesigner, useGetAllFormDesign } from "./api";
import dayjs from "dayjs";
import { useCallback, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Row, Table } from "@tanstack/react-table";

import noRecordsImg from "/No Records Found.svg";

import {
  Button,
  ButtonGroup,
  Dropdown,
  Modal,
  OverlayTrigger,
  Tooltip,
} from "react-bootstrap";

import Icons from "/CreateIcon -1.svg";
import CreateIconsWhite from "/Create-white -1.svg";
import importIcon from "../../../../assets/Import 1.svg";
import exportIcon from "../../../../assets/Export-Icon.svg";

import "./formdesign.scss";
import { FormattedMessage, useIntl } from "react-intl";
import { useAuth } from "../auth";
import { TableActions } from "@/app/components/TableGrid/TableActions";
import toast from "react-hot-toast";
// import exportIconsWhite from "/export-white.svg";
import exportIcons from "/exportIcon.svg";
import importIcons from "/importIcon.svg";
import importIconsWhite from "/import white.svg";
import exportIconsWhite from "/export white.svg";
import Papa from "papaparse";
import clsx from "clsx";
import "../../../../public/buttonStyles.css";

import { exportDataList } from "@/app/pages/notification/api";
import { queryClient } from "@/queryClient";
import { AxiosError } from "axios";
import { filterObject } from "@/app/pages/import-export/common/importExportFunction";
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

const FormDesigner = (): JSX.Element => {
  const { currentUser, setIsloader } = useAuth();
  const [isHoveredexport, setIsHoveredexport] = useState(false);
  const [showModalDelete, setShowModalDelete] = useState(false);
  const [deleteSelectedRow, setDeleteSelectedRow] = useState<any>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>();
  const [isHovered, setIsHovered] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const importRef = useRef<HTMLInputElement | null>(null);
  const intl = useIntl();
  const tableRef = useRef<{ table: Table<FormProps> } | null>(null);
  const [isHoveredCreate, setIsHoveredCreate] = useState(false);
  const createUserId = currentUser?.tenantId;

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
            alt="Form deleted"
            style={{ width: "25px", marginLeft: "10px", marginRight: "10px" }}
          />
          Deleted
        </h5>
        <div
          style={{ marginLeft: "45px", marginRight: "10px", color: "#ff4b4b" }}
        >
          {intl.formatMessage({ id: "Form delete successfully" })}
        </div>
      </span>
    </div>
  );

  const { data, isLoading, isError, refetch } =
    useGetAllFormDesign(createUserId);

  const navigate = useNavigate();
  const { mutateAsync: deleteForm } = useMutation({
    mutationKey: ["delete-form"],
    mutationFn: deleteFormDesigner,
    onSettled: () => {
      tableRef.current?.table.resetRowSelection();
    },
  });

  const sampleFun = () => {
    window.open("./sample/formDesigner.csv");
  };

  const handleMouseEnterCreate = () => {
    setIsHoveredCreate(true);
  };

  const handleMouseLeaveCreate = () => {
    setIsHoveredCreate(false);
  };
  const handleMouseEnterExport = () => {
    setIsHoveredexport(true);
  };

  const handleMouseLeaveExport = () => {
    setIsHoveredexport(false);
  };
  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
  };
  const handleCloseModal = () => {
    setShowModalDelete(false);
    setDeleteSelectedRow(null);
  };
  const deleteRow = (id: any) => {
    setShowModalDelete(true);
    setDeleteSelectedRow(id);
  };

  const deleteFormItem = async () => {
    // delete from row for single delete
    if (deleteSelectedRow && !Array.isArray(deleteSelectedRow)) {
      try {
        await deleteForm(deleteSelectedRow);
        toast.custom(<CustomDeleteToast />, {
          duration: 1000, // duration in milliseconds (4000ms = 4 seconds)
        });
        setDeleteSelectedRow(null);
        refetch();
      } catch (error) {
        toast.error(intl.formatMessage({ id: "Something went wrong" }));
        console.error("Delete failed", error);
      }
    } else if (Array.isArray(deleteSelectedRow)) {
      // delete from table header by selecting checkbox for bulk delete
      for (const row of deleteSelectedRow) {
        try {
          const response = await deleteForm(row);
        } catch (error) {
          toast.error(intl.formatMessage({ id: "Something went wrong" }));
          console.error("Delete failed", error);
        }
      }
      refetch();
      setDeleteSelectedRow(null);
      toast.success(
        `${deleteSelectedRow.length} ${intl.formatMessage({ id: "Form  delete successfully" })}`,
      );
    }

    setShowModalDelete(false);
  };

  const onNewForm = useCallback(() => {
    navigate("/setup/form/form-designer/create-form");
  }, [navigate]);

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
      jobName: "exportformDesignerJob",
      tenantId: currentUser?.tenantId,
      templateId: 16,
      fileType: "json",
      calculatorType: "formDesigner",
    };
    let CallData: any = await exportCalculator.mutateAsync(payload);

    let ObjectValue = CallData.map((ele) => {
      const jsonString = ele.metaData;
      const jsonObject = jsonString && JSON.parse(jsonString);
      const formattedText = jsonObject && JSON.stringify(jsonObject);
      return { ...ele, metaData: formattedText ? formattedText : "" };
    });
    let formDesginData = ObjectValue.map(filterObject);
    try {
      const csv = await Papa.unparse(formDesginData);

      var csvData = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      var csvURL = window.URL.createObjectURL(csvData);
      var testLink = document.createElement("a");
      testLink.href = csvURL;
      testLink.setAttribute("test", "test.csv");
      testLink.download =
        "formDesigner_" + new Date(Date.now()).getTime().toString() + ".csv";

      testLink.click();
      setIsloader(false);
      toast.success(intl.formatMessage({ id: "Data Exported Successfully" }));
    } catch (error) {
      setIsloader(false);
      toast.error(intl.formatMessage({ id: "unable to download data" }));
    }
  };
  const onImport = useCallback(() => {
    importRef.current?.click();
  }, []);
  const columnConfig: ColumnConfiguration<FormProps>[] = [
    {
      id: "title",
      title: intl.formatMessage({ id: "TITLE" }),
      render: function (item, items, index, isLoading) {
        if (isLoading) return <Loader />;
        return <span>{item.title}</span>;
      },
      isSearchable: true,
      sort: {
        value: (value) => value.title,
      },
    },
    {
      id: "formCategory",
      title: intl.formatMessage({ id: "form_category" }),
      render: function (item, items, index, isLoading) {
        if (isLoading) return <Loader />;
        return <span>{item.formCategory}</span>;
      },
      isSearchable: true,
      sort: {
        value: (value) => value.formCategory,
      },
    },
    {
      id: "status",
      title: intl.formatMessage({ id: "STATUS" }),

      render: function (item, items, index, isLoading) {
        if (isLoading) return <Loader />;
        return (
          <span
            className={clsx("badge p-4 rounded-2 fw-bold", {
              "badge-light-success": item.status === "Active",
              "badge-light-danger": item.status !== "Active",
            })}
          >
            {item.status || item.formDesignerJson[0]?.status}
          </span>
        );
      },
      sort: {
        value: (value) => value.status,
      },
    },
    {
      id: "createdAt",
      title: intl.formatMessage({ id: "CREATED" }),

      render: function (item, items, index, isLoading) {
        if (isLoading) return <Loader />;
        return (
          <span className="text-capitalize">
            {dayjs(item.created_on ?? new Date()).format("YYYY-MM-DD")}
          </span>
        );
      },
      sort: {
        value: (value) => value.created_on,
      },
    },
    {
      id: "createdBy",
      title: intl.formatMessage({ id: "Created by" }),
      render: function (item, items, index, isLoading) {
        if (isLoading) return <Loader />;
        return <span className="text-capitalize">{item.created_by}</span>;
      },
      sort: {
        value: (value) => value.created_by,
      },
    },
    {
      id: "action",
      title: intl.formatMessage({ id: "ACTIONS" }),

      render: (item, items, index, isLoading) => {
        if (isLoading) return <span>--</span>;
        return (
          <TableActions
            hideOption={false}
            options={[
              {
                title: intl.formatMessage({ id: "EDIT" }),
                onClick: () => onUpdate({ ...item, editMode: true }),
              },
              {
                title: intl.formatMessage({ id: "DELETE" }),

                onClick: async () => {
                  deleteRow(item.id.toString());
                },
              },
            ]}
          />
        );
      },
      size: 200,
    },
  ];

  const onUpdate = useCallback(
    (item: any) => {
      navigate("/setup/form/form-designer/edit-form", { state: item });
    },
    [navigate],
  );

  const onDelete = async (rows: Row<FormProps>[]) => {
    for (const row of rows) {
      await deleteForm(row.original.id);
    }
  };

  const importFileforFormDesigner = () => {};
  const tableProps: Props<FormProps> = {
    items: data?.data ?? [],
    columnConfig,
    isSelectable: true,
    isLoading: isLoading,
    isError: isError,
    isShowReminderButton: false,
    isShowDeleteButton: true,
    isShowShareButton: true,
    // messages: {
    //   error: <FormattedMessage id="ERROR IN LOADING LIST" />,
    //   empty: <FormattedMessage id="NO LIST AVAILABLE" />,
    // },
    messages: {
      error: (
        <>
          <img src={noRecordsImg} alt="Please Add Records To Display Here" />
          <h3> {intl.formatMessage({ id: "No Records Found" })}</h3>
        </>
      ),
      empty: (
        <>
          <img src={noRecordsImg} alt="Please Add Records To Display Here" />
          <h3> {intl.formatMessage({ id: "No Records Found" })}</h3>{" "}
        </>
      ),
    },
    Pagination: true,
    isSearchFilter: true,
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
                <Tooltip id="FormDesignerExportTooltip">
                  {" "}
                  {intl.formatMessage({ id: "Export" })}
                </Tooltip>
              }
            >
              <div >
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
          // <div onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
          //   <Dropdown
          //     as={ButtonGroup}
          //     show={showDropdown}
          //     onMouseEnter={() => setShowDropdown(true)}
          //     onMouseLeave={() => setShowDropdown(false)}
          //   >
          //     <OverlayTrigger
          //       placement="bottom"
          //       overlay={
          //         <Tooltip id="FormDesignerImportTooltip">Import</Tooltip>
          //       }
          //     >
          //       <div className="global-button import-export-button import-export-button-drop">
          //         <img
          //           src={importIconsWhite}
          //           alt="Create Icon"
          //           style={{ height: "24px" }}
          //         />
          //       </div>
          //     </OverlayTrigger>
          //     <Dropdown.Toggle
          //       split
          //       style={{
          //         backgroundColor: "67ADFF",
          //         opacity: "70%",
          //         height: "44px",
          //       }}
          //       id="dropdown-custom-2"
          //       className="p-2 "
          //     ></Dropdown.Toggle>
          //     <Dropdown.Menu>
          //       <Dropdown.Item onClick={sampleFun}>Sample file</Dropdown.Item>
          //       <Dropdown.Item onClick={onImport}>
          //         {" "}
          //         {/* <FormattedMessage id="Import" /> */}
          //       </Dropdown.Item>
          //     </Dropdown.Menu>
          //   </Dropdown>
          //   <input
          //     type="file"
          //     name="importFile"
          //     ref={importRef}
          //     className="d-none"
          //     accept=".csv,.pdf"
          //     multiple={false}
          //     onChange={(event) => {
          //       const files = event.target.files;
          //       if (files?.length === 0) {
          //         toast.error(
          //           <FormattedMessage id="Please select any file." />,
          //         );
          //         return;
          //       }
          //       const file = files?.item(0);
          //       setSelectedFile(file);
          //     }}
          //   />
          // </div>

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
                  {" "}
                  {intl.formatMessage({ id: "IMPORT" })}
                </Tooltip>
              }
            >
              <div>
                <CiImport
                  className="text-primary mx-3"
                  onClick={() => {
                    navigate("/setup/import-export/process?type=import", {
                      state: {
                        resource: "Form Designer",
                        resourceId: 16,
                        service: "formDesigner",
                        type: "formDesigner",
                        sampleFile: "formDesigner",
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
                    resource: "Form Designer",
                    resourceId: 16,
                    service: "formDesigner",
                    type: "formDesigner",
                    sampleFile: "formDesigner",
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
                        resource: "Form Designer",
                        resourceId: 16,
                        service: "formDesigner",
                        type: "formDesigner",
                        sampleFile: "formDesigner",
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
            {/* <OverlayTrigger
              placement="bottom"
              overlay={
                <Tooltip id="FormDesignerAddNewTooltip">
                  {intl.formatMessage({ id: "Create New Form" })}
                </Tooltip>
              }
            > */}
            <div className="global-button add-button" onClick={onNewForm}>
              {/* <img
                  src={CreateIconsWhite}
                  alt="Create Icon"
                  className="mx-3"
                /> */}

              <h5 className="m-0 text-white mx-2">
                <MdAdd className="gap-1 text-white fs-1 m-0 p-0" />
                {intl.formatMessage({ id: "Create New Form" })}
              </h5>
            </div>
            {/* </OverlayTrigger> */}
          </div>
        ),
      },
    ],

    async onDelete(rows) {
      const rowIDs = rows.map((row) => row.original.id);
      deleteRow(rowIDs);
    },
  };
  return (
    <>
      <style> {`.table-responsive {overflow-x: visible;}`} </style>
      <h3>
        <FormattedMessage id="Form Designer" />
      </h3>
      {/* <FormDesignLog /> */}
      <div className="card rounded p-4">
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
            <Button variant="danger" onClick={deleteFormItem}>
              <FormattedMessage id="DELETE" />
            </Button>
            <Button variant="secondary" onClick={handleCloseModal}>
              <FormattedMessage id="CLOSE" />
            </Button>
          </Modal.Footer>
        </Modal>
        <TableGridComponent {...tableProps} ref={tableRef} />
      </div>
    </>
  );
};

export default FormDesigner;
