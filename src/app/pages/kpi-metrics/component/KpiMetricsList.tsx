import { useAuth } from "@/app/modules/auth";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useDeleteKpiMetric, useGetKpiList } from "../apis/api";

import { FormattedMessage, useIntl } from "react-intl";
import { ColumnConfiguration } from "@/app/components/TableGrid/types";
import {
  ButtonGroup,
  Dropdown,
  OverlayTrigger,
  Tooltip,
} from "react-bootstrap";
import { KTCard } from "@/_metronic/helpers";
import { TableGridComponent } from "@/app/components/TableGrid";
import { GrView } from "react-icons/gr";
import { FaEdit } from "react-icons/fa";
import { RiDeleteBin5Line } from "react-icons/ri";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import CreateIconsWhite from "/Create-white.svg";
import importIconsWhite from "/import white.svg";
import exportIconsWhite from "/export white.svg";
import { Table } from "@tanstack/react-table";
import { MdOutlineAddCircle } from "react-icons/md";
import { filterObject } from "../../import-export/common/importExportFunction";
import { useMutation } from "@tanstack/react-query";
import { exportDataList } from "../../notification/api";
import { queryClient } from "@/queryClient";
import { AxiosError } from "axios";
import Papa from "papaparse";
import { CiExport, CiImport } from "react-icons/ci";
import importIcon from "../../../../../../assets/Import 1.svg";
import exportIcon from "../../../../../assets/Export-Icon.svg";

