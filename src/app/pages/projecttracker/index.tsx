import { TableGridComponent } from "../../components/TableGrid/";
import { ColumnConfiguration, Props } from "@/app/components/TableGrid/types";
import {
  Button,
  ButtonGroup,
  Dropdown,
  Form,
  Modal,
  OverlayTrigger,
  Tooltip,
} from "react-bootstrap";
import { FormattedMessage, useIntl } from "react-intl";
import Icons from "/CreateIcon.svg";
import CreateIconsWhite from "/Create-white.svg";
import Papa from "papaparse";
import { useEffect, useState, useRef } from "react";
import { TableActions } from "@/app/components/TableGrid/TableActions";
import DeleteAlert from "@/app/components/deleteAlert";
import toast from "react-hot-toast";
import { useLocation, useNavigate } from "react-router-dom";
import noRecordsImg from "/No Records Found.svg";
import { RiDeleteBin5Line } from "react-icons/ri";
import { FaEdit } from "react-icons/fa";
import importIconsWhite from "/import white.svg";
import exportIconsWhite from "/export white.svg";
import { AiOutlineFundView } from "react-icons/ai";
import { GrView } from "react-icons/gr";
import { useMutation, useQuery } from "@tanstack/react-query";
import importIcon from "../../../../assets/Import 1.svg";
import exportIcon from "../../../../assets/Export-Icon.svg";
import { fetchProjectCategories } from "./api";
import {
  deleteFunctionalityProjectTracker,
  getAllProjectsData,
  getProjectsDocumentData,
} from "./api";
import { useAuth } from "@/app/modules/auth";
// import Projectdashboard from "./projectdashboard";
import { nullishAsync } from "valibot";
import folderLogo1 from "../../../../assets/File.svg";
import folderLogo from "../../../../assets/File with no items.svg";
import textLogo from "../../../../assets/Note B&W.svg";
import textLogo1 from "../../../../assets/Note.svg";
import clsx from "clsx";
import { current } from "immer";
import { fetchSuppliersList } from "@/app/modules/apps/suppliers/api";
import { MdAdd, MdOutlineAssignmentInd } from "react-icons/md";
import { FaTimeline } from "react-icons/fa6";
import { exportDataList } from "../notification/api";
import { queryClient } from "@/queryClient";
import { AxiosError } from "axios";
import { filterObject } from "../import-export/common/importExportFunction";
import Chart from "react-apexcharts"; // Import react-apexcharts
import ProjectCreatePage from "./ProjectCreatePage";
import { CiExport, CiImport } from "react-icons/ci";

