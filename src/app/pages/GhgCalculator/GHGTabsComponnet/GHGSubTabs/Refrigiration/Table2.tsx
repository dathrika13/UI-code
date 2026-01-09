import { textEditor } from "react-data-grid";
import { useAuth } from "@/app/modules/auth";
import { useMutation, useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import { useIntl, FormattedMessage } from "react-intl";
import {
  AcData,
  deleteWasteRow,
  useCreateAc1DataCalculator2,
  useCreateFireDataRow,
} from "../../../api";

import { GHGHeader } from "../../../components/GhgHeader";
import { Loader } from "@/app/components/Loader";
import { EditableGrid, GridRefValue } from "@/app/components/EditableGrid";
import { TextCell } from "@/app/components/EditableGrid/Renderers/TextCell";
import { EditGridActions } from "@/app/components/EditableGrid/Renderers/EditGridActions";
import { produce } from "immer";
import { CustomCellRendererProps } from "ag-grid-react";
import { useGetCalculatorTypes } from "@/app/api/lookup/api";
import { useOnRowsChanges } from "@/app/hooks/useOnRowsChanges";
import { RowClassRules } from "ag-grid-community";
import { safeParse } from "valibot";
import { AxiosError } from "axios";
import { fireSchema2 } from "../Schema";
import { useGetAllLeafNodes } from "@/app/pages/Organisation-setup/api/api";
import { differenceBy } from "lodash";

import { MdOutlineCo2 } from "react-icons/md";
import { dashboardUpdate } from "@/app/pages/recommendations/api";

const Table2 = ({ locationIds }) => {
  const { currentUser, setIsloader } = useAuth();
  const [esgYearstate, setEsgYearstate] = useState<Date>(new Date());

  const [startDate, setStartDate] = useState<Date>(new Date());
  const [endDate, setEndDate] = useState<Date>(new Date());
  const [selectedInterval, setSelectedInterval] = useState<string>("Daily");

  const [draftRows, setDraftRows] = useState<number[]>([]);
  const [editedRows, setEditedRows] = useState<number[]>([]);
  const [selectedRows, setSelectedRows] = useState<Entity[]>([]);
  const [deletedRows, setDeletedRows] = useState<number[]>([]);
  const gridRef = useRef<GridRefValue<any>>(null);
  const [invalidDraftRows, setInvalidDraftRows] = useState<number[]>([]);
  const intl = useIntl();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [offset, setOffset] = useState(1);
  const [existingPage, setExixstingPage] = useState(1);
  const [allTableData, setAllTableData] = useState<any>({
    pageNumber: 0,
    content: [],
  });
  const { data: calculatorTypes } = useGetCalculatorTypes();

  const calculatorType = useMemo(() => {
    if (!calculatorTypes) {
      return;
    }

    return calculatorTypes.find(
      (item) => item.categoryValue === "Refrigination and AC",
    )?.id;
  }, [calculatorTypes]);
  const {
    isLoading,
    data: Ac2,
    refetch,
  } = useQuery({
    queryKey: [
      "get-ac-data",
      esgYearstate,
      startDate,
      endDate,
      selectedInterval,
      currentUser?.tenantId,
      offset,

      locationIds,
    ],
    queryFn: () =>
      AcData({
        startDate: dayjs(startDate).format("YYYY-MM-DD"),
        toDate: dayjs(endDate).format("YYYY-MM-DD"),
        type: "Refrigination and AC",
        tenantId: currentUser?.tenantId,
        period: selectedInterval,
        esg_year: dayjs(startDate).format("YYYY"),
        category: "Simplified Material Balance",
        page: offset,

        locationIds: locationIds,
      }),
  });

  const { mutateAsync: deleteRow } = useMutation({
    mutationKey: ["delete-row"],
    mutationFn: ({ id }: { id: number }) => deleteWasteRow(id),
  });

  const { mutateAsync } = useCreateFireDataRow();
  const { mutateAsync: claculateAc2, isPending } =
    useCreateAc1DataCalculator2();

  const [rows, setRows] = useState<any>(Ac2?.content ?? []);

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
    if (isLoading || !Ac2) {
      setRows([]);
      return;
    }
    setRows(Ac2?.content ?? []);
    // setRows(Ac2);
  }, [isLoading, Ac2]);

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
      "deleted-row": (params) => {
        if (deletedRows.includes(params.rowIndex)) {
          return true;
        }
        return false;
      },
    };

    return classes;
  }, [deletedRows, draftRows, invalidDraftRows]);

  const onSave = useCallback(async () => {
    if (invalidDraftRows.length !== 0) {
      toast.error(intl.formatMessage({ id: "Invalid data, please resolve!" }));
      return;
    }
    const arrayPayload: FireSuppPayload2[] = [];
    for (const index of draftRows) {
      const _row = rows[index];
      if (
        !_row.disposedUnitsRecovered ||
        _row.co2_Equivalent === null ||
        _row.co2_Equivalent === undefined
      ) {
        continue;
      }
      const payload: FireSuppPayload2 = {
        ..._row,
        fromDate: new Date(_row?.fromDate).getTime(),
        toDate: new Date(_row?.toDate).getTime(),
        calculatorType: calculatorType!,
        period: selectedInterval,
        esgYear: Number(_row?.esgYear),
        scopeType: "Scope 1",
        emission_units: "KG",
        n2o_Emission_Units: "kg",
        ch4_Emission_Units: "kg",
        co2_Emission_Units: "kg",
        co2_Equivalent_Units: "metric ton",
        category: "Simplified Material Balance",
        co2_Equivalent: _row?.co2_Equivalent!,
        gas: _row.gas!,
        // gasGwp: _row.gasGwp!,
        newUnitsCharge: _row.newUnitsCharge!,
        newUnitsCapacity: _row.newUnitsCapacity!,
        existingUnitsRecharge: _row.existingUnitsRecharge!,
        disposedUnitsCapacity: _row.disposedUnitsCapacity!,
        disposedUnitsRecovered: _row.disposedUnitsRecovered!,
        startDateNow: dayjs(startDate).format("YYYY-MM-DD"),
        endDateNow: dayjs(endDate).format("YYYY-MM-DD"),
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

  const onCalculate = useCallback(async () => {
    for await (const rowIndex of draftRows) {
      const _rowToCalculate = rows[rowIndex];
      if (!_rowToCalculate) {
        return;
      }

      if (
        !_rowToCalculate.disposedUnitsCapacity ||
        _rowToCalculate.sourceDescription === "Please Select" ||
        _rowToCalculate.gas === "Please Select"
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
        calculatorType: "Refrigination and AC",
        fromDate: dayjs(startDate).format("YYYY-MM-DD"),
        toDate: dayjs(endDate).format("YYYY-MM-DD"),
        tenantId: currentUser?.tenantId,
        period: selectedInterval,
        esgYear: dayjs(startDate).format("YYYY"),
        gas: _rowToCalculate.gas!,
        // gasGwp: _rowToCalculate.gasGwp!,
        category: "Simplified Material Balance",
        newUnitsCharge: _rowToCalculate.newUnitsCharge!,
        newUnitsCapacity: _rowToCalculate.newUnitsCapacity!,
        existingUnitsRecharge: _rowToCalculate.existingUnitsRecharge!,
        disposedUnitsCapacity: _rowToCalculate.disposedUnitsCapacity!,
        disposedUnitsRecovered: _rowToCalculate.disposedUnitsRecovered!,
        scopeType: "Scope 1",

        // units: "lb",
      };

      try {
        const validationResult = safeParse(fireSchema2, payload);
        if (!validationResult.success) {
          setInvalidDraftRows((prev) => [...prev, rowIndex]);
          continue;
        }
        const result = await claculateAc2([payload]);
        const calculatedValueCo2 = result.data[0]?.co2_Emissions;
        const calculatedValueCh4 = result.data[0]?.ch4_Emissions;
        const calculatedValueN2o = result.data[0]?.n2o_Emissions;
        const calculatedValueE = result.data[0]?.co2_Equivalent;

        setRows((rows) => {
          const newRows = produce(rows, (draft) => {
            draft[rowIndex] = {
              ...payload,
              co2_Emissions: calculatedValueCo2,
              ch4_Emissions: calculatedValueCh4,
              n2o_Emissions: calculatedValueN2o,
              co2_Equivalent: calculatedValueE,
            };
          });

          return newRows;
        });
      } catch (e) {
        if (e instanceof AxiosError) {
          toast.error(
            e.response?.data?.message ??
              `${intl.formatMessage({ id: "Server Error" })})`,
          );
        }
      }
    }
  }, [
    claculateAc2,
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

  const onDeleteSingle = async (params) => {};

  const onEdit = useCallback(
    async (rowId: number) => {
      if (rowId === null) {
        return;
      }
      const _rowToSave = rows[rowId];
      if (
        !_rowToSave ||
        _rowToSave.disposedUnitsCapacity ||
        _rowToSave.sourceDescription === "Please Select" ||
        _rowToSave.gas === "Please Select"
      ) {
        toast.error(
          intl.formatMessage({ id: "Please fill all the required fields" }),
        );

        return;
      }

      const payload: FireSuppPayload2 = {
        ..._rowToSave,
        calculatorType: calculatorType!,
        period: selectedInterval,
        gas: _rowToSave.gas!,
        // gasGwp: _rowToSave.gasGwp!,
        newUnitsCharge: _rowToSave.newUnitsCharge!,
        newUnitsCapacity: _rowToSave.newUnitsCapacity!,
        existingUnitsRecharge: _rowToSave.existingUnitsRecharge!,
        disposedUnitsCapacity: _rowToSave.disposedUnitsCapacity!,
        disposedUnitsRecovered: _rowToSave.disposedUnitsRecovered!,
      };

      const calculatedData = await claculateAc2([
        {
          ...payload,
          calculatorType: "Refrigination and AC",
        },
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
    },
    [calculatorType, claculateAc2, mutateAsync, rows, selectedInterval],
  );

  const onDelete = useCallback(async () => {
    for await (const [index, row] of selectedRows.entries()) {
      if (!!row.id) {
        await deleteRow({ id: row.id });
      } else {
        setRows((rows) => {
          const newRows = rows.filter(
            (item1) =>
              !selectedRows.some((item2) => item2.sourceId === item1.sourceId),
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

  const onAddRow = useCallback(() => {
    if (draftRows.length < 100) {
      const _row = {
        gas: "",
        // gasGwp: 0,
        newUnitsCharge: 0,
        newUnitsCapacity: 0,
        existingUnitsRecharge: 0,
        disposedUnitsCapacity: 0,
        disposedUnitsRecovered: 0,
        co2_Emissions: null,
        startDateNow: dayjs(startDate).format("YYYY-MM-DD"),
        endDateNow: dayjs(endDate).format("YYYY-MM-DD"),
      };
      setRows((rows) => {
        const newRows = produce(rows, (draft) => {
          draft.unshift(_row as any);
          const newRowIndex = draft.indexOf(_row as any);
          setDraftRows((prev) => [...prev, newRowIndex]);
          return draft;
        });
        return newRows;
      });
    } else {
      toast.error(intl.formatMessage({ id: "Limit completed" }));
    }
  }, [rows, selectedRows.length]);

  const sampleFun = () => {
    window.open("./sample/ac2.csv");
  };

  const sampleFunxlsx = () => {
    const link = document.createElement("a");
    link.href = `./sample/ac2.XLSX`;
    link.download = "./sample/ac2.XLSX";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  useEffect(() => {
    if (!Ac2?.content) {
      return; // Return if there's no content
    }

    const data = Ac2.content;
    const pageNum = Ac2?.pageable?.pageNumber;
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
  }, [allTableData, Ac2]);
  console.log(allTableData, "alltableData");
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
        pageSize * currentPage >= Ac2?.numberOfElements &&
        Ac2?.pageable?.pageNumber !== Ac2?.totalPages
      ) {
        let page = Ac2?.pageable?.pageNumber;
        if (page === 0) {
          page = 1;
        }
        setOffset((p) => p + 1);
        setExixstingPage(currentPage);
      }
    }
  };

  const handlePaginationChange = useCallback(
    (pageNumber: number, pageSize: number) => {
      setCurrentPage(pageNumber);
      setPageSize(pageSize);
      console.log("Current Page:", pageNumber);
      console.log("Page Size:", pageSize);
    },
    [],
  );

  return (
    <>
      <>
        {" "}
        <div className="d-flex flex-wrap justify-content-between align-items-center">
          <div
            className="col-3 d-flex gap-2"
            style={{
              backgroundColor: "",
              borderRadius: "27px",
              paddingLeft: "15px",
            }}
          >
            <h3 className="mt-5 ">
              {" "}
              {intl.formatMessage({
                id: "Refrigeration and AC",
              })}
            </h3>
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
            showDelete={selectedRows.length > 0}
            onDelete={onDelete}
            sampleFun={sampleFun}
            calId={13}
            calservice={"refrigerationandaccalculator"}
            sampleFunxlsx={sampleFunxlsx}
            testButton={false}
            selectedRows={selectedRows}
            exportService={"Refrigination and AC"}
            category={"Simplified Material Balance"}
            updateDashboard={updateDashboard}
          />
        </div>
        {isLoading ? (
          <Loader key={"loader"} />
        ) : (
          <EditableGrid<
            Entity & {
              actions?: string;
              total?: string;
              co2_Equivalent?: number;
              newUnitsCharge?: number;
              newUnitsCapacity?: number;
              existingUnitsRecharge?: number;
              disposedUnitsCapacity?: number;
              disposedUnitsRecovered?: number;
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
            totalPage={Ac2?.totalElements}
            existingPage={existingPage}
            columnConfig={[
              {
                minWidth: 140,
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
                    valueListMaxHeight: 200,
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
                minWidth: 120,
                headerValueGetter: () =>
                  intl.formatMessage({ id: "From Date" }),
                headerTooltip: intl.formatMessage({ id: "From Date" }),
                field: "startDateNow",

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
                minWidth: 140,
                headerValueGetter: () => intl.formatMessage({ id: "To Date" }),
                headerTooltip: intl.formatMessage({ id: "To Date" }),
                field: "endDateNow",
                cellRenderer: (params) => {
                  if (params?.data?.toDate) {
                    return dayjs(params.data.toDate).format("YYYY-MM-DD");
                  } else {
                    return dayjs(endDate).format("YYYY-MM-DD");
                  }
                },
                editable: false,
              },
              {
                field: "gas",
                headerValueGetter: () => intl.formatMessage({ id: "Gas" }),
                headerTooltip: intl.formatMessage({
                  id: "Gas",
                }),
                minWidth: 110,
                // maxWidth: 130,
                // cellRenderer: TextCell,
                cellEditor: "agSelectCellEditor",
                cellEditorParams: {
                  highlightMatch: true,
                  valueListMaxHeight: 200,
                  values: [
                    "Please Select",
                    "CO2",
                    "HFC-23",
                    "HFC-32",
                    "HFC-125",
                    "HFC-134a",
                    "HFC-143a",
                    "HFC-152a",
                    "HFC-236fa",
                    "CF4",
                    "C2F6",
                    "SF6",
                    "R-401A",
                    "R-401B",
                    "R-401C",
                    "R-402A",
                    "R-402B",
                    "R-403B",
                    "R-404A",
                    "R-406A",
                    "R-407A",
                    "R-407B",
                    "R-407C",
                    "R-407D",
                    "R-407E",
                    "R-408A",
                    "R-409A",
                    "R-410A",
                    "R-410B",
                    "R-411A",
                    "R-411B",
                    "R-413A",
                    "R-414A",
                    "R-414B",
                    "R-417A",
                    "R-422A",
                    "R-422D",
                    "R-423A",
                    "R-424A",
                    "R-426A",
                    "R-428A",
                    "R-434A",
                    "R-500",
                    "R-502",
                    "R-504",
                    "R-507",
                    "R-508A",
                    "R-508B",
                  ],
                },
              },
              // {
              //   minWidth: 180,
              //   headerValueGetter: () =>
              //     intl.formatMessage({ id: "Source Id" }),
              //   headerTooltip: intl.formatMessage({ id: "Source Id" }),
              //   field: "sourceId",
              //   sortingOrder: [null],
              //   editable: false,
              // },

              // {
              //   headerName: "gasGwp",
              //   field: "gasGwp",
              //   cellRenderer: TextCell,
              // },
              {
                minWidth: 190,
                headerName: "New Units",
                headerValueGetter: () =>
                  intl.formatMessage({ id: "New Units" }),
                headerTooltip: intl.formatMessage({
                  id: "New Units",
                }),
                children: [
                  {
                    minWidth: 190,

                    headerValueGetter: () =>
                      intl.formatMessage({ id: "Charge (kg)" }),
                    headerTooltip: intl.formatMessage({ id: "Charge (ks)" }),
                    columnGroupShow: "open",
                    field: "newUnitsCharge",
                  },
                  {
                    minWidth: 190,

                    headerValueGetter: () =>
                      intl.formatMessage({ id: "Capacity (kg)" }),
                    headerTooltip: intl.formatMessage({ id: "Capacity (ks)" }),
                    columnGroupShow: "open",
                    field: "newUnitsCapacity",
                  },
                ],
              },
              {
                minWidth: 190,
                headerValueGetter: () =>
                  intl.formatMessage({ id: "Existing Units" }),
                headerTooltip: intl.formatMessage({ id: "Existing  Units" }),
                headerName: "Existing Units",
                children: [
                  {
                    minWidth: 190,
                    headerValueGetter: () =>
                      intl.formatMessage({ id: "Recharge (kg)" }),
                    headerTooltip: intl.formatMessage({
                      id: "Recharge (kg)",
                    }),
                    columnGroupShow: "open",
                    field: "existingUnitsRecharge",
                  },
                ],
              },
              {
                minWidth: 130,

                headerValueGetter: () =>
                  intl.formatMessage({ id: "Disposed Units" }),
                headerTooltip: intl.formatMessage({ id: "Disposed Units" }),
                headerName: "Disposed Units",
                children: [
                  {
                    minWidth: 160,

                    headerValueGetter: () =>
                      intl.formatMessage({ id: "Capacity (kg)" }),
                    headerTooltip: intl.formatMessage({ id: "Capacity (kg)" }),
                    columnGroupShow: "open",
                    field: "disposedUnitsCapacity",
                  },
                  {
                    minWidth: 160,
                    headerValueGetter: () =>
                      intl.formatMessage({ id: "Recovered (kg)" }),
                    headerTooltip: intl.formatMessage({ id: "Recovered (kg)" }),
                    headerName: "Recovered (lb)",
                    columnGroupShow: "open",
                    field: "disposedUnitsRecovered",
                  },
                ],
              },
              {
                minWidth: 130,

                headerName: "co2_Equivalent",
                field: "co2_Equivalent",
                headerValueGetter: () =>
                  intl.formatMessage({ id: "CO2 Equivalent (Mt)" }),
                headerTooltip: intl.formatMessage({
                  id: "CO2 Equivalent (Mt)",
                }),
                editable: false,
              },
              {
                minWidth: 130,

                headerValueGetter: () => intl.formatMessage({ id: "ACTIONS" }),
                headerTooltip: intl.formatMessage({ id: "ACTIONS" }),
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
        )}
      </>
    </>
  );
};

export default Table2;
