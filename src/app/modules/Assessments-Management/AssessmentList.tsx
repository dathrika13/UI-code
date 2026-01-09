/* eslint-disable jsx-a11y/anchor-is-valid */
import { useCallback, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  useDeleteAssessment,
  useGetAssessmentByTenantId,
} from "./assessments-api/api";
import { useAuth } from "../auth";
import { DataConversion } from "@/app/pages/users-management/components/CreateUser";
import { FormattedMessage, useIntl } from "react-intl";
import toast from "react-hot-toast";
import { Loader } from "@/app/components/Loader";
import { KTCard } from "@/_metronic/helpers";
import { TableGridComponent } from "@/app/components/TableGrid";

import {
  Modal,
  Button,
  Dropdown,
  OverlayTrigger,
  Tooltip,
  ButtonGroup,
} from "react-bootstrap";
import Papa from "papaparse";
import Icons from "/CreateIcon.svg";
import CreateIconsWhite from "/Create-white.svg";
import importIconsWhite from "/import white.svg";
import exportIconsWhite from "/export white.svg";
import exportIcons from "/exportIcon.svg";
import importIcons from "/Asset 2.svg";
import { TableActions } from "@/app/components/TableGrid/TableActions";
import { ColumnConfiguration } from "@/app/components/TableGrid/types";
import { RenderPicture } from "@/app/pages/users-management/components/RenderPicture";
import { PageTitle } from "@/_metronic/layout/core";
import "../../../../public/buttonStyles.css";
import { useMutation } from "@tanstack/react-query";
import { exportDataList } from "@/app/pages/notification/api";
import { queryClient } from "@/queryClient";
import { AxiosError } from "axios";
import { CiExport, CiImport } from "react-icons/ci";
import { useSearchParam } from "react-use";
import { IoArrowBack } from "react-icons/io5";
import ProgressStepper from "@/app/pages/ProgressStepper/ProgressStepper";
import importIcon from "../../../../assets/Import 1.svg";
import exportIcon from "../../../../assets/Export-Icon.svg";
import { MdAdd } from "react-icons/md";
export const toAbsoluteUrl = (pathname: string) => {
  const baseURL = import.meta.env.BASE_URL;
  let url = pathname;
  if (baseURL === "/") {
    return url;
  }
  return baseURL + url;
};

