import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import "react-data-grid/lib/styles.css";
import "../GHGTabsComponnet.scss";
import { useQuery } from "@tanstack/react-query";
import {
  DeleteGenericRowsApiCall,
  getCategorysData,
  getGenericRowsData,
} from "../../api";
import { useIntl } from "react-intl";
import "react-datepicker/dist/react-datepicker.css";

import { useAuth } from "@/app/modules/auth";
import { GHGHeader } from "../../components/GhgHeader";
import { IRichCellEditorParams, RowClassRules } from "ag-grid-community";

import { useGetCalculatorTypes } from "@/app/api/lookup/api";
import { EditableGrid, GridRefValue } from "@/app/components/EditableGrid";
import { EditGridActions } from "@/app/components/EditableGrid/Renderers/EditGridActions";
import { CustomCellRendererProps } from "ag-grid-react";
import { useOnRowsChanges } from "@/app/hooks/useOnRowsChanges";

import { useGetAllLeafNodes } from "@/app/pages/Organisation-setup/api/api";

import "../GHGTabsComponnet.scss";
import Loaders from "@/app/components/loader/Loaders";
import GenericCalculatorsForm from "./GenericCalculatorsForm";
import toast from "react-hot-toast";

import { TbTableFilled } from "react-icons/tb";
import differenceBy from "lodash/differenceBy";
import { useLocation } from "react-router-dom";
import { dashboardUpdate } from "@/app/pages/recommendations/api";
import { HiBars3 } from "react-icons/hi2";
import { useGetDashboardGenericJobTrigger } from "@/app/pages/kpi-metrics/apis/api";
const GenericComponentScope1 = ({
  englishKey,
  generic,
  genericScope,
  locationIds,
}) => {
  let newTableData = { pageNumber: 0, content: [] };
  const intl = useIntl();

  const { currentUser, setIsloader } = useAuth();
  const gridRef = useRef<GridRefValue<any>>(null);
  const [editedData, setEditedData] = useState(null);
  const [startDate, setStartDate] = useState<Date>(new Date());
  const [endDate, setEndDate] = useState<Date>(new Date());
  const [selectedInterval, setSelectedInterval] = useState<string>("Daily");
  const [esgYearstate, setEsgYearstate] = useState<Date>(new Date());
  const [draftRows, setDraftRows] = useState<number[]>([]);
  const [invalidDraftRows, setInvalidDraftRows] = useState<number[]>([]);
  const [editedRows, setEditedRows] = useState<number[]>([]);
  const [selectedRows, setSelectedRows] = useState<Entity[]>([]);
  const [isForm, setIsForm] = useState(false);
  const [pageHistory, setPageHistory] = useState(1);
  const location = useLocation();
  const [allTableData, setAllTableData] = useState<any>({
    pageNumber: 0,
    content: [],
  });
  const [resetDataAfteredit, setDataAfterEdit] = useState(false);
  // const { data: calculatorTypes } = useGetCalculatorTypes();
  const [currentPage, setCurrentPage] = useState(1);
  const [existingPage, setExixstingPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [offset, setOffset] = useState(1);
  const handlePaginationChange = useCallback(
    (pageNumber: number, pageSize: number) => {
      // console.log(pageNumber, pageSize, "pagination changed");
      setCurrentPage(pageNumber);
      setPageSize(pageSize);
    },
    [],
  );
  let locationKey =
    location.pathname.split("/")[location.pathname.split("/").length - 1];

  const { data: orgTenantData } = useGetAllLeafNodes(
    currentUser?.tenantId,
    currentUser?.userId,
  );

  const {
    data: genericAllRowsDate,
    refetch: refetechGenericData,
    isLoading: isLoadingGenericData,
    isFetching,
  } = useQuery({
    queryKey: [
      "genericRowsData",
      currentUser?.tenantId,
      offset,
      genericScope,
      locationIds,
    ],
    queryFn: () =>
      getGenericRowsData({
        tenantId: currentUser?.tenantId,
        scope:
          genericScope === "scope1" || genericScope === "scope2"
            ? ""
            : genericScope,
        category: "",
        page: offset,
        locationIds: locationIds,
      }),
    refetchOnWindowFocus: false,
    refetchIntervalInBackground: false,
    // placeholderData: true, // This keeps the previous data while fetching new data
  });
  const {
    data,
    isLoading,
    refetch: refetchGenericDashboardJobTrigger,
  } = useGetDashboardGenericJobTrigger(currentUser?.tenantId);

  // const { data: categoryAllData, refetch: categoryAllDataRefetch } = useQuery({
  //   queryKey: ["genericCategory", currentUser?.tenantId],
  //   queryFn: () =>
  //     getCategorysData({
  //       tenantId: String(currentUser?.tenantId),
  //       scope: genericScope,
  //     }),
  //   refetchOnWindowFocus: false,
  //   staleTime: 1000000,
  // });
  const { mutateAsync, isPending } = DeleteGenericRowsApiCall();

  useEffect(() => {
    if (!genericAllRowsDate?.content) {
      return;
    }
    const data = genericAllRowsDate.content;
    const pageNum = genericAllRowsDate?.pageable?.pageNumber;
    // console.log("new data 1",data)
    if (allTableData?.content?.length < 100) {
      setAllTableData({
        content: data,
        pageNumber: pageNum,
      });
      // console.log("new data 2")
    } else {
      const oldData = [...allTableData.content];
      if (pageNum > allTableData?.pageNumber) {
        // console.log("new data 3")
        setAllTableData({
          pageNumber: pageNum,
          content: [...oldData, ...data],
        });
        if (existingPage > 1) {
          setExixstingPage(currentPage + 1);
        }
      }
    }
  }, [genericAllRowsDate]);

  // console.log(allTableData);
  useEffect(() => {
    if (!isFetching && resetDataAfteredit && genericAllRowsDate?.content) {
      const currentPageSize = (pageHistory - 1) * pageSize;
      const totalAllTableData = allTableData?.content.length;
      console.log(currentPageSize, currentPage, pageSize, "totalAllTableData");
      const replaceDataInRange = (start, end) => {
        console.log(allTableData?.content.slice(end), "sliced");
        return [
          ...allTableData?.content.slice(0, start),
          ...genericAllRowsDate?.content,
          ...allTableData?.content.slice(end),
        ];
      };
      const rangeStart = Math.floor(currentPageSize / 100) * 100;
      let rangeEnd = rangeStart + 100;
      // Ensure rangeEnd does not exceed the total available data length
      if (rangeEnd > totalAllTableData) {
        rangeEnd = totalAllTableData;
      }
      // console.log(rangeStart, rangeEnd,"rangeStart")
      if (currentPageSize <= 100 && totalAllTableData <= 100) {
        setAllTableData((prevState) => ({
          ...prevState,
          pageNumber: offset - 1,
          content: [...genericAllRowsDate?.content],
        }));
      } else if (
        totalAllTableData >= rangeStart &&
        totalAllTableData < rangeEnd
      ) {
        const newData = replaceDataInRange(rangeStart, totalAllTableData); // Replace data in range
        setAllTableData((prevState) => ({
          ...prevState,
          pageNumber: offset - 1,
          content: newData,
        }));
      } else {
        // Case: Replace a specific range of data (e.g., 100-200, 200-300)
        const newData = replaceDataInRange(rangeStart, rangeEnd);
        // console.log(newData,"cond 3")
        setAllTableData((prevState) => ({
          ...prevState,
          pageNumber: offset - 1,
          content: newData,
        }));
      }

      setDataAfterEdit(false);
    }
  }, [genericAllRowsDate?.content, isFetching, resetDataAfteredit]);

  const callAPInewPage = (type: string) => {
    if (type === "previous") {
      // if (
      //   pageSize * (currentPage - 1) === 0 &&
      //   genericAllRowsDate?.pageable?.pageNumber > 0
      // ) {
      //   let page = genericAllRowsDate?.pageable?.pageNumber;
      //   if (page === 0) {
      //     page = 1;
      //   }
      //   setOffset((p) => p - 1);
      // }
    } else if (type === "next") {
      if (
        pageSize * currentPage >= genericAllRowsDate?.numberOfElements &&
        genericAllRowsDate?.pageable?.pageNumber !==
          genericAllRowsDate?.totalPages
      ) {
        let page = genericAllRowsDate?.pageable?.pageNumber;
        if (page === 0) {
          page = 1;
        }
        setOffset((p) => p + 1);
        setExixstingPage(currentPage);
      }
    }
  };
  // console.log(pageSize,currentPage,existingPage,"==========>")
  useEffect(() => {
    setRows(genericAllRowsDate?.content ?? []);
    if (isLoadingGenericData || isFetching) {
      setIsloader(true);
    } else {
      setIsloader(false);
    }
    if (isLoadingGenericData || !genericAllRowsDate) {
      return;
    }
  }, [
    isLoadingGenericData,
    genericAllRowsDate,
    setIsloader,
    pageSize,
    isFetching,
  ]);

  const [rows, setRows] = useState<Entity[]>(genericAllRowsDate?.content ?? []);

  const onRowsChange = useOnRowsChanges<Entity>({
    draftRows,
    setDraftRows,
    setEditedRows,
    setInvalidDraftRows,
    setRows,
  });

  const onSave = useCallback(async () => {}, []);

  const sampleFun = () => {
    window.open("./sample/Generic.csv");
  };

  const sampleFunxlsx = () => {
    const link = document.createElement("a");
    link.href = `./sample/Stationary.XLSX`;
    link.download = "./sample/Stationary.XLSX";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const onCalculate = useCallback(async () => {}, []);
  const rowClasses = useMemo(() => {
    const classes: RowClassRules<any> = {};

    return classes;
  }, []);

  const onDelete = async () => {
    try {
      const idsObject = {
        ids: selectedRows?.map((item) => item.id),
      };

      const idToDelete = (idsObject as any)?.ids.map((id) => ({ id }));
      const updatedList = differenceBy(allTableData?.content, idToDelete, "id");
      await mutateAsync(idsObject);
      setAllTableData((prevState) => {
        return {
          ...prevState,
          content: [...updatedList],
        };
      });

      refetechGenericData();
      refetchGenericDashboardJobTrigger();
      toast.success(
        intl.formatMessage({ id: "Selected Rows are Deleted successfully" }),
      );

      setSelectedRows([]);
    } catch (error) {
      console.error(
        intl.formatMessage({ id: "Error during mutation:" }),
        error,
      );
      toast.error(intl.formatMessage({ id: "Something went wrong" }));
    }

    // setForceRerender((prev)=>prev+1)
  };
  const onAddRow = () => {
    setIsForm(!isForm);
    setEditedData(null);
  };

  const addComeBackToGrid = (action: string) => {
    setIsForm(false);
    refetechGenericData();
    const newpage = Math.ceil((currentPage * pageSize) / 100);
    console.log(newpage, "new page number");
    if (action === "add") {
      setOffset(1);
      setPageHistory(1);
    } else {
      setOffset(newpage);
      setPageHistory(currentPage);
    }
    setDataAfterEdit(true);
    // setExixstingPage(currentPage);
    refetechGenericData();
  };

  const leafElementsData = useMemo(() => {
    if (!orgTenantData) {
      return [];
    }

    return orgTenantData.map((data) => ({
      id: data.id,
      description: data.locationName,
    }));
  }, [orgTenantData]);

  const onEditForm = (params) => {
    setEditedData(params?.data);
    setIsForm(!isForm);
  };

  const onDeleteSingle = async (params) => {
    console.log(params?.data);
    try {
      const idsObject = {
        ids: [params?.data?.id],
      };

      await mutateAsync(idsObject);
      const remainingData = allTableData.content.filter(
        (item) => item.id !== params?.data?.id,
      );
      setAllTableData((prevState) => {
        return {
          ...prevState,
          content: [...remainingData],
        };
      });

      refetchGenericDashboardJobTrigger();
      refetechGenericData();
      toast.success("Row Deleted successfully");
      setSelectedRows([]);
    } catch (error) {
      console.error(
        intl.formatMessage({ id: "Error during mutation:" }),
        error,
      );
      toast.error(intl.formatMessage({ id: "Something went wrong" }));
    }
  };
  const updateDashboard = async () => {
    try {
      const tenantId = currentUser?.tenantId;
      const month = new Date().toLocaleString("en-US", { month: "long" });
      const year = new Date().getFullYear();
      const params = {
        tenantId: tenantId,
        monthName: month,
        year: year,
      };
      console.log(month, year);
      const response = await dashboardUpdate(params);
      toast.success(intl.formatMessage({ id: "Dashboards Updated" }));
    } catch (err) {
      toast.error(intl.formatMessage({ id: "Dashboard Update Failed" }));
    }
  };

  console.log("alldata", allTableData);
  return (
    <>
      {false ? (
        // <Loaders key={"loader"} />
        <Loaders />
      ) : (
        <>
          {!isForm ? (
            <>
              <div className="d-flex flex-wrap justify-content-between align-items-center ">
                <div
                  className="col-3 d-flex align-items-center"
                  style={{
                    backgroundColor: "",
                    height: "40px",
                    borderRadius: "27px",
                    width: "auto",
                    padding: "7px",
                    paddingRight: "15px",
                  }}
                >
                  {/* <TbTableFilled
                    className="fs-1 mx-2 my-0"
                    style={{ color: "#1BC5BD" }}
                  />{" "} */}
                  <>
                    {generic !== "Scope 1" &&
                    generic !== "Scope 2" &&
                    generic !== "Scope 3" ? (
                      <>
                        <h3 className="my-0">
                          {intl.formatMessage({ id: `${englishKey}` })}{" "}
                          {intl.formatMessage({ id: "TABLE" })}{" "}
                        </h3>
                      </>
                    ) : (
                      <>
                        <h3 className="my-0">
                          {intl.formatMessage({
                            id: "generic_calculator",
                          })}
                        </h3>
                      </>
                    )}
                  </>
                </div>

                <GHGHeader
                  rows={rows}
                  startDate={startDate}
                  endDate={endDate}
                  draftRows={draftRows as any}
                  onSave={onSave}
                  esgYear={esgYearstate}
                  onStartDateChange={setStartDate}
                  onEndDateChange={setEndDate}
                  onESGYearChange={setEsgYearstate}
                  handleIntervalChange={setSelectedInterval}
                  onAddNewRow={onAddRow}
                  onCalculate={onCalculate}
                  title=""
                  isPending={isPending}
                  showDelete={selectedRows?.length > 0}
                  selectedRows={selectedRows}
                  onDelete={onDelete}
                  sampleFun={sampleFun}
                  calId={19}
                  sampleFunxlsx={sampleFunxlsx}
                  calservice={"generic"}
                  exportService={"generic"}
                  testButton={false}
                  generic={"genScope1"}
                  genericScope={genericScope}
                  socialGen={generic}
                  updateDashboard={updateDashboard}
                />
              </div>

              <EditableGrid<
                | (Entity & {
                    mtOfCo2e?: string;
                    valueListMaxHeight?: number;
                    startDateNow?: string | undefined;
                    endDateNow?: string | undefined;
                    month?: string | undefined;
                    sourceLabel?: string;
                    pageNumber?: any;
                    content?: any;
                  })
                | any
              >
                data={
                  allTableData.content || []
                  // rows?.length > allTableData.content.length || currentPage == 1
                  //   ? rows
                  //   : allTableData.content || []
                }
                // data={rowss}
                ref={gridRef}
                rowClassesRules={rowClasses}
                onPaginationChange={handlePaginationChange}
                callAPInewPage={callAPInewPage}
                // isDisableNextButton={
                //   genericAllRowsDate?.totalPages ===
                //   genericAllRowsDate?.pageable?.pageNumber
                // }
                isDisableNextButton={false}
                pageSize={pageSize}
                suppressPaginationPanel={true}
                totalPage={genericAllRowsDate?.totalElements}
                existingPage={existingPage}
                columnConfig={[
                  // {
                  //   minWidth: 190,
                  //   headerValueGetter: () =>
                  //     intl.formatMessage({ id: "Source Id" }),
                  //   headerTooltip: intl.formatMessage({ id: "Source Id" }),
                  //   field: "sourceId",
                  //   // cellRenderer: TextCell,
                  //   editable: false,
                  //   headerClass: "img1",
                  //   cellStyle: {
                  //     fontFamily: "Inter",
                  //     fontSize: "15px",
                  //   },

                  //   checkboxSelection: true,
                  //   // headerCheckboxSelection:
                  //   //   genericAllRowsDate?.content?.length === 0 ? false : true,
                  //   headerCheckboxSelection:
                  //     genericAllRowsDate?.content?.length === 0 ? false : true,
                  // },
                  {
                    minWidth: 135,
                    headerTooltip: intl.formatMessage({ id: "Scope" }),
                    editable: false,
                    cellStyle: {
                      fontFamily: "Inter",
                      fontSize: "15px",
                    },
                    cellRenderer: (data) => {
                      switch (data?.data?.scopeType) {
                        case "scope1":
                          return "Scope 1";
                        case "scope2":
                          return "Scope 2";
                        case "scope3":
                          return "Scope 3";
                        default:
                          return data?.data?.scopeType;
                      }
                    },
                    headerValueGetter: () =>
                      intl.formatMessage({ id: "Scope" }),
                    field: "scopeType",
                    headerClass: "source-label-header img11",
                  },
                  {
                    headerValueGetter: () =>
                      intl.formatMessage({ id: "Location" }),
                    headerTooltip: intl.formatMessage({ id: "Location" }),

                    field: "sourceDescription",
                    // cellRenderer: TextCell,
                    minWidth: 200,
                    editable: false,
                    headerClass: "source-label-header img2",
                    cellStyle: {
                      fontFamily: "Inter",
                      fontSize: "15px",
                    },
                    cellRenderer: (params: any) => {
                      // Assuming `params.value` is the ID
                      const id = params.value;

                      // Find the matching object in the descriptionList
                      const foundItem = leafElementsData?.find(
                        (item) => item.id == id,
                      );
                      // Return the description if found, otherwise a fallback message
                      return foundItem
                        ? foundItem?.description
                        : "No description available";
                    },
                  },
                  // {
                  //   minWidth: 165,
                  //   headerValueGetter: () =>
                  //     intl.formatMessage({ id: "Location" }),
                  //   headerTooltip: intl.formatMessage({ id: "Location" }),
                  //   field: "location",
                  //   headerClass: "source-label-header img3",
                  //   cellEditor: "agRichSelectCellEditor",
                  //   editable: false,
                  //   cellEditorParams: {
                  //     allowTyping: true,
                  //     searchType: "match",
                  //     filterList: true,
                  //     highlightMatch: true,
                  //     valueListMaxHeight: 220,
                  //     values: [
                  //       "Please Select",
                  //       "California ",
                  //       "California ",
                  //       "California Office",
                  //     ],
                  //   } as IRichCellEditorParams,
                  //   cellStyle: {
                  //     fontFamily: "Inter",
                  //     fontSize: "15px",
                  //   },
                  // },
                  {
                    headerValueGetter: () => intl.formatMessage({ id: "Year" }),
                    headerTooltip: intl.formatMessage({ id: "Year" }),
                    headerClass: "source-label-header img4",

                    field: "year",
                    minWidth: 125,
                    // cellRenderer: (params) => {
                    //   if (params?.data?.fromDate) {
                    //     return dayjs(params.data.fromDate).format("YYYY");
                    //   } else {
                    //     return dayjs(startDate).format("YYYY");
                    //   }
                    // },
                    editable: false,
                    cellStyle: {
                      fontFamily: "Inter",
                      fontSize: "15px",
                    },
                  },
                  {
                    minWidth: 135,
                    headerName: "Value",
                    field: "month",
                    headerClass: "source-label-header img5",

                    headerValueGetter: () =>
                      intl.formatMessage({ id: "Month" }),
                    headerTooltip: intl.formatMessage({ id: "Month" }),
                    editable: false,
                    // cellRenderer: (data) => {
                    //   switch (data?.value) {
                    //     case "0":
                    //       return "January";
                    //     case "1":
                    //       return "February";
                    //     case "2":
                    //       return "March";
                    //     case "3":
                    //       return "April";
                    //     case "4":
                    //       return "May";
                    //     case "5":
                    //       return "June";
                    //     case "6":
                    //       return "July";
                    //     case "7":
                    //       return "August";
                    //     case "8":
                    //       return "September";
                    //     case "9":
                    //       return "October";
                    //     case "10":
                    //       return "November";
                    //     case "11":
                    //       return "December";
                    //     default:
                    //       return "";
                    //   }
                    // },

                    cellStyle: {
                      fontFamily: "Inter",
                      fontSize: "15px",
                    },
                  },
                  {
                    minWidth: 165,
                    headerClass: "source-label-header img6",

                    headerValueGetter: () =>
                      intl.formatMessage({ id: "Approach" }),
                    headerTooltip: intl.formatMessage({ id: "Approach" }),
                    field: "approach",
                    cellEditor: "agRichSelectCellEditor",
                    editable: false,
                    // cellEditorParams: {
                    //   allowTyping: true,
                    //   searchType: "match",
                    //   filterList: true,
                    //   highlightMatch: true,
                    //   valueListMaxHeight: 220,
                    //   values: [
                    //     "Please Select",
                    //     "Mass Based",
                    //     "Mass Based",
                    //     "Mass Based",
                    //   ],
                    // } as IRichCellEditorParams,
                    cellStyle: {
                      fontFamily: "Inter",
                      fontSize: "15px",
                    },
                    hide:
                      locationKey === "healthSafety" ||
                      locationKey === "genderEquality",
                  },
                  // {
                  //   minWidth: 145,
                  //   headerValueGetter: () =>
                  //     intl.formatMessage({ id: "Scope" }),
                  //   headerClass: "source-label-header img7",
                  //   headerTooltip: intl.formatMessage({ id: "Scope" }),
                  //   field: "scopeType",
                  //   cellEditor: "agRichSelectCellEditor",
                  //   editable: false,

                  //   // cellEditorParams: {
                  //   //   allowTyping: true,
                  //   //   searchType: "match",
                  //   //   filterList: true,
                  //   //   highlightMatch: true,
                  //   //   valueListMaxHeight: 220,
                  //   //   values: [
                  //   //     "Please Select",
                  //   //     "Scope 1",
                  //   //     "Scope 2",
                  //   //     "Scope 3",
                  //   //   ],
                  //   // } as IRichCellEditorParams,
                  //   cellStyle: {
                  //     fontFamily: "Inter",
                  //     fontSize: "15px",
                  //   },
                  // },
                  {
                    minWidth: 255,
                    headerClass: "source-label-header img8",

                    headerValueGetter: () =>
                      intl.formatMessage({ id: "Category" }),
                    headerTooltip: intl.formatMessage({ id: "Category" }),
                    field: "category",
                    cellEditor: "agRichSelectCellEditor",
                    editable: false,

                    cellRenderer: (params) => {
                      const value = params.value;
                      return value;
                    },
                    cellStyle: {
                      fontFamily: "Inter",
                      fontSize: "15px",
                    },
                  },
                  {
                    minWidth: 255,
                    headerClass: "source-label-header img9",

                    headerValueGetter: () =>
                      intl.formatMessage({ id: "Subcategory" }),
                    headerTooltip: intl.formatMessage({ id: "Subcategory" }),
                    field: "subCategory",
                    editable: false,

                    cellEditor: "agRichSelectCellEditor",

                    cellEditorParams: {
                      allowTyping: true,
                      searchType: "match",
                      filterList: true,
                      highlightMatch: true,
                      valueListMaxHeight: 220,
                      values: [
                        "Please Select",
                        "Fossils Fuels - natural Gas",
                        "On  Road Vehicles - Heavy Trucks",
                        "Passenger cars ",
                      ],
                    } as IRichCellEditorParams,
                    cellStyle: {
                      fontFamily: "Inter",
                      fontSize: "15px",
                    },
                  },
                  {
                    minWidth: 135,
                    headerName: "Value",
                    field: "subCategoryValue",
                    headerClass: "source-label-header img10",
                    cellStyle: {
                      fontFamily: "Inter",
                      fontSize: "15px",
                    },

                    headerValueGetter: () =>
                      intl.formatMessage({ id: "Value" }),
                    headerTooltip: intl.formatMessage({ id: "Value" }),
                    editable: false,
                  },
                  {
                    minWidth: 135,
                    headerTooltip: intl.formatMessage({ id: "Units" }),
                    editable: false,
                    cellStyle: {
                      fontFamily: "Inter",
                      fontSize: "15px",
                    },
                    headerValueGetter: () =>
                      intl.formatMessage({ id: "Units" }),
                    field: "units",
                    headerClass: "source-label-header img11",
                  },
                  {
                    headerValueGetter: () =>
                      intl.formatMessage({ id: "Emission Factor" }),
                    headerTooltip: intl.formatMessage({
                      id: "Emission Factor",
                    }),
                    headerClass: "source-label-header img12",

                    field: "emissionFactor",
                    // cellRenderer: TextCell,
                    // pinned: "right",
                    editable: false,
                    minWidth: 175,
                    cellStyle: {
                      fontFamily: "Inter",
                      fontSize: "15px",
                    },
                    hide:
                      locationKey === "healthSafety" ||
                      locationKey === "genderEquality" ||
                      locationKey === "governance",
                  },
                  {
                    minWidth: 165,
                    headerName: intl.formatMessage({ id: "Created Date" }),
                    field: "created_on",
                    headerClass: "source-label-header img10",
                    cellStyle: {
                      fontFamily: "Inter",
                      fontSize: "15px",
                    },
                    headerValueGetter: () =>
                      intl.formatMessage({ id: "Created Date" }),
                    headerTooltip: intl.formatMessage({ id: "Created Date" }),
                    editable: false,

                    // Formatter to convert epoch to "DD MMM YYYY"
                    valueFormatter: (params) => {
                      const value =
                        params?.value || params?.data?.last_updated_on;

                      if (!value) return "";

                      const epoch =
                        typeof value === "number" &&
                        value.toString().length === 10
                          ? value * 1000
                          : value;

                      const date = new Date(epoch);
                      const day = String(date.getDate()).padStart(2, "0");
                      const month = date.toLocaleString("en-US", {
                        month: "short",
                      });
                      const year = date.getFullYear();

                      return `${day}-${month}-${year}`;
                    },
                  },
                  {
                    headerValueGetter: () =>
                      intl.formatMessage({ id: "MT of CO2e" }),
                    headerTooltip: intl.formatMessage({
                      id: "MT of CO2e",
                    }),
                    headerClass: "source-label-header img13",

                    field: "mtOfCo2Equivalent",
                    // cellRenderer: TextCell,
                    pinned: "right",
                    editable: false,
                    width: 160,
                    cellStyle: {
                      backgroundColor: "#F4F4F4",
                      border: "solid 1px white",
                      boxShadow: "0px 0px 0px 1px #F4F4F4",
                      borderRadius: "2px",
                      fontFamily: "Inter",
                      fontSize: "15px",
                    },
                    hide:
                      locationKey === "healthSafety" ||
                      locationKey === "genderEquality" ||
                      locationKey === "governance",
                  },
                  {
                    width: 110,
                    pinned: "right",
                    headerTooltip: intl.formatMessage({ id: "Action" }),
                    headerValueGetter: () =>
                      intl.formatMessage({ id: "Action" }),
                    field: "action",
                    cellStyle: {
                      backgroundColor: "#F4F4F4",
                      margin: "1px",
                      border: "solid 1px white",
                      textAlign: "center",
                      borderRadius: "2px",
                      fontFamily: "Inter",
                    },

                    cellRenderer: (params: CustomCellRendererProps) => (
                      <EditGridActions
                        params={params}
                        onEdit={() => onEditForm(params)}
                        onDeleteSingle={() => onDeleteSingle(params)}
                        // editedRows={editedRows}
                        onDelete={onDelete}
                        selectedRows={selectedRows}
                        scope1={true}
                        generic={generic}
                      />
                    ),
                    editable: false,
                    filter: false,
                  },
                ]}
                selectionMode="multiple"
                className="mt-2 p-1 rounded"
                singleClickEdit={true}
                onRowsChange={onRowsChange}
                onSelectionChange={(event) => {
                  setSelectedRows(event.api.getSelectedRows());
                }}
              />
            </>
          ) : (
            <>
              <GenericCalculatorsForm
                onAddRow={onAddRow}
                generic={generic}
                editData={editedData}
                genericScope={genericScope}
                addComeBackToGrid={addComeBackToGrid}
                // categoryAllData={categoryAllData}
                // categoryAllDataRefetch={categoryAllDataRefetch}
                selectedRows={selectedRows}
                setIsForm={setIsForm}
                refetechGenericData={refetechGenericData}
                refetchGenericDashboardJobTrigger={
                  refetchGenericDashboardJobTrigger
                }
              />
            </>
          )}
        </>
      )}
    </>
  );
};

export default GenericComponentScope1;