const ProjectTrackerPage = () => {
  const navigate = useNavigate();
  const importRef = useRef<HTMLInputElement | null>(null);
  const { currentUser, setIsloader } = useAuth();
  const intl = useIntl();
  const [showModalDelete, setShowModalDelete] = useState(false);
  const [activeTab, setActiveTab] = useState("tab1");
  const [listAndCreate, setListAndCreate] = useState(false);
  const [isHoveredCreate, setIsHoveredCreate] = useState(false);
  const [deleteItems, setDeleteItems] = useState<any>(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotes, setShowNotes] = useState<any>(null);
  const [_selectedFile, setSelectedFile] = useState<File | null>();
  const [notesModal, setNotesModal] = useState<any>(false);
  const [isHovered, setIsHovered] = useState(false);
  const [deleteItemsList, setDeleteItemsList] = useState<any>(null);
  const [supplierModal, setShowSupplierModal] = useState<boolean>(false);
  const [showFiles, setShowFiles] = useState(false);
  const [showAttachmentsModal, setShowAttachmentsModal] = useState(false);
  const [showAttachmentsProjectData, setShowAttachmentsProjectData] =
    useState<any>(null);
  const [isHoveredexport, setIsHoveredexport] = useState(false);
  const [editProjectForm, setEditProjectForm] = useState<any>(null);
  const [viewProjectForm, setViewProjectForm] = useState(null);
  const { state } = useLocation();

  const {
    data: allProjectsData,
    isLoading,
    refetch,
    isError,
  } = useQuery({
    queryKey: ["get-all-projects-data"],
    queryFn: () =>
      getAllProjectsData({
        tenantId: currentUser?.tenantId,
      }),
    refetchOnWindowFocus: false,
    retry: 0,
  });
  // New query to fetch dynamic project categories
  const {
    data: projectCategoriesData,
    isLoading: categoriesLoading,
    isError: categoriesError,
    error: categoriesErrorInfo,
  } = useQuery({
    queryKey: ["project-categories", currentUser?.tenantId],
    queryFn: () => fetchProjectCategories(currentUser?.tenantId as number),
    enabled: !!currentUser?.tenantId,
    retry: 0,
    // onError: (error) => {
    //   console.error("Error fetching project categories:", error);
    // },
  });

  // Debug logs
  console.log("Current tenantId:", currentUser?.tenantId);
  console.log("Project categories response:", projectCategoriesData);
  // Map the dynamic categories from the API response using "categoryValue"

  const dynamicCategories: string[] =
    projectCategoriesData && Array.isArray(projectCategoriesData)
      ? projectCategoriesData.map((item: any) => item.categoryValue)
      : [];

  // Fallback categories if dynamic data is empty
  const fallbackCategories = ["Other"];

  // Use dynamic labels if available, otherwise use fallback
  const knownCategories = dynamicCategories.length
    ? dynamicCategories
    : fallbackCategories;

  const {
    data,
    isLoading: supplierLoading,
    isError: SupplierError,
    refetch: supplierRefetch,
  } = useQuery({
    queryKey: [`${"suppliers" + currentUser?.email}`],
    queryFn: () => fetchSuppliersList("suppliers"),
    refetchOnWindowFocus: false,
    retry: 0,
  });

  const {
    data: attachmentsData,
    isLoading: attachmentsLoading,
    refetch: attachmentsRefetch,
    isError: attachmentsError,
  } = useQuery({
    queryKey: ["get-all-attachments-data", showAttachmentsProjectData?.id],
    queryFn: () =>
      getProjectsDocumentData({
        tenantId: currentUser?.tenantId,
        projectTrackerId: showAttachmentsProjectData?.id,
      }),
    refetchOnWindowFocus: false,
    retry: 0,
  });

  // Set loader based on query statuses
  useEffect(() => {
    if (isLoading || supplierLoading || attachmentsLoading) {
      setIsloader(true);
    } else {
      setIsloader(false);
    }
  }, [isLoading, supplierLoading, attachmentsLoading, setIsloader]);
  // If coming from supplier then it should open the create project page
  useEffect(() => {
    if (state) {
      setListAndCreate(true);
    }
  }, [state]);

  // Calculate counts and chart data based on projectTrackers data
  const projectTrackers = allProjectsData?.projectTrackers || [];
  const completedCount = projectTrackers.filter(
    (item: any) => item.status === "Done",
  ).length;
  const pendingCount = projectTrackers.filter(
    (item: any) => item.status !== "Done",
  ).length;

  // Group requests by category; if no category exists, assign "Other"
  // const categoryCounts = projectTrackers.reduce((acc: { [key: string]: number }, item: any) => {
  //   const category = item.category || "Other";
  //   acc[category] = (acc[category] || 0) + 1;
  //   return acc;
  // }, {});

  // const apexSeries = Object.values(categoryCounts) as number[];
  // const apexOptions = {
  //   labels: Object.keys(categoryCounts),
  //   legend: { show: true },
  // };
  // const knownCategories = ["RFP", "Sustainability", "Other", "Security"];
  // Map the dynamic categories using the "categoryValue" field from the API response

  const categoryCounts: Record<string, number> = projectTrackers.reduce(
    (acc, item) => {
      const cat = item.category || "Other";
      acc[cat] = (acc[cat] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );

  const apexSeries: number[] = knownCategories.map(
    (cat) => categoryCounts[cat] ?? 0,
  );

  const apexOptions = {
    labels: knownCategories,
    legend: {
      show: true,
      position: "bottom" as "bottom",
    },
    colors: [
      "#3cb44b", // Green
      "#ffe119", // Yellow
      "#4363d8", // Blue
      "#f58231", // Orange
      "#911eb4", // Purple
      "#46f0f0", // Cyan
      "#f032e6", // Magenta
      "#bcf60c", // Lime
      "#fabebe", // Pink
      "#008080", // Teal
      "#e6beff", // Lavender
      "#9a6324", // Brown
      "#fffac8", // Light Yellow
      "#800000", // Maroon
      "#e6194b", // Red
    ],
  };

  const handleDeleteModel = (item: any) => {
    setShowModalDelete(true);
    setDeleteItems(item?.id);
  };

  // useEffect(() => {
  //   attachmentsRefetch();
  // }, [showAttachmentsProjectData, attachmentsRefetch]);

  const deleteData = async () => {
    try {
      await deleteFunctionalityProjectTracker(
        deleteItems === undefined || deleteItems === null
          ? deleteItemsList
          : [deleteItems],
      );
      refetch();
      setShowModalDelete(false);
      setDeleteItems(null);
      setDeleteItemsList(null);
      toast.success(intl.formatMessage({ id: "Deleted successfully" }));
    } catch (error) {
      console.log(error);
    }
  };

  const handleCloseModal = () => {
    // setShowAttachmentsProjectData(null);
    // setShowAttachmentsModal(false);
    setShowSupplierModal(false);
    setShowModalDelete(false);
    setNotesModal(false);
  };

  const composeFun = () => {
    setListAndCreate(true);
  };

  const viewNotes = (item) => {
    setShowNotes(item);
    setNotesModal(true);
  };

  const handelEdit = (item) => {
    setListAndCreate(true);
    setEditProjectForm(item);
  };

  const handelView = (item) => {
    setListAndCreate(true);
    setViewProjectForm(item);
    setEditProjectForm(item);
  };
  const viewMile = () => {};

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

  const handleSupplierModel = (item) => {
    console.log("Assign Supplier", data?.data);
    setShowSupplierModal(true);
    setListAndCreate(true);
    setEditProjectForm(item);
  };

  const showingAttachments = (item) => {
    setShowAttachmentsModal(true);
    console.log(item, "item");
    setShowAttachmentsProjectData(item);
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  const sampleFun = () => {
    window.open("./sample/project-tracker.csv");
  };

  const exportCalculator = useMutation({
    mutationKey: ["Export-calculator-list"],
    mutationFn: exportDataList,
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["export  Calculator List"],
      });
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
      jobName: "exportProjectJob",
      tenantId: currentUser?.tenantId,
      templateId: 16,
      fileType: "json",
      calculatorType: "exportProjectJob",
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
        "project-tracker" + new Date(Date.now()).getTime().toString() + ".csv";

      testLink.click();
      setIsloader(false);
      toast.success(intl.formatMessage({ id: "Data Exported Successfully" }));
    } catch (error) {
      setIsloader(false);
      toast.error(intl.formatMessage({ id: "unable to download data" }));
    }
  };

  const columnConfig: ColumnConfiguration<Iprojecttracker | any>[] = [
    {
      id: "projectTitle",
      title: intl.formatMessage({ id: "Project / Task" }),
      render: function (item, items, index, isLoading) {
        if (isLoading) return <span>--</span>;
        return (
          <>
            <div
              className="d-flex cursor-pointer align-items-center"
              onClick={() => handelView(item)}
              data-toggle="tooltip"
              data-bs-placement="top"
              title="Click Here"
            >
              <div>
                <p
                  className="px-1 my-0 hoverNameSupplier"
                  style={{ maxWidth: "auto" }}
                >
                  {item?.title}
                </p>
              </div>
            </div>
          </>
        );
      },
      isSearchable: true,
      sort: {
        value: (item) => item.title,
      },
      size: 350,
    },
    {
      id: "location",
      title: intl.formatMessage({ id: "Location" }),

      render: function (item, items, index, isLoading) {
        console.log(item?.location?.locationName, "item");
        if (isLoading) return <span>--</span>;

        return (
          <span className="fs-14 fw-normal text-gray">
            {item?.location?.locationName
              ?.toString()
              .replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
          </span>
        );
      },
      size: 200,
    },
    {
      id: "category",
      title: intl.formatMessage({ id: "Category" }),
      render: function (item, items, index, isLoading) {
        console.log(item?.location?.locationName, "item");
        if (isLoading) return <span>--</span>;

        return (
          <span className="fs-14 fw-normal text-gray">{item?.category}</span>
        );
      },
      size: 200,
    },
    // {
    //   id: "owner",
    //   title: "Assigned To",
    //   render: function (item, items, index, isLoading) {
    //     console.log(item, "i");
    //     if (isLoading) return <span>--</span>;
    //     return (
    //       <div className="d-flex align-items-center justify-content-start">
    //         {/* <div className="rounded-circle text-primary bg-light-success badge p-4 d-flex align-item-center justify-content-center fs-14 px-5">
    //           {item?.owner?.[0].toUpperCase()}
    //         </div> */}
    //         <div className="d-flex align-item-center justify-content-center mx-1">
    //           {" "}
    //           {/* {item?.owner} */}
    //           {item?.childTenantId !== null ? (
    //             <>
    //               {currentUser?.userType === "Supplier" ? (
    //                 <>{currentUser?.userName}</>
    //               ) : (
    //                 <>
    //                   {data?.data?.map((data) =>
    //                     Number(data?.id) === Number(item?.childTenantId)
    //                       ? data?.displayName
    //                       : null,
    //                   )}
    //                 </>
    //               )}
    //             </>
    //           ) : (
    //             <>{currentUser?.userName}</>
    //           )}
    //         </div>
    //       </div>
    //     );
    //   },
    //   // isSearchable: true,
    //   sort: {
    //     value: (item) => item.owner,
    //   },
    //   size: 140,
    // },
    // {
    //   id: "priority",
    //   title: "Priority",
    //   render: function (item, items, index, isLoading) {
    //     if (isLoading) return <span style={{ fontSize: "14px" }}>--</span>;
    //     return (
    //       <span
    //         className={`fw-normal ${
    //           item?.criticality === "High"
    //             ? "text-danger badge bg-light-danger px-4 py-3 fw-bold text-capitalize"
    //             : item?.criticality === "Medium"
    //               ? "text-warning badge text-warning bg-light-warning px-4 py-3 fw-bold text-capitalize"
    //               : "text-success badge text-success bg-light-success px-4 py-3 fw-bold text-capitalize"
    //         } `}
    //       >
    //         {item?.criticality}
    //       </span>
    //     );
    //   },
    //   sort: {
    //     value: (item) => item?.criticality,
    //   },
    //   size: 100,
    // },
    // {
    //   id: "startDate",
    //   title: "Start Date",
    //   render: function (item, items, index, isLoading) {
    //     if (isLoading) return <span>--</span>;
    //     if (!item?.validFrom) return "";

    //     const epoch =
    //       typeof item?.validFrom === "number" &&
    //       item.validFrom.toString().length === 10
    //         ? item?.validFrom * 1000
    //         : item?.validFrom;

    //     const date = new Date(epoch);
    //     const day = String(date.getDate()).padStart(2, "0"); // Adds leading zero if needed
    //     const month = date.toLocaleString("en-US", {
    //       month: "short",
    //     });
    //     const year = date.getFullYear();

    //     return `${day}-${month}-${year}`;
    //   },
    //   isSearchable: true,
    //   sort: {
    //     value: (item) => item?.validFrom,
    //   },
    // },
    {
      id: "endDate",
      title: intl.formatMessage({ id: "END DATE" }),

      render: function (item, items, index, isLoading) {
        if (isLoading) return <span>--</span>;
        if (!item?.validTo) return "";
        const epoch =
          typeof item?.validTo === "number" &&
          item.validTo.toString().length === 10
            ? item?.validTo * 1000
            : item?.validTo;
        const date = new Date(epoch);
        const day = String(date.getDate()).padStart(2, "0");
        const month = date.toLocaleString("en-US", { month: "short" });
        const year = date.getFullYear();
        return `${day}-${month}-${year}`;
      },
      sort: {
        value: (item) => item?.validTo,
      },
      size: 150,
    },
    {
      id: "status",
      title: intl.formatMessage({ id: "STATUS" }),

      render: function (item, items, index, isLoading) {
        if (isLoading) return <span>--</span>;
        return (
          <div className="d-flex">
            {item?.progress > 0 ? (
              <div
                className="text-success fs-6 badge p-3 round-3"
                style={{ width: "47px" }}
              >
                <span
                  style={{ fontWeight: 400 }}
                  className="fs-6 text-gray text-capitalize"
                >
                  {item?.progress}%
                </span>
              </div>
            ) : (
              <div
                className="text-danger p-3 round-3"
                style={{ width: "47px" }}
              >
                <span
                  style={{ fontWeight: 400 }}
                  className="fs-6 text-gray text-capitalize"
                >
                  {item?.progress}%
                </span>
              </div>
            )}
            <span
              style={{ fontWeight: 400 }}
              className={clsx("badge fs-6 p-3 rounded-2", {
                "badge-light-success": item.status === "Done",
                "badge-light-primary": item.status === "new",
                "badge-light-info": item.status === "active" || null,
              })}
            >
              {item?.status}
            </span>
          </div>
        );
      },
      sort: {
        value: (item) => item?.progress,
      },
      size: 150,
    },
    {
      id: "estimatedBudget",
      title: intl.formatMessage({ id: "BUDGET" }),

      render: function (item, items, index, isLoading) {
        if (isLoading) return <span>--</span>;
        return (
          <span className="fs-14 fw-normal text-gray">
            ${" "}
            {item?.cost_estimated
              ?.toString()
              .replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
          </span>
        );
      },
      size: 200,
    },
    {
      id: "Action",
      title: intl.formatMessage({ id: "ACTIONS" }),

      render: (item, items, index, isLoading) => {
        if (isLoading) return <span>--</span>;
        return (
          <div className="d-flex align-items-center gap-3">
            <OverlayTrigger
              placement="top"
              overlay={<Tooltip> {intl.formatMessage({ id: "Edit" })}</Tooltip>}
            >
              <div>
                <FaEdit
                  size={20}
                  style={{ cursor: "pointer", color: "#198754" }}
                  onClick={() => handelEdit(item)}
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
                  onClick={() => handleDeleteModel(item)}
                  title="Delete"
                />
              </div>
            </OverlayTrigger>
            {/* {currentUser?.userType === "Customer" && (
              <OverlayTrigger
                placement="top"
                overlay={<Tooltip>Assign</Tooltip>}
              >
                <div>
                  <MdOutlineAssignmentInd
                    size={20}
                    style={{ cursor: "pointer", color: "blue" }}
                    onClick={() => handleSupplierModel(item)}
                    title="Assign"
                  />
                </div>
              </OverlayTrigger>
            )} */}
          </div>
        );
      },
      size: 150,
    },
  ];

  const tableProps: Props<Iprojecttracker> = {
    items: projectTrackers,
    columnConfig,
    isLoading: isLoading,
    isError: isError,
    isShowDeleteButton: true,
    async onDelete(rows) {
      setShowModalDelete(true);
      const rowIDs = rows?.map((row) => row?.id);
      setDeleteItemsList(rowIDs);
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
    actions: [
      {
        component: (
          // <div
          //   style={{ display: "inline-block" }}
          //   onMouseEnter={handleMouseEnterExport}
          //   onMouseLeave={handleMouseLeaveExport}
          // >
          //   <OverlayTrigger
          //     placement="bottom"
          //     overlay={
          //       <Tooltip id="projectTrackerExportTooltip">
          //         {intl.formatMessage({ id: "Export" })}
          //       </Tooltip>
          //     }
          //   >
          //     <div onClick={onExport}>
          //       <CiExport className="text-primary" style={{ fontSize: 30 }} />
          //     </div>
          //   </OverlayTrigger>
          // </div>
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
              <div
              //  className="global-button import-export-button-drop import-export-button"
              >
                <CiImport
                  className="text-primary mx-3"
                  onClick={() => {
                    navigate("/setup/import-export/process?type=import", {
                      state: {
                        resource: "project-tracker",
                        resourceId: 18,
                        service: "project-tracker",
                        checkingForNavigation: "true",
                        type: "project-tracker",
                        sampleFile: "project-tracker",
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
                    resource: "project-tracker",
                    resourceId: 18,
                    service: "project-tracker",
                    checkingForNavigation: "true",
                    type: "project-tracker",
                    sampleFile: "project-tracker",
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
                  borderTopRightRadius: "8px",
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
                        resource: "project-tracker",
                        resourceId: 18,
                        service: "project-tracker",
                        type: "project-tracker",
                        sampleFile: "project-tracker",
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
            <Button
              className="mx-1 mb-2 btn btn-success btn-md fs-11 cursor-pointer"
              onClick={composeFun}
            >
              <h5 className="m-0 text-white">
                <MdAdd className="gap-1 text-white fs-1 m-0 p-0" />
                {intl.formatMessage({ id: "New Project" })}
              </h5>
            </Button>
          </div>
        ),
      },
    ],
  };

  return (
    <>
      {/* {editProjectForm?.id && (
        <div className=" text-end ">
          <OverlayTrigger
            placement="left"
            overlay={<Tooltip>Time Line</Tooltip>}
          >
            <div
              className="form-label text-decoration-none text-center btn px-1"
              style={{ padding: "0px" }}
              onClick={() =>
                navigate(
                  `/history?id=${editProjectForm?.id}&name=TenantCeibaKpi`,
                )
              }
            >
              <FaTimeline
                size={32}
                className="rounded-circle mx-5 text-center mt-3 p-2"
                style={{
                  color: "rgb(89, 99, 110)",
                  background: "rgb(235, 235, 235)",
                }}
              />
            </div>
          </OverlayTrigger>
        </div>
      )} */}

      {listAndCreate ? (
        // Existing Create/Edit component remains unchanged
        <ProjectCreatePage
          setListAndCreate={setListAndCreate}
          editProjectForm={editProjectForm}
          setEditProjectForm={setEditProjectForm}
          refetch={refetch}
          viewProjectForm={viewProjectForm}
          setViewProjectForm={setViewProjectForm}
          supplierModal={supplierModal}
          setShowSupplierModal={setShowSupplierModal}
        />
      ) : (
        <div className="card rounded ">
          {!state && (
            <div className="fs-6 d-flex justify-content-between">
              <div className="bg-light-info p-2 rounded-pill mx-2 m-1">
                <ul className="d-flex nav">
                  <li className="nav-item">
                    <button
                      className={`nav-link font-weight`}
                      style={{
                        color: activeTab !== "tab1" ? "#3e97ff" : "white",
                        borderColor: activeTab !== "tab1" ? "#3e97ff" : "",
                        borderBottom: activeTab !== "tab1" ? "0px" : "",
                        background: activeTab !== "tab1" ? "" : "#3e97ff",
                        borderRadius: activeTab == "tab1" ? "20px" : "",
                      }}
                      onClick={() => {
                        setActiveTab("tab1");
                      }}
                    >
                      {intl.formatMessage({ id: "Summary" })}
                    </button>
                  </li>
                  <li className="nav-item">
                    <button
                      className={`nav-link font-weight`}
                      style={{
                        color: activeTab !== "tab2" ? "#3e97ff" : "white",
                        borderColor: activeTab !== "tab2" ? "#3e97ff" : "",
                        borderBottom: activeTab !== "tab2" ? "0px" : "",
                        background: activeTab !== "tab2" ? "" : "#3e97ff",
                        borderRadius: activeTab === "tab2" ? "20px" : "",
                      }}
                      onClick={() => setActiveTab("tab2")}
                    >
                      {intl.formatMessage({ id: "Projects" })}
                    </button>
                  </li>
                </ul>
              </div>
              <div></div>
            </div>
          )}
          {!state && (
            <div className="tab-content p-3 border rounded bg-light">
              {activeTab === "tab1" && (
                <div className="row align-items-stretch">
                  {/* Left side: Completed & Pending Requests */}
                  <div className="col-md-6">
                    <div className="row h-100">
                      {/* Completed Requests */}
                      <div className="col-md-6 mb-3 d-flex">
                        <div className="card flex-fill p-4">
                          <h3 className="mt-4 mb-10 text-left px-4">
                            {intl.formatMessage({ id: "Completed Projects" })}
                          </h3>
                          <h1
                            className="mb-2 text-center"
                            style={{ fontSize: "6rem" }}
                          >
                            {completedCount}
                          </h1>
                          <p className="text-muted text-center">
                            {intl.formatMessage({ id: "COMPLETED" })}
                          </p>
                        </div>
                      </div>
                      {/* Pending Requests */}
                      <div className="col-md-6 mb-3 d-flex">
                        <div className="card flex-fill p-4">
                          <h3 className="mt-4 mb-10 text-left px-4">
                            {intl.formatMessage({ id: "Pending Projects" })}
                          </h3>
                          <h1
                            className="mb-2 text-center"
                            style={{ fontSize: "6rem" }}
                          >
                            {pendingCount}
                          </h1>
                          <p className="text-muted text-center">
                            {intl.formatMessage({ id: "In Progress" })}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                  {/* Right side: Donut Chart of Requests by Category */}
                  <div className="col-md-6 mb-3 d-flex">
                    <div className="card flex-fill p-4">
                      <h3 className="mt-4 mb-3 px-4">
                        {intl.formatMessage({ id: "Projects by Category" })}
                      </h3>
                      <Chart
                        options={apexOptions}
                        series={apexSeries}
                        type="donut"
                        width="100%"
                        height="250"
                      />
                    </div>
                  </div>
                </div>
              )}
              {activeTab === "tab2" && (
                <div className="card m-0">
                  <TableGridComponent {...tableProps} Pagination={true} />
                </div>
              )}
            </div>
          )}

          {/* ------------------ View Notes Modal ------------------ */}
          <Modal show={notesModal} onHide={handleCloseModal}>
            <Modal.Header closeButton>
              <Modal.Title>
                {" "}
                <FormattedMessage id="View" />
              </Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <div>
                <p>{showNotes?.projectTrackerNotes[0]?.notes}</p>
              </div>
            </Modal.Body>
            <Modal.Footer>
              {/* <Button variant="danger" onClick={deleteWasteRowFun}>
            <FormattedMessage id="DELETE" />
          </Button> */}
              <Button variant="secondary" onClick={handleCloseModal}>
                <FormattedMessage id="CLOSE" />
              </Button>
            </Modal.Footer>
          </Modal>

          {/* ------------------ View Attachments Modal ------------------ */}
          <Modal show={showAttachmentsModal} onHide={handleCloseModal}>
            <Modal.Header closeButton>
              <Modal.Title>
                <FormattedMessage id="PROJECT_NAME" /> :{" "}
                {showAttachmentsProjectData?.title}
              </Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <div className="d-flex flex-wrap align-items-start justify-content-center">
                {attachmentsData?.length === 0 ? (
                  <div>
                    <h3>
                      <FormattedMessage id="No Documents Available" />
                    </h3>
                    <p></p>
                    <FormattedMessage id="Add documents to show here" />
                  </div>
                ) : (
                  <>
                    {attachmentsData?.map((item, index) => (
                      <a
                        key={index}
                        href={item}
                        download={`attachment-${index}.jpg`}
                      >
                        <img
                          width={100}
                          height={100}
                          src={item}
                          alt="attachment"
                          className="shadow-sm rounded p-2"
                        />
                      </a>
                    ))}
                  </>
                )}
              </div>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={handleCloseModal}>
                <FormattedMessage id="CLOSE" />
              </Button>
            </Modal.Footer>
          </Modal>
        </div>
      )}

      <DeleteAlert
        showModalDelete={showModalDelete}
        deleteWasteRowFun={deleteData}
        setShowModalDelete={setShowModalDelete}
        handleCloseModal={handleCloseModal}
      />
    </>
  );
};

export default ProjectTrackerPage;