const CAT = {
  "27002": "Electricity",
  "27001": "Carbon Footprint",
};
export const AssessmentList = ({
  AssessmentData,
}: {
  AssessmentData: any[];
}) => {
  const { currentUser, setIsloader } = useAuth();
  const navigate = useNavigate();
  const intl = useIntl();
  const [contextData, setContextData] = useState<any>(null);
  const [showModalDelete, setShowModalDelete] = useState(false);
  const [deleteSelectedRow, setDeleteSelectedRow] = useState(null);
  const [_selectedFile, setSelectedFile] = useState<File | null>();
  const [isHovered, setIsHovered] = useState(false);
  const importRef = useRef<HTMLInputElement | null>(null);
  const [searchParams] = useSearchParams();
  const supplierId = searchParams.get("supplierId");
  const [isHoveredexport, setIsHoveredexport] = useState(false);
  const [isHoveredCreate, setIsHoveredCreate] = useState(false);
  const [isHoveredCreate1, setIsHoveredCreate1] = useState(false);
  const [isHoveredShare, setIsHoveredShare] = useState(false);

  const assessmentRowsIds = (id: any) => {
    console.log(id);
    navigate(
      `/setup/assessments/assign?supplierId=${supplierId}&assId=${id.join(",")}`,
    );
  };

  const onAddNewUser = () => {
    navigate("/setup/assessments/create", { state: currentUser });
  };

  const handleCloseModal = () => {
    setShowModalDelete(false);
  };

  const deleteRow = (id: any) => {
    setShowModalDelete(true);
    setDeleteSelectedRow(id);
  };

  const deleteUserItem = async () => {
    toast.success(intl.formatMessage({ id: "Deleted successfully" }));

    refetch();
    setShowModalDelete(false);
  };
  const [showDropdown, setShowDropdown] = useState(false);
  const handleShareCredentials = (location: string, item?: any) => {};

  const onImport = useCallback(() => {
    importRef.current?.click();
  }, []);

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
      tenantId: currentUser?.tenantId,
      templateId: 1,
      fileType: "json",
      calculatorType: "assessmentdata",
    };

    let CallData: any = await exportCalculator.mutateAsync(payload);

    let ObjectValue = CallData.map((ele) => {
      const jsonString = ele?.assessmentFormRequestDto?.formData
        ? ele?.assessmentFormRequestDto?.formData
        : "";
      const jsonObject = jsonString && JSON.parse(jsonString);

      const formattedText = jsonObject && JSON.stringify(jsonObject);
      return {
        category: ele.category,
        name: ele.name,
        status: ele.status,
        formData: formattedText?.length > 0 ? formattedText : "",
      };
    });
    try {
      const csv = await Papa.unparse(ObjectValue);
      var csvData = new Blob([csv], { type: "text/csv;charset=utf-8;" });

      var csvURL = window.URL.createObjectURL(csvData);

      var testLink = document.createElement("a");
      testLink.href = csvURL;
      testLink.setAttribute("test", "test.csv");
      testLink.download =
        "assessmentdata_" + new Date(Date.now()).getTime().toString() + ".csv";
      testLink.click();
      setIsloader(false);
      toast.success(intl.formatMessage({ id: "Data Exported Successfully" }));
    } catch (error) {
      setIsloader(false);
      toast.error(intl.formatMessage({ id: "unable to download data" }));
    }
  };

  const { data, isLoading, isError, refetch } = useGetAssessmentByTenantId(
    currentUser?.tenantId,
  );

  const { mutateAsync: deleteAssessment } = useDeleteAssessment({
    onSuccess: () => {
      refetch();
      toast.custom(<CustomDeleteToast />, {
        duration: 1000, // duration in milliseconds (1000ms = 1 second)
      });
      setShowModalDelete(false);
    },
  });

  const Assign = (item: any) => {
    if (supplierId) {
      navigate(`/setup/assessments/assign?supplierId=${supplierId}`, {
        state: item,
      });
    } else {
      navigate("/setup/assessments/assign", { state: item });
    }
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
  const handleMouseEnterCreate1 = () => {
    setIsHoveredCreate1(true);
  };

  const handleMouseLeaveCreate1 = () => {
    setIsHoveredCreate1(false);
  };
  const handleMouseEnterShare = () => {
    setIsHoveredShare(true);
  };

  const handleMouseLeaveShare = () => {
    setIsHoveredShare(false);
  };
  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 5 });

  const CustomDeleteToast = () => (
    <div style={{ display: "flex" }}>
      <span
        style={{
          marginLeft: "10px",
          marginRight: "10px",
          backgroundColor: "#FFF5F8",
          padding: "10px",
          display: "inline-block",
          width: "400px",
          height: "80px",
        }}
      >
        <h5 style={{ color: "#ff4b4b" }} className="mb-1">
          <img
            src={toAbsoluteUrl("/DeleteImage.svg")}
            alt="Assessment Deleted"
            style={{ width: "25px", marginLeft: "10px", marginRight: "10px" }}
          />

          {intl.formatMessage({ id: "Deleted" })}
        </h5>
        <div
          style={{ marginLeft: "45px", marginRight: "10px", color: "#ff4b4b" }}
        >
          {intl.formatMessage({ id: "This assessment deleted successfully" })}
        </div>
      </span>
    </div>
  );
  const columnConfig = useMemo(
    (): ColumnConfiguration<any>[] => [
      {
        id: "Title",
        title: intl.formatMessage({ id: "Title" }),

        render: (item) => {
          if (!item) {
            return "--";
          }
          if (!item.name) {
            return <p>--</p>;
          }
          // to={`/setup/assessments/${item.id}`}
          return (
            <span
              className="text-primary cursor-pointer"
              onClick={() => {
                navigate(`/setup/assessments/${item.id}`, { state: item });
              }}
            >
              {item.name}
            </span>
          );
        },
        isSearchable: true,
        sort: {
          value: (item) => item.name,
        },
      },
      {
        id: "category",
        title: intl.formatMessage({ id: "Category" }),
        render: (item, items, index, isLoading) => {
          if (isLoading) return <span>--</span>;
          if (!item || !item?.category) return <span>--</span>;
          return <span>{item.category}</span>;
        },
        isSearchable: true,
        sort: {
          value: (item) => item.category,
        },
      },
      {
        id: "Created",
        title: intl.formatMessage({ id: "Created" }),

        render: (item) => {
          if (!DataConversion(item.created_on)) {
            return "--";
          }
          if (!DataConversion(item.created_on)) {
            return <p>--</p>;
          }

          return DataConversion(item.created_on);
        },
        isSearchable: true,
        sort: {
          value: (item) => item.created_on,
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
                  title: intl.formatMessage({ id: "Assign" }),

                  onClick: () => {
                    Assign(item);
                  },
                },
                // {
                //   title: intl.formatMessage({ id: "Resend" }),
                //   onClick: () => { },
                // },

                {
                  title: intl.formatMessage({ id: "Delete" }),
                  onClick: () => {
                    deleteAssessment(item.id);
                  },
                },
              ]}
            />
          );
        },
        size: 200,
      },
    ],
    [intl],
  );

  const sampleFun = () => {
    window.open("./sample/assessments.csv");
  };

  console.log(window.location?.hash, "hi");

  return (
    <>
      <style> {`.table-responsive {overflow-x: visible;}`} </style>
      <Modal show={showModalDelete} onHide={handleCloseModal}>
        <Modal.Header closeButton>
          <Modal.Title>
            <FormattedMessage id="DELETE" />
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div>
            <p>
              <FormattedMessage id="Are you sure to delete it ?" />
            </p>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="danger" onClick={deleteUserItem}>
            <FormattedMessage id="DELETE" />
          </Button>
          <Button variant="secondary" onClick={handleCloseModal}>
            <FormattedMessage id="CLOSE" />
          </Button>
        </Modal.Footer>
      </Modal>
      <PageTitle>{intl.formatMessage({ id: "Assessments" })}</PageTitle>
      <div className="d-flex my-1 gap-3 justify-content-start align-items-center mx-4">
        <IoArrowBack
          className="fs-1 mt-1 cursor-pointer"
          onClick={() => navigate("/tenant/suppliers")}
        />
        <h3 className="m-0">{intl.formatMessage({ id: "Assessments" })}</h3>
      </div>
      <div className="mb-6">
        {window.location?.hash === "#/setup/assessments/list" ? (
          <></>
        ) : (
          <>
            <ProgressStepper suppliersSelected={"suppliersSelected"} />
          </>
        )}
      </div>
      <KTCard>
        <TableGridComponent<any>
          isLoading={isLoading}
          isError={isError}
          items={data?.data ?? []}
          columnConfig={columnConfig}
          isSelectable={true}
          isShowDeleteButton={false}
          isShowShareButton={false}
          //   async onDelete= (rows) => {
          //     const rowIDs = rows.map((row) => row.original.id);
          // console.log(rowIDs, "delete");
          // deleteRow(rowIDs);
          //   }
          onDelete={(rows) => {
            const rowIDs = rows.map((row) => row.original.id);
            deleteRow(rowIDs);
          }}
          onNewAssessment={(rows) => {
            const rowIDs = rows.map((row) => row.original.id);
            assessmentRowsIds(rowIDs);
          }}
          // isShowShareButton={true}
          // showDummy
          isSearchFilter={true}
          messages={{
            error: intl.formatMessage({
              id: "Error in loading the data",
            }),
            empty: intl.formatMessage({ id: "Data not available" }),
          }}
          actions={[
            {
              component: (
                <div
                  style={{ display: "inline-block" }}
                  onMouseEnter={handleMouseEnterExport}
                  onMouseLeave={handleMouseLeaveExport}
                >
                  {/* <OverlayTrigger
                    placement="bottom"
                    overlay={
                      <Tooltip id="AssismentExportTooltip">
                        {intl.formatMessage({ id: "Export" })}
                      </Tooltip>
                    }
                  >
                    <div
                      onClick={onExport}
                    >
                      <CiExport
                        className="text-primary"
                        style={{ fontSize: 30 }}
                      />
                    </div>
                  </OverlayTrigger> */}
                  <div
                    onClick={onExport}
                    className="d-flex align-items-center p-1 mx-1 px-3 mb-2 border border-dark gap-2 cursor-pointer"
                    style={{ borderRadius: "4px" }}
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
                        {intl.formatMessage({ id: "IMPORT" })}
                      </Tooltip>
                    }
                  >
                    <div */}
                  {/* // className="global-button import-export-button-drop import-export-button" */}
                  {/* > */}
                  {/* <img
                        src={importIconsWhite}
                        alt="Import Icon"
                        style={{ height: "24px" }}
                      /> */}
                  {/* <CiImport
                        className="text-primary mx-3"
                        onClick={() => {
                          navigate("/setup/import-export/process?type=import", {
                            state: {
                              resource: "Assessments",
                              resourceId: 18,
                              service: "assessmentdata",
                              type: "assessmentdata",
                              sampleFile: "assessments",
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
                          resource: "Assessments",
                          resourceId: 18,
                          service: "assessmentdata",
                          type: "assessmentdata",
                          sampleFile: "assessments",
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
                              resource: "Assessments",
                              resourceId: 18,
                              service: "assessmentdata",
                              type: "assessmentdata",
                              sampleFile: "assessments",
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
                  // style={{ display: "inline-block" }}
                  onMouseEnter={handleMouseEnterCreate}
                  onMouseLeave={handleMouseLeaveCreate}
                >
                  <div
                    className="global-button add-button mb-2"
                    onClick={onAddNewUser}
                  >
                    <h5 className="m-0 text-white mx-2 ">
                      <MdAdd className="gap-1 text-white fs-1 m-0 p-0" />
                      {intl.formatMessage({ id: "New Assesment" })}
                    </h5>
                  </div>
                </div>
              ),
            },
          ]}
        />
      </KTCard>
    </>
  );
};