const KpiMetricsList = () => {
  const { currentUser, setIsloader } = useAuth();
  const intl = useIntl();
  const [isHoveredexport, setIsHoveredexport] = useState(false);
  const [isHoveredCreate, setIsHoveredCreate] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [_selectedFile, setSelectedFile] = useState<File | null>();
  const importRef = useRef<HTMLInputElement | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedRow, setSelectRow] = useState({});
  const tableRef = useRef<{ table: Table<KpiDetails> } | null>(null);
  console.log(tableRef.current?.table.getSelectedRowModel(), "text");
  //   console.log("selectedRow",selectedRow)
  const navigate = useNavigate();
  const { mutateAsync: deleteMetrics } = useDeleteKpiMetric({
    onSuccess: () => {},
  });
  const {
    data: KPILISTDATA,
    isLoading,
    isError,
  } = useGetKpiList(currentUser?.tenantId);
  const columnConfig = useMemo(
    (): ColumnConfiguration<KpiDetails>[] => [
      {
        id: "name",
        title: intl.formatMessage({ id: "Name" }),
        render: function (item, items, index, isLoading) {
          if (isLoading) return <span>--</span>;

          return (
            <Link to={`/metrics/view/${item?.id}`} state={item}>
              <span className="fs-6 fw-normal">{item?.kpiName}</span>
            </Link>
          );
        },

        size: 600,
        isSearchable: true,
        sort: {
          value: (value) => value?.kpiName,
        },
      },
      {
        id: "kpiShortname",
        title: intl.formatMessage({ id: "Short Name" }),
        render: function (item, items, index, isLoading) {
          if (isLoading) return <span>--</span>;

          return (
            <div className="d-flex justify-content-between align-items-center">
              <p className="fs-6 fw-normal m-0">{item?.kpiShortName}</p>{" "}
              {item?.color && (
                <p
                  title={item?.color}
                  className="px-3 m-0"
                  style={{ backgroundColor: item?.color, height: "20px" }}
                ></p>
              )}
            </div>
          );
        },

        size: 350,
        isSearchable: true,
        sort: {
          value: (value) => value?.kpiShortName,
        },
      },
      {
        id: "category",
        title: intl.formatMessage({ id: "Category" }),
        render: function (item, items, index, isLoading) {
          if (isLoading) return <span>--</span>;
          const cate = { E: "Environment", S: "Social", G: "Governance" };
          return (
            <span className="fs-6 fw-normal">{cate[item?.kpiCategory]}</span>
          );
        },

        size: 150,
        isSearchable: false,
        sort: {
          value: (value) => value?.kpiCategory,
        },
      },
      //   { id: "kpiType", title: "Type", render: (item) => item?.kpiType },
      {
        id: "tag",
        title: intl.formatMessage({ id: "Tags" }),
        render: function (item, items, index, isLoading) {
          if (isLoading) return <span>--</span>;

          return (
            <p className="fs-6 fw-normal m-0 w-80">
              {item?.tags ? item?.tags : "--"}
            </p>
          );
        },

        size: 150,
        isSearchable: false,
      },
      {
        id: "unit",
        title: intl.formatMessage({ id: "Unit" }),
        render: function (item, items, index, isLoading) {
          if (isLoading) return <span>--</span>;
          return (
            <span className="fs-6 fw-normal">
              {item?.rwKpiUnits ? item?.rwKpiUnits : "--"}
            </span>
          );
        },
        size: 150,
        isSearchable: false,
      },
      //   {
      //     id: "color",
      //     title: intl.formatMessage({ id: "Color" }),
      //     render: function (item, items, index, isLoading) {
      //       if (isLoading) return <span>--</span>;

      //       return (
      //         <span
      //           title={item?.color}
      //           className="fs-6 fw-normal p-2 px-5"
      //           style={{ backgroundColor: item?.color, borderRadius: "50%" }}
      //         ></span>
      //       );
      //     },

      //     size: 150,
      //     isSearchable: true,
      //   },
      {
        id: "Action",
        title: "Actions",
        render: (item, items, index, isLoading) => {
          if (isLoading) return <span>--</span>;

          return (
            <div className="d-flex align-items-center gap-3">
              {/* <OverlayTrigger placement="top" overlay={<Tooltip>View</Tooltip>}>
                   <div>
                     <GrView
                       size={20}
                       style={{ cursor: "pointer", color: "#007bff" }}
                    //    onClick={() => handelView(item)}
                       title="View"
                     />
                   </div>
                 </OverlayTrigger> */}
              <OverlayTrigger
                placement="top"
                overlay={
                  <Tooltip>{intl.formatMessage({ id: "Edit" })}</Tooltip>
                }
              >
                <div>
                  <FaEdit
                    size={20}
                    style={{ cursor: "pointer", color: "#198754" }}
                    onClick={() =>
                      navigate(`/metrics/update/${item.kpiId}`, { state: item })
                    }
                    title="Edit"
                  />
                </div>
              </OverlayTrigger>
              <OverlayTrigger
                placement="top"
                overlay={
                  <Tooltip>{intl.formatMessage({ id: "Delete" })}</Tooltip>
                }
              >
                <div>
                  <RiDeleteBin5Line
                    size={20}
                    style={{ cursor: "pointer", color: "#dc3545" }}
                    onClick={() => {
                      toast.error(
                        intl.formatMessage({ id: "Access Restricted" }),
                        {
                          style: {
                            textAlign: "center",
                            borderRadius: "10px",
                            fontSize: "15px",
                          },
                        },
                      );
                    }}
                    title="Delete"
                  />
                </div>
              </OverlayTrigger>
            </div>
          );
        },
        size: 150,
      },
    ],
    [intl, navigate],
  );

  useEffect(() => {
    setIsloader(isLoading);
  }, [isLoading, setIsloader]);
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
  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
  };
  const sampleFun = () => {
    // window.open("./sample/assessments.csv");
  };
  const handleCreateAssessments = () => {
    if (tableRef.current?.table?.getSelectedRowModel()?.rows?.length === 0) {
      toast.error(
        intl.formatMessage({
          id: "Please select metrics to create assessment",
        }),
      );
      return;
    }
    const IDS = tableRef.current?.table
      ?.getSelectedRowModel()
      .rows.map((el) => el.index);
    const data = IDS?.map((el) => {
      return {
        title: KPILISTDATA[el]?.kpiName + " in " + KPILISTDATA[el]?.rwKpiUnits,
        type: KPILISTDATA[el]?.rwKpiUnits === "boolean" ? "boolean" : "text",
        name: KPILISTDATA[el].kpiId.toString(),
      };
    });
    const formatedAssessments = {
      title: "",
      logoPosition: "right",
      pages: [
        {
          name: "page1",
          elements: data,
        },
      ],
    };
    navigate("/metrics/create/assessment", {
      state: { item: JSON.stringify(formatedAssessments) },
    });
  };
  const exportKpiMetrics = useMutation({
    mutationKey: ["Export-kpimetric-list"],
    mutationFn: exportDataList,
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["expport  kpimetric List"],
      });
      // cancel(false);
    },
    onError: (error) => {
      if (error instanceof AxiosError && error.response?.status === 409) {
        toast.error(intl.formatMessage({ id: "Export  kpimetric List" }));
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
      calculatorType: "kpimetrics",
    };
    let CallData: any = await exportKpiMetrics.mutateAsync(payload);
    let userData = CallData.map((kpi: KpiDetails) => {
      return {
        kpiName: kpi.kpiName,
        kpiShortName: kpi.kpiShortName,
        rwKpiUnits: kpi.rwKpiUnits,
        tags: kpi.tags,
        color: kpi.color,
        kpiType: kpi.kpiType,
        kpiCategory: kpi.kpiCategory,
        kpiIndicator: kpi.kpiIndicator,
      };
    });
    console.log(userData);
    try {
      const csv = await Papa.unparse(userData);
      var csvData = new Blob([csv], { type: "text/csv;charset=utf-8;" });

      var csvURL = window.URL.createObjectURL(csvData);

      var testLink = document.createElement("a");
      testLink.href = csvURL;
      testLink.setAttribute("test", "test.csv");
      testLink.download =
        "metrics" + new Date(Date.now()).getTime().toString() + ".csv";
      testLink.click();
      setIsloader(false);
      toast.success(intl.formatMessage({ id: "Data Exported Successfully" }));
    } catch (error) {
      setIsloader(false);
      toast.error(intl.formatMessage({ id: "unable to download data" }));
    }
  };
  return (
    <div>
      <h1>{intl.formatMessage({ id: "Metric List" })}</h1>
      <KTCard>
        <TableGridComponent<KpiDetails>
          isLoading={isLoading}
          isError={isError}
          items={KPILISTDATA ?? []}
          columnConfig={columnConfig}
          isSelectable={true}
          Pagination={true}
          ref={tableRef}
          //   setSelectedValues={setSelectRow}
          isSearchFilter={true}
          className=""
          messages={{
            error: (
              <>
                <h3> {intl.formatMessage({ id: "No Records Found" })}</h3>
                <p>
                  {intl.formatMessage({
                    id: "Please Add Data To Display Here",
                  })}
                </p>{" "}
              </>
            ),
            empty: (
              <>
                <h3> {intl.formatMessage({ id: "No Records Found" })}</h3>
                <p>
                  {intl.formatMessage({
                    id: "Please Add Records To Display Here",
                  })}
                </p>{" "}
              </>
            ),
          }}
          actions={[
            {
              component: (
                <div>
                  <div
                    // style={{ display: "inline-block" }}
                    onMouseEnter={handleMouseEnterCreate}
                    onMouseLeave={handleMouseLeaveCreate}
                  >
                    <OverlayTrigger
                      placement="bottom"
                      overlay={
                        <Tooltip id="Create Assessment">
                          {intl.formatMessage({ id: "Create Assessment" })}
                        </Tooltip>
                      }
                    >
                      <div
                        className="global-button add-button mx-2 text-center"
                        onClick={handleCreateAssessments}
                      >
                        <MdOutlineAddCircle size={24} />
                        <span className="fs-6 ps-2">
                          {intl.formatMessage({ id: "Assessment" })}
                        </span>
                      </div>
                    </OverlayTrigger>
                  </div>
                </div>
              ),
            },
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
                    <div onClick={onExport}>
                      <CiExport
                        className="text-primary"
                        style={{ fontSize: 30 }}
                      />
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
                        toast.error("Please select any file.");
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
                    <div
                    // className="global-button import-export-button-drop import-export-button"
                    >
                      
                      <CiImport
                        className="text-primary mx-3"
                       
                        style={{ fontSize: 30 }}
                      />
                    </div>
                  </OverlayTrigger> */}
                  <div
                    onClick={() => {
                      navigate("/setup/import-export/process?type=import", {
                        state: {
                          resource: "Metrics",
                          resourceId: 20,
                          service: "metrics",
                          type: "metricsdata",
                          sampleFile: "metricsdata",
                        },
                      });
                    }}
                    className="d-flex align-items-center p-1 mx-1 px-3 mb-2 border border-dark gap-2 cursor-pointer"
                    style={{ borderRadius: "3px" }}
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
                              resource: "Metrics",
                              resourceId: 20,
                              service: "metrics",
                              type: "metricsdata",
                              sampleFile: "metricsdata",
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
                <div>
                  <div
                    // style={{ display: "inline-block" }}
                    onMouseEnter={handleMouseEnterCreate}
                    onMouseLeave={handleMouseLeaveCreate}
                  >
                    <OverlayTrigger
                      placement="bottom"
                      overlay={
                        <Tooltip id="Add new metric">
                          {intl.formatMessage({ id: "Add new metric" })}
                        </Tooltip>
                      }
                    >
                      <div
                        className="global-button add-button mx-2"
                        onClick={() => navigate("/metrics/create")}
                      >
                        <img
                          src={CreateIconsWhite}
                          alt="Create Icon"
                          className="mx-3"
                        />
                      </div>
                    </OverlayTrigger>
                  </div>
                </div>
              ),
            },
          ]}
        />
      </KTCard>
    </div>
  );
};

export default KpiMetricsList;
