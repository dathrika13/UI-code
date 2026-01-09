import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import "react-data-grid/lib/styles.css";
import { textEditor, ColumnOrColumnGroup } from "react-data-grid";
import "../GHGTabsComponnet.scss";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  deleteWasteRow,
  getMobileData,
  useCreateMobileDataCalculator,
  useCreateMobileDataRow,
} from "../../api";
import "react-datepicker/dist/react-datepicker.css";
import dayjs from "dayjs";
import toast from "react-hot-toast";
import { FormattedMessage, useIntl } from "react-intl";
import { useAuth } from "@/app/modules/auth";
import { EditGridActions } from "@/app/components/EditableGrid/Renderers/EditGridActions";
import { CustomCellRendererProps } from "ag-grid-react";
import { EditableGrid, GridRefValue } from "@/app/components/EditableGrid";
import { TextCell } from "@/app/components/EditableGrid/Renderers/TextCell";
import { produce } from "immer";
import { RowClassRules } from "ag-grid-community";
import { GHGHeader } from "../../components/GhgHeader";
import { useGetCalculatorTypes } from "@/app/api/lookup/api";
import { useOnRowsChanges } from "@/app/hooks/useOnRowsChanges";
import { safeParse, string, value } from "valibot";
import { AxiosError } from "axios";
import { mobileSchema, wasteSchema } from "./Schema";
import { FaCar } from "react-icons/fa6";
// import { Loader } from "@/app/components/Loader";
import {
  useGetAllLeafNodes,
  useGetAllOrganizationByTenant,
} from "@/app/pages/Organisation-setup/api/api";
import { RiCreativeCommonsZeroLine } from "react-icons/ri";
import { differenceBy } from "lodash";
import { dashboardUpdate } from "@/app/pages/recommendations/api";

