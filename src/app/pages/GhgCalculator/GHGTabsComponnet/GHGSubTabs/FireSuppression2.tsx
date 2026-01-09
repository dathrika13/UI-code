// import "react-data-grid/lib/styles.css";
// import "../../GHGTabsComponnet.scss";
// import { Button } from "react-bootstrap";

import DataGrid, { textEditor, Column } from "react-data-grid";
import { useAuth } from "@/app/modules/auth";
import { useMutation, useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "react-bootstrap";
import toast from "react-hot-toast";
import { useIntl, FormattedMessage } from "react-intl";
import {
  AcData,
  deleteWasteRow,
  fireSuppressionData,
  useCreateFireDataCalculator2,
  useCreateFireDataRow,
} from "../../api";
import { GHGHeader } from "../../components/GhgHeader";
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
import { fireSchema2 } from "./Schema";
import { useGetAllLeafNodes } from "@/app/pages/Organisation-setup/api/api";
import { differenceBy } from "lodash";
import { SiFireship } from "react-icons/si";
import { dashboardUpdate } from "@/app/pages/recommendations/api";

// import { FormattedMessage, useIntl } from "react-intl";
// import { ImportComponent } from "../ImportComponent";
// import PeriodDropDown from "../PeriodDropDown";
// import toast from "react-hot-toast";
// import { OffsetsGasesData, deleteWasteRow } from "../../../api";
// import { useQuery } from "@tanstack/react-query";
// import dayjs from "dayjs";
// import { useAuth } from "@/app/modules/auth";
// import DeleteModal from "../DeleteModal";

const PAGE_SIZE = 10; // Number of rows per page

const FireSuppression2 = ({ locationIds }) => {
  const { currentUser, setIsloader } = useAuth();
  const intl = useIntl();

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
      (item) => item.categoryValue === "Fire Suppression",
    )?.id;
  }, [calculatorTypes]);
  const {
    isLoading,
    data: fireSuppression,
    refetch,
  } = useQuery({
    queryKey: [
      "get-FireSuppression-data",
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
        type: "Fire Suppression",
        tenantId: currentUser?.tenantId,
        period: selectedInterval,
        startDate: dayjs(startDate).format("YYYY-MM-DD"),
        toDate: dayjs(endDate).format("YYYY-MM-DD"),
        esg_year: dayjs(startDate).format("YYYY"),
        category: "Simplified Material Balance",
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

  const { mutateAsync } = useCreateFireDataRow();
  const { mutateAsync: claculateFire, isPending } =
    useCreateFireDataCalculator2();

  const [rows, setRows] = useState<any>(fireSuppression?.content ?? []);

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
    if (isLoading || !fireSuppression) {
      setRows([]);
      return;
    }
    setRows(fireSuppression?.content ?? []);
    // setRows(fireSuppression);
  }, [isLoading, fireSuppression]);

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
        !_row.gas ||
        _row.co2_Emissions === null ||
        _row.co2_Emissions === undefined
      ) {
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
        page: 1,
        limit: 100,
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
        calculatorType: "Fire Suppression",
        fromDate: dayjs(startDate).format("YYYY-MM-DD"),
        toDate: dayjs(endDate).format("YYYY-MM-DD"),
        tenantId: currentUser?.tenantId,
        period: selectedInterval,
        esgYear: dayjs(startDate).format("YYYY"),
        gas: _rowToCalculate.gas!,
        // gasGwp: _rowToCalculate.gasGwp!,
        newUnitsCharge: _rowToCalculate.newUnitsCharge!,
        newUnitsCapacity: _rowToCalculate.newUnitsCapacity!,
        existingUnitsRecharge: _rowToCalculate.existingUnitsRecharge!,
        disposedUnitsCapacity: _rowToCalculate.disposedUnitsCapacity!,
        disposedUnitsRecovered: _rowToCalculate.disposedUnitsRecovered!,
        scopeType: "Scope 1",
        category: "Simplified Material Balance",

        // units: "lb",
      };

      try {
        const validationResult = await safeParse(fireSchema2, payload);
        if (!validationResult.success) {
          toast.error(
            intl.formatMessage({ id: "Please fill all the required fields" }),
          );
          setInvalidDraftRows((prev) => [...prev, rowIndex]);
          continue;
        }
        const result = await claculateFire([payload]);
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
          toast.error(e.response?.data?.message ?? "Server Error");
        }
      }
    }
  }, [
    claculateFire,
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

  const onEdit = useCallback(
    async (rowId: number) => {
      if (rowId === null) {
        return;
      }
      const _rowToSave = rows[rowId];
      if (
        !_rowToSave ||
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

      const calculatedData = await claculateFire([
        { ...payload, calculatorType: "Fire Suppression" },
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
    [calculatorType, claculateFire, mutateAsync, rows, selectedInterval],
  );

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
    window.open("./sample/fire2.csv");
  };

  const sampleFunxlsx = () => {
    const link = document.createElement("a");
    link.href = `./sample/fire2.XLSX`;
    link.download = "./sample/fire2.XLSX";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const onDeleteSingle = async (params) => {};

  useEffect(() => {
    if (!fireSuppression?.content) {
      return; // Return if there's no content
    }

    const data = fireSuppression.content;
    const pageNum = fireSuppression?.pageable?.pageNumber;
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
  }, [allTableData, fireSuppression]);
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
        pageSize * currentPage >= fireSuppression?.numberOfElements &&
        fireSuppression?.pageable?.pageNumber !== fireSuppression?.totalPages
      ) {
        let page = fireSuppression?.pageable?.pageNumber;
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
        <div className="d-flex flex-wrap justify-content-around align-items-center">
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
              <FormattedMessage id="FIRE SUPPRESSION" />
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
            calId={14}
            calservice={"firesuppressioncalculator"}
            sampleFunxlsx={sampleFunxlsx}
            testButton={false}
            selectedRows={selectedRows}
            exportService={"Fire Suppression"}
            category={"Simplified Material Balance"}
            updateDashboard={updateDashboard}
          />
        </div>
        {false ? (
          // <Loader key={"loader"} />
          <></>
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
            totalPage={fireSuppression?.totalElements}
            existingPage={existingPage}
            columnConfig={[
              {
                checkboxSelection: true,

                headerCheckboxSelection: rows?.length === 0 ? false : true,

                minWidth: 200,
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
                headerValueGetter: () =>
                  intl.formatMessage({ id: "From Date" }),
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
              //   headerValueGetter: () =>
              //     intl.formatMessage({ id: "Source Id" }),
              //   headerTooltip: intl.formatMessage({ id: "Source Id" }),
              //   field: "sourceId",
              //   sortingOrder: [null],
              //   editable: false,
              // },
              {
                minWidth: 100,
                field: "gas",
                headerValueGetter: () => intl.formatMessage({ id: "Gas" }),
                headerTooltip: intl.formatMessage({
                  id: "Gas",
                }),
                cellEditor: "agSelectCellEditor",
                cellEditorParams: {
                  highlightMatch: true,
                  valueListMaxHeight: 200,
                  values: [
                    "Please Select",
                    "CO2",
                    "HFC-23",
                    "HFC-125",
                    "HFC-134a",
                    "HFC-227ea",
                    "HFC-236fa",
                    "CF4",
                    "C4F10",
                  ],
                },
                sortingOrder: [null],
              },
              // {
              //   headerName: "gasGwp",
              //   field: "gasGwp",
              //   cellRenderer: TextCell,
              // },

              {
                minWidth: 150,

                headerName: "New Units",
                headerValueGetter: () =>
                  intl.formatMessage({ id: "New Units" }),
                headerTooltip: intl.formatMessage({
                  id: "New Units",
                }),
                children: [
                  {
                    minWidth: 150,

                    headerValueGetter: () =>
                      intl.formatMessage({ id: "Charge (lb)" }),
                    headerTooltip: intl.formatMessage({
                      id: "Charge (lb)",
                    }),
                    headerName: "Charge (lb)",
                    columnGroupShow: "open",
                    field: "newUnitsCharge",
                  },
                  {
                    minWidth: 130,

                    headerValueGetter: () =>
                      intl.formatMessage({ id: "Capacity (lb)" }),
                    headerTooltip: intl.formatMessage({
                      id: "Capacity (lb)",
                    }),
                    headerName: "Capacity (lb)",
                    columnGroupShow: "open",
                    field: "newUnitsCapacity",
                  },
                ],
              },
              {
                minWidth: 130,

                headerValueGetter: () =>
                  intl.formatMessage({ id: "Existing Units" }),
                headerTooltip: intl.formatMessage({
                  id: "Existing Units",
                }),
                headerName: "Existing Units",
                children: [
                  {
                    minWidth: 150,

                    headerValueGetter: () =>
                      intl.formatMessage({ id: "Recharge (lb)" }),
                    headerTooltip: intl.formatMessage({
                      id: "Recharge (lb)",
                    }),

                    headerName: "Recharge (lb)",
                    columnGroupShow: "open",
                    field: "existingUnitsRecharge",
                  },
                ],
              },
              {
                minWidth: 130,

                headerValueGetter: () =>
                  intl.formatMessage({ id: "Dsiposed Units" }),
                headerTooltip: intl.formatMessage({
                  id: "Dsiposed Units",
                }),
                headerName: "Dsiposed Units",
                children: [
                  {
                    minWidth: 150,

                    headerValueGetter: () =>
                      intl.formatMessage({ id: "Capacity (kg)" }),
                    headerTooltip: intl.formatMessage({
                      id: "Capacity (kg)",
                    }),
                    headerName: "Capacity (kg)",
                    columnGroupShow: "open",
                    field: "disposedUnitsCapacity",
                  },
                  {
                    minWidth: 155,

                    headerValueGetter: () =>
                      intl.formatMessage({ id: "Recovered (kg)" }),
                    headerTooltip: intl.formatMessage({
                      id: "Recovered (kg)",
                    }),
                    headerName: "Recovered (kg)",
                    columnGroupShow: "open",
                    field: "disposedUnitsRecovered",
                  },
                ],
              },
              {
                minWidth: 190,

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
                    onDeleteSingle={onDeleteSingle}
                    params={params}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    editedRows={editedRows}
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

export default FireSuppression2;