const Mobile = ({ locationIds }) => {
  const { currentUser, setIsloader } = useAuth();
  const intl = useIntl();
  const currentDraftIndex = useRef(0);
  const [allTableData, setAllTableData] = useState<any>({
    pageNumber: 0,
    content: [],
  });
  const [existingPage, setExixstingPage] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [offset, setOffset] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const gridRef = useRef<GridRefValue<any>>(null);

  const [esgYearstate, setEsgYearstate] = useState<Date>(new Date());
  const [startDate, setStartDate] = useState<Date>(new Date());
  const [endDate, setEndDate] = useState<Date>(new Date());
  const [selectedInterval, setSelectedInterval] = useState<string>("Daily");
  const [draftRows, setDraftRows] = useState<number[]>([]);
  const [invalidDraftRows, setInvalidDraftRows] = useState<number[]>([]);
  const [selectedRows, setSelectedRows] = useState<Entity[]>([]);
  const [editedRows, setEditedRows] = useState<number[]>([]);

  const { data: calculatorTypes } = useGetCalculatorTypes();

  const calculatorType = useMemo(() => {
    if (!calculatorTypes) {
      return;
    }
    return calculatorTypes.find(
      (item) => item.categoryValue === "Mobile Sources",
    )?.id;
  }, [calculatorTypes]);

  const params = {
    startDate: dayjs(startDate).format("YYYY-MM-DD"),
    toDate: dayjs(endDate).format("YYYY-MM-DD"),
    type: "Mobile Sources",
    tenantId: currentUser?.tenantId,
    period: selectedInterval,
    esg_year: dayjs(startDate).format("YYYY"),
  };

  const onDeleteSingle = async (params) => {};

  // get
  const {
    isLoading,
    data: mobileData,
    refetch,
  } = useQuery({
    queryKey: [
      "get-mobile-data",
      esgYearstate,
      startDate,
      endDate,
      selectedInterval,
      currentUser?.tenantId,
      offset,
      locationIds,
    ],
    queryFn: () =>
      getMobileData({
        type: "Mobile Sources",
        tenantId: currentUser?.tenantId,
        period: selectedInterval,
        startDate: dayjs(startDate).format("YYYY-MM-DD"),
        toDate: dayjs(endDate).format("YYYY-MM-DD"),
        esg_year: dayjs(startDate).format("YYYY"),
        page: offset,
        locationIds: locationIds,
      }),
    refetchOnWindowFocus: false,
    staleTime: 100000,
    retry: 0,
  });

  const { mutateAsync: deleteRow } = useMutation({
    mutationKey: ["delete-row"],
    mutationFn: ({ id }: { id: number }) => deleteWasteRow(id),
  });

  const [rows, setRows] = useState<any>(mobileData?.content ?? []);

  const onRowsChange = useOnRowsChanges<Entity>({
    draftRows,
    setDraftRows,
    setEditedRows,
    setInvalidDraftRows,
    setRows,
  });

  useEffect(() => {
    if (isLoading) {
      setIsloader(true);
    } else {
      setIsloader(false);
    }
    if (isLoading || !mobileData) {
      return;
    }
    setRows(mobileData?.content ?? []);
  }, [isLoading, mobileData]);

  useEffect(() => {
    if (!mobileData?.content) {
      return; // Return if there's no content
    }

    const data = mobileData.content;
    const pageNum = mobileData?.pageable?.pageNumber;

    // console.log("======>", allTableData, genericAllRowsDate);

    if (allTableData?.content?.length === 0) {
      setAllTableData({
        content: data,
        pageNumber: pageNum,
      });
    } else {
      if (pageNum > allTableData?.pageNumber) {
        setAllTableData((prev) => ({
          pageNumber: pageNum,
          content: [...prev.content, ...data],
        }));
        console.log(existingPage, currentPage, "dfdfdfdfd");
        if (existingPage > 1) {
          setExixstingPage(currentPage + 1);
        }
      }
    }
  }, [allTableData, mobileData]);

  const { mutateAsync } = useCreateMobileDataRow();
  const { mutateAsync: claculateMobile, isPending } =
    useCreateMobileDataCalculator();

  const onSave = useCallback(async () => {
    if (invalidDraftRows.length !== 0) {
      toast.error(intl.formatMessage({ id: "Invalid data, please resolve!" }));
      return;
    }
    const arrayPayload: any[] = [];
    for (const index of draftRows) {
      const _row = rows[index];
      if (!_row.totalMiles || !_row.co2_Equivalent) {
        continue;
      }
      const payload: any = {
        ..._row,
        fromDate: new Date(_row?.fromDate).getTime(),
        toDate: new Date(_row?.toDate).getTime(),
        calculatorType: calculatorType!,
        period: selectedInterval,
        esgYear: Number(_row?.esgYear),
        scopeType: "Scope 1",
        emission_units: "KG",
        fuelUsage: _row.fuelUsage!,
        vehicleYear: _row.vehicleYear!,
        onRoadNonRoad: _row.onRoadNonRoad!,
        sourceId: _row.sourceId!,
        sourceDescription: _row.sourceDescription!,
        vehicleType: _row.vehicleType!,
        units: _row.units!,
        totalMiles: _row.totalMiles!,
        co2_Equivalent_Units: "metric ton",
        co2_Equivalent: _row?.co2_Equivalent!,
      };
      arrayPayload.push(payload);
    }
    if (arrayPayload.length === 0) {
      toast("Nothing to Save!");
      return;
    }
    await mutateAsync(arrayPayload);
    toast.success(intl.formatMessage({ id: "Saved Calculated Values" }));
    refetch();
    setDraftRows([]);
  }, [
    calculatorType,
    draftRows,
    invalidDraftRows.length,
    mutateAsync,
    rows,
    selectedInterval,
    refetch,
    setDraftRows,
  ]);

  const onCalculate = useCallback(async () => {
    for await (const rowIndex of draftRows) {
      const _rowToCalculate = rows[rowIndex];
      if (!_rowToCalculate) {
        return;
      }

      if (
        !_rowToCalculate.totalMiles ||
        _rowToCalculate.sourceDescription === "Please Select" ||
        _rowToCalculate.onRoadNonRoad === "Please Select" ||
        _rowToCalculate.vehicleType === "Please Select"
      ) {
        toast.error(
          intl.formatMessage({ id: "Please fill all the required fields" }),
        );
        return;
      }
      if (
        currentUser?.tenantId === null ||
        currentUser?.tenantId === undefined
      ) {
        return;
      }

      const payload = {
        ..._rowToCalculate,
        calculatorType: "Mobile Sources",
        fromDate: dayjs(startDate).format("YYYY-MM-DD"),
        toDate: dayjs(endDate).format("YYYY-MM-DD"),
        tenantId: currentUser?.tenantId,
        period: selectedInterval,
        esgYear: dayjs(startDate).format("YYYY"),
        fuelUsage: _rowToCalculate.fuelUsage!,
        vehicleYear: _rowToCalculate.vehicleYear!,
        onRoadNonRoad: _rowToCalculate.onRoadNonRoad!,
        sourceId: _rowToCalculate.sourceId!,
        sourceDescription: _rowToCalculate.sourceDescription!,
        vehicleType: _rowToCalculate.vehicleType!,
        units: _rowToCalculate.units!,
        totalMiles: _rowToCalculate.totalMiles!,
      };

      try {
        const validationResult = safeParse(mobileSchema, payload);
        if (!validationResult.success) {
          setInvalidDraftRows((prev) => [...prev, rowIndex]);
          continue;
        }
        const result = await claculateMobile([payload]);
        const calculatedValue = result.data[0]?.co2_Emissions;
        const calculatedValuencoE = result.data[0]?.co2_Equivalent;

        setRows((rows: any) => {
          const newRows = produce(rows, (draft) => {
            draft[rowIndex] = {
              ...payload,
              co2_Emissions: calculatedValue,
              co2_Equivalent: calculatedValuencoE,
            };
          });

          return newRows;
        });
      } catch (e) {
        if (e instanceof AxiosError) {
          toast.error(e.response?.data?.message ?? "Server Error");
        }
      }
    }
  }, [
    claculateMobile,
    currentUser?.tenantId,
    draftRows,
    endDate,
    esgYearstate,
    rows,
    selectedInterval,
    startDate,
  ]);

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
      toast.success(intl.formatMessage({ id: "Dashboard Updated" }));
    } catch (err) {
      toast.error(intl.formatMessage({ id: "Dashboard Update Failed" }));
    }
  };
  const rowClasses = useMemo(() => {
    const classes: RowClassRules<any> = {
      "validation-error": (params) => {
        if (
          draftRows.includes(params.rowIndex) &&
          invalidDraftRows.includes(params.rowIndex)
        ) {
          return true;
        }

        return false;
      },
    };

    return classes;
  }, [draftRows, invalidDraftRows]);

  const onEdit = useCallback(
    async (rowId: number) => {
      if (rowId === null) {
        return;
      }
      const _rowToSave = rows[rowId];
      if (
        !_rowToSave ||
        _rowToSave.sourceDescription === "Please Select" ||
        _rowToSave.onRoadNonRoad === "Please Select" ||
        _rowToSave.vehicleType === "Please Select"
      ) {
        toast.error(
          intl.formatMessage({ id: "Please fill all the required fields" }),
        );
        return;
      }

      const payload: any = {
        ..._rowToSave,
        calculatorType: calculatorType!,
        period: selectedInterval,
        fuelUsage: _rowToSave.fuelUsage!,
        vehicleYear: _rowToSave.vehicleYear!,
        onRoadNonRoad: _rowToSave.onRoadNonRoad!,
        sourceId: _rowToSave.sourceId!,
        sourceDescription: _rowToSave.sourceDescription!,
        vehicleType: _rowToSave.vehicleType!,
        units: _rowToSave.units!,
        totalMiles: _rowToSave.totalMiles!,
      };

      const calculatedData = await claculateMobile([
        { ...payload, calculatorType: "Mobile Sources" },
      ]);

      payload["co2_Emissions"] = calculatedData.data?.[0].co2_Emissions;
      payload["co2_Equivalent"] = calculatedData.data?.[0].co2_Equivalent;
      const savedData = await mutateAsync([{ ...payload }]);

      setEditedRows((prev) => {
        const _p = [...prev];
        const _index = _p.indexOf(rowId);
        if (_index === null) {
          return _p;
        }
        _p.splice(_index);

        return _p;
      });

      setRows((prev) => {
        const _newRows = produce(prev, (draft) => {
          draft[rowId] = savedData.data[0] as any;
        });

        return _newRows;
      });
      toast.success(intl.formatMessage({ id: "Data Updated!" }));
    },
    [calculatorType, claculateMobile, mutateAsync, rows, selectedInterval],
  );

  const onDelete = useCallback(async () => {
    for await (const [index, row] of selectedRows.entries()) {
      if (!!row.id) {
        await deleteRow({ id: row.id });
      } else {
        setRows((rows) => {
          // const newRows = produce(rows, (draft) => {
          //   draft.splice(index, 1);
          // });
          const newRows = rows?.filter(
            (item1) =>
              !selectedRows.some((item2) => item2.rowId === item1.rowId),
          );

          return newRows;
        });
      }
    }
    const idsObject = {
      ids: selectedRows?.map((item) => item.id),
    };
    const idToDelete = (idsObject as any)?.ids.map((id) => ({ id }));
    const updatedList = differenceBy(allTableData?.content, idToDelete, "id");
    setAllTableData((prevState) => {
      return {
        ...prevState,
        content: [...updatedList],
      };
    });
    refetch();
    setSelectedRows([]);
    setDraftRows([]);
  }, [deleteRow, refetch, selectedRows, setDraftRows]);

  const handlePaginationChange = useCallback(
    (pageNumber: number, pageSize: number) => {
      setCurrentPage(pageNumber);
      setPageSize(pageSize);
      console.log("Current Page:", pageNumber);
      console.log("Page Size:", pageSize);
    },
    [],
  );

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
        pageSize * currentPage >= mobileData?.numberOfElements &&
        mobileData?.pageable?.pageNumber !== mobileData?.totalPages
      ) {
        let page = mobileData?.pageable?.pageNumber;
        if (page === 0) {
          page = 1;
        }
        setOffset((p) => p + 1);
        setExixstingPage(currentPage);
      }
    }
  };

  const onAddRow = useCallback(() => {
    if (draftRows.length < 100) {
      if (selectedRows.length > 0) {
        toast.error(
          intl.formatMessage({ id: "Please de-select before proceeding." }),
        );
        return;
      }
      const _row = {
        rowId: Math.floor(1000 + Math.random() * 9000),
        fuelUsage: 0,
        vehicleYear: "",
        onRoadNonRoad: "",
        sourceId: "",
        sourceDescription: "",
        vehicleType: "",
        units: "",
        totalMiles: 0,
        co2_Emissions: null,
        startDateNow: dayjs(startDate).format("YYYY-MM-DD"),
        endDateNow: dayjs(endDate).format("YYYY-MM-DD"),
      };
      const newRows = produce(rows, (draft: any[]) => {
        draft?.unshift(_row as any);
        const newRowIndex = currentDraftIndex.current;
        currentDraftIndex.current++;
        setDraftRows((prev) => [...prev, newRowIndex]);
      });
      setRows(newRows);
    } else {
      toast.error(intl.formatMessage({ id: "Limit completed" }));
    }
  }, [rows, selectedRows.length]);

  const { data: orgTenantData } = useGetAllLeafNodes(
    currentUser?.tenantId,
    currentUser?.userId,
  );
  const leafElementsData = useMemo(() => {
    if (!orgTenantData) {
      return [];
    }

    return orgTenantData.map((data) => ({
      id: data.id,
      description: data.locationName,
    }));
  }, [orgTenantData]);

  const sampleFun = () => {
    window.open("./sample/Mobile.csv");
  };

  const sampleFunxlsx = () => {
    const link = document.createElement("a");
    link.href = `./sample/Mobile.XLSX`;
    link.download = "./sample/Mobile.XLSX";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  var yearsList: string[] = [];

  for (let i = 1970; i <= new Date().getFullYear(); i++) {
    yearsList.push(i.toString());
  }

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center">
        <div
          className="col-5 d-flex align-items-center"
          style={{
            backgroundColor: "",
            height: "40px",
            borderRadius: "27px",
            width: "auto",
            padding: "7px",
            paddingRight: "15px",
          }}
        >
          <h3 className="mt-5 ">
            {" "}
            {intl.formatMessage({
              id: "Mobile Sources",
            })}
          </h3>
        </div>

        <GHGHeader
          testButton={false}
          startDate={startDate}
          rows={rows || []}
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
          showDelete={selectedRows.length > 0}
          onDelete={onDelete}
          sampleFun={sampleFun}
          calId={12}
          calservice={"mobilecalculator"}
          sampleFunxlsx={sampleFunxlsx}
          selectedRows={selectedRows}
          exportService={"Mobile Sources"}
          updateDashboard={updateDashboard}
        />
      </div>

      <EditableGrid<
        Entity & {
          actions?: string;
          fuelUsage?: number;
          vehicleYear?: number | string;
          onRoadNonRoad?: string;
          sourceId?: string;
          sourceDescription?: string;
          vehicleType?: string;
          units?: string;
          totalMiles?: number;
          startDateNow?: string | undefined;
          endDateNow?: string | undefined;
        }
      >
        data={
          rows?.length > allTableData.content.length || currentPage == 1
            ? rows
            : allTableData.content || []
        }
        ref={gridRef}
        rowClassesRules={rowClasses}
        onPaginationChange={handlePaginationChange}
        callAPInewPage={callAPInewPage}
        isDisableNextButton={false}
        pageSize={pageSize}
        suppressPaginationPanel={true}
        totalPage={mobileData?.totalElements}
        existingPage={existingPage}
        columnConfig={[
          {
            minWidth: 195,
            checkboxSelection: true,

            headerCheckboxSelection: rows?.length === 0 ? false : true,

            headerValueGetter: () =>
              intl.formatMessage({ id: "Source Description" }),
            headerTooltip: intl.formatMessage({ id: "Source Description" }),
            field: "sourceDescription",
            cellEditor: "agSelectCellEditor",
            cellEditorParams: () => {
              const leafs = leafElementsData;
              const valuesList = leafs?.map((ele) => ele.description);
              return {
                highlightMatch: true,
                valueListMaxHeight: 400,
                values: ["Please Select", ...valuesList],
              };
            },
            valueGetter: (params) => {
              return params.data?.sourceDescription;
            },

            valueSetter: (params) => {
              const sourceDescription = params.newValue;

              if (!sourceDescription) {
                return false;
              }

              const sourceIdValue = leafElementsData.find(
                (element) => element.description === sourceDescription,
              );

              params.data.sourceDescription = sourceDescription;

              params.data.sourceId = sourceIdValue?.id.toString() ?? "";
              return true;
            },
          },

          {
            headerValueGetter: () => intl.formatMessage({ id: "From Date" }),
            headerTooltip: intl.formatMessage({ id: "From Date" }),
            field: "startDateNow",
            minWidth: 175,
            cellRenderer: (params) => {
              if (params?.data?.fromDate) {
                return dayjs(params.data.fromDate).format("YYYY-MM-DD");
              } else {
                return dayjs(startDate).format("YYYY-MM-DD");
              }
            },
            editable: false,
          },
          {
            headerValueGetter: () => intl.formatMessage({ id: "To Date" }),
            headerTooltip: intl.formatMessage({ id: "To Date" }),
            field: "endDateNow",
            minWidth: 175,
            cellRenderer: (params) => {
              if (params?.data?.toDate) {
                return dayjs(params.data.toDate).format("YYYY-MM-DD");
              } else {
                return dayjs(endDate).format("YYYY-MM-DD");
              }
            },
            editable: false,
          },
          // {
          //   minWidth: 180,
          //   headerValueGetter: () => intl.formatMessage({ id: "Source Id" }),
          //   headerTooltip: intl.formatMessage({ id: "Source Id" }),
          //   field: "sourceId",
          //   sortingOrder: [null],
          //   // cellRenderer: TextCell,
          //   editable: false,
          // },
          {
            minWidth: 205,

            headerValueGetter: () =>
              intl.formatMessage({ id: "On Raod (or) Non Road" }),
            headerTooltip: intl.formatMessage({
              id: "On Raod (or) Non Road",
            }),
            field: "onRoadNonRoad",
            cellEditor: "agSelectCellEditor",
            cellEditorParams: {
              values: ["Please Select", "OnRoad", "NonRoad"],
            },
          },
          {
            minWidth: 140,

            headerValueGetter: () => intl.formatMessage({ id: "Vehicle Type" }),
            headerTooltip: intl.formatMessage({ id: "Vehicle Type" }),
            field: "vehicleType",
            cellEditor: "agSelectCellEditor",
            cellEditorParams: (params) => {
              const x = params.data.onRoadNonRoad;
              if (x === "OnRoad") {
                return {
                  highlightMatch: true,
                  valueListMaxHeight: 200,
                  values: [
                    "Please Select",
                    "Passenger Cars - Gasoline",
                    "Passenger Cars - Diesel",
                    "Light-Duty Trucks - Gasoline",
                    "Light-Duty Trucks - Diesel",
                    "Light-Duty Cars - Methanol",
                    "Light-Duty Cars - Ethanol",
                    "Light-Duty Cars - CNG",
                    "Light-Duty Cars - LPG",
                    "Light-Duty Cars - Biodiesel",
                    "Light-Duty Trucks - Ethanol",
                    "Light-Duty Trucks - CNG",
                    "Light-Duty Trucks - LNG",
                    "Light-Duty Trucks - Biodiesel",
                    "Medium-Duty Trucks - CNG",
                    "Medium-Duty Trucks - LPG",
                    "Medium-Duty Trucks - LNG",
                    "Medium-Duty Trucks - Biodiesel",
                    "Heavy-Duty Trucks - Methanol",
                    "Heavy-Duty Trucks - Ethanol",
                    "Heavy-Duty Trucks - CNG",
                    "Heavy-Duty Trucks - LPG",
                    "Heavy-Duty Trucks - LNG",
                    "Heavy-Duty Trucks - Biodiesel",
                    "Buses - Methanol",
                    "Buses - Ethanol",
                    "Buses - CNG",
                    "Buses - LPG",
                    "Buses - LNG",
                    "Buses - Biodiesel",
                  ],
                };
              }
              return {
                highlightMatch: true,
                valueListMaxHeight: 200,
                values: [
                  "Please Select",
                  "Ships and Boats - Residual Fuel Oil",
                  "Ships and Boats - Gasoline (2 stroke)",
                  "Ships and Boats - Gasoline (4 stroke)",
                  "Ships and Boats - Diesel",
                  "Locomotives - Diesel",
                  "Aircraft - Jet Fuel",
                  "Aircraft - Aviation Gasoline",
                  "Agricultural Equipment - Gasoline (2 stroke)",
                  "Agricultural Equipment - Gasoline (4 stroke)",
                  "Agricultural Equipment - Gasoline Off Road Trucks",
                  "Agricultural Equipment - Diesel Equipment",
                  "Agricultural Equipment - Diesel Off Road Trucks",
                  "Agricultural Equipment - LPG",
                  "Construction/Mining Equipment - Gasoline (2 stroke)",
                  "Construction/Mining Equipment - Gasoline (4 stroke)",
                  "Construction/Mining Equipment - Gasoline Off Road Trucks",
                  "Construction/Mining Equipment - Diesel Equipment",
                  "Construction/Mining Equipment - Diesel Off Road Trucks",
                  "Construction/Mining Equipment - LPG",
                  "Lawn and Garden Equipment - Gasoline (2 stroke)",
                  "Lawn and Garden Equipment - Gasoline (4 stroke)",
                  "Lawn and Garden Equipment - Diesel",
                  "Lawn and Garden Equipment - LPG",
                  "Airport Equipment - Gasoline",
                  "Airport Equipment - Diesel",
                  "Airport Equipment - LPG",
                  "Industrial/Commercial Equipment - Gasoline (2 stroke)",
                  "Industrial/Commercial Equipment - Gasoline (4 stroke)",
                  "Industrial/Commercial Equipment - Diesel",
                  "Industrial/Commercial Equipment - LPG",
                  "Logging Equipment - Gasoline (2 stroke)",
                  "Logging Equipment - Gasoline (4 stroke)",
                  "Logging Equipment - Diesel",
                  "Railroad Equipment - Gasoline",
                  "Railroad Equipment - Diesel",
                  "Railroad Equipment - LPG",
                  "Recreational Equipment - Gasoline (2 stroke)",
                  "Recreational Equipment - Gasoline (4 stroke)",
                  "Recreational Equipment - Diesel",
                  "Recreational Equipment - LPG",
                ],
              };
            },
          },
          {
            minWidth: 140,
            headerValueGetter: () => intl.formatMessage({ id: "Vehicle Year" }),
            headerTooltip: intl.formatMessage({ id: "Vehicle Year" }),
            field: "vehicleYear",
            cellEditor: "agSelectCellEditor",
            cellEditorParams: {
              valueListMaxHeight: 200,
              // value: yearsList,
              values: [
                "1970",
                "1971",
                "1972",
                "1973",
                "1974",
                "1975",
                "1976",
                "1977",
                "1978",
                "1979",
                "1980",
                "1981",
                "1982",
                "1983",
                "1984",
                "1985",
                "1986",
                "1987",
                "1988",
                "1989",
                "1990",
                "1991",
                "1992",
                "1993",
                "1994",
                "1995",
                "1996",
                "1997",
                "1998",
                "1999",
                "2000",
                "2001",
                "2002",
                "2003",
                "2004",
                "2005",
                "2006",
                "2007",
                "2008",
                "2009",
                "2010",
                "2011",
                "2012",
                "2013",
                "2014",
                "2015",
                "2016",
                "2017",
                "2018",
                "2019",
                "2020",
                "2021",
                "2022",
                "2023",
                "2024",
              ],
            },
          },
          {
            minWidth: 140,
            headerValueGetter: () => intl.formatMessage({ id: "Fuel Usage" }),
            headerTooltip: intl.formatMessage({ id: "Fuel Usage" }),
            field: "fuelUsage",
            // cellRenderer: TextCell,
          },
          {
            minWidth: 110,
            headerValueGetter: () => intl.formatMessage({ id: "Units" }),
            headerTooltip: intl.formatMessage({ id: "Units" }),
            field: "units",
            cellEditor: "agSelectCellEditor",
            cellEditorParams: {
              highlightMatch: true,
              valueListMaxHeight: 200,
              values: ["gal"],
            },
          },
          {
            minWidth: 150,

            headerValueGetter: () =>
              intl.formatMessage({ id: "Miles Traveled" }),
            headerTooltip: intl.formatMessage({ id: "Miles Traveled" }),
            field: "totalMiles",
            // cellRenderer: TextCell,
          },
          // {
          //   headerTooltip: intl.formatMessage({ id: "CO2 Emissions (kg)" }),
          //   headerValueGetter: () =>
          //     intl.formatMessage({ id: "CO2 Emissions (kg)" }),
          //   headerName: "CO2 Emissions (kg)",
          //   field: "co2_Emissions",
          //   editable: false,
          // },
          {
            minWidth: 190,

            headerName: "CO2 Equivalent",
            field: "co2_Equivalent",
            headerValueGetter: () =>
              intl.formatMessage({ id: "CO2 Equivalent (Mt)" }),
            headerTooltip: intl.formatMessage({ id: "CO2 Equivalent (Mt)" }),
            editable: false,
          },
          {
            minWidth: 130,

            headerTooltip: intl.formatMessage({ id: "ACTIONS" }),
            headerValueGetter: () => intl.formatMessage({ id: "ACTIONS" }),
            field: "actions",
            cellRenderer: (params: CustomCellRendererProps) => (
              <EditGridActions
                params={params}
                onEdit={onEdit}
                onDelete={onDelete}
                editedRows={editedRows}
                onDeleteSingle={onDeleteSingle}
              />
            ),
            editable: false,
          },
        ]}
        selectionMode="multiple"
        className="mt-2"
        singleClickEdit={true}
        onRowsChange={onRowsChange}
        onSelectionChange={(event) => {
          setSelectedRows(event.api.getSelectedRows());
        }}
      />
    </>
  );
};

export default Mobile;
