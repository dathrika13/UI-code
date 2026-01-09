import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import "react-data-grid/lib/styles.css";
import { textEditor } from "react-data-grid";
import "../GHGTabsComponnet.scss";

import dayjs from "dayjs";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  AcData,
  deleteWasteRow,
  fireSuppressionData,
  useCreateFireDataCalculator,
  useCreateFireDataRow,
} from "../../api";
import "react-datepicker/dist/react-datepicker.css";
import { FormattedMessage, useIntl } from "react-intl";
import { useAuth } from "@/app/modules/auth";
// import FireSuppression2 from "./FireSuppression2";
import FireSuppression3 from "./FireSuppression3";
import FireSuppression2 from "./FireSuppression2";
import { useGetCalculatorTypes } from "@/app/api/lookup/api";
import { EditableGrid, GridRefValue } from "@/app/components/EditableGrid";
import { EditGridActions } from "@/app/components/EditableGrid/Renderers/EditGridActions";
import { CustomCellRendererProps } from "ag-grid-react";
import { TextCell } from "@/app/components/EditableGrid/Renderers/TextCell";
import { GHGHeader } from "../../components/GhgHeader";
import { RowClassRules } from "ag-grid-community";
import { produce } from "immer";
import toast from "react-hot-toast";
import { AxiosError } from "axios";
import { safeParseAsync, value } from "valibot";
import { fireSchema } from "./Schema";
import { Loader } from "@/app/components/Loader";
import { useOnRowsChanges } from "@/app/hooks/useOnRowsChanges";
import { useGetAllLeafNodes } from "@/app/pages/Organisation-setup/api/api";
import { SiFireship } from "react-icons/si";
import { differenceBy } from "lodash";
import { dashboardUpdate } from "@/app/pages/recommendations/api";

// import FireSuppression3 from "./FireSuppression3";

const FireSuppression = ({ locationIds }) => {
  const intl = useIntl();
  const [esgYearstate, setEsgYearstate] = useState<Date>(new Date());

  const { currentUser, setIsloader } = useAuth();
  const currentDraftIndex = useRef(0);
  const [startDate, setStartDate] = useState<Date>(new Date());
  const [endDate, setEndDate] = useState<Date>(new Date());
  const [selectedInterval, setSelectedInterval] = useState<string>("Daily");
  const [draftRows, setDraftRows] = useState<number[]>([]);
  const [editedRows, setEditedRows] = useState<number[]>([]);
  const [selectedRows, setSelectedRows] = useState<Entity[]>([]);
  const [deletedRows, setDeletedRows] = useState<number[]>([]);
  const [tableNo, setTableNo] = useState<string>(
    () => localStorage.getItem("selectedTable") || "one",
  );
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
        esg_year: startDate,
        category: "Material Balance",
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
    useCreateFireDataCalculator();

  const [rows, setRows] = useState<any>(fireSuppression?.constent ?? []);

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
    setRows(fireSuppression.content ?? []);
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
      toast.error("Invalid data, please resolve!");
      return;
    }
    const arrayPayload: FireSuppPayload[] = [];
    for (const index of draftRows) {
      const _row = rows[index];
      if (!_row.capacityChange || !_row.co2_Emissions) {
        continue;
      }
      const payload: FireSuppPayload = {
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
        category: "Material Balance",
        co2_Equivalent: _row?.co2_Equivalent!,
        gas: _row.gas!,
        // gasGwp: _row.gasGwp!,
        inventoryChange: _row.inventoryChange!,
        transferredAmount: _row.transferredAmount!,
        capacityChange: _row.capacityChange!,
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

  const onCalculate = useCallback(async () => {
    for await (const rowIndex of draftRows) {
      const _rowToCalculate = rows[rowIndex];
      if (!_rowToCalculate) {
        return;
      }

      if (
        !_rowToCalculate.capacityChange ||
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
        units: "vehicle-miles",
        gas: _rowToCalculate.gas!,
        // gasGwp: _rowToSave.gasGwp!,
        inventoryChange: _rowToCalculate.inventoryChange!,
        transferredAmount: _rowToCalculate.transferredAmount!,
        capacityChange: _rowToCalculate.capacityChange!,
        category: "Material Balance",
        scopeType: "Scope 1",
      };

      try {
        const validationResult = await safeParseAsync(fireSchema, payload);
        if (!validationResult.success) {
          toast.error(
            intl.formatMessage({ id: "Please fill all the required fields" }),
          );
          setInvalidDraftRows((prev) => [...prev, rowIndex]);
          continue;
        }

        const result = await claculateFire([payload]);
        const calculatedValueCo2 = result.data[0]?.co2_Emissions;
        const calculatedValuech4 = result.data[0]?.ch4_Emissions;
        const calculatedValuen20 = result.data[0]?.n2o_Emissions;
        const calculatedValuencoE = result.data[0]?.co2_Equivalent;

        // const calculatedValue = result.data[0]?.co2_Emissions;

        setRows((rows) => {
          const newRows = produce(rows, (draft) => {
            draft[rowIndex] = {
              ...payload,
              co2_Emissions: calculatedValueCo2,
              ch4_Emissions: calculatedValuech4,
              n2o_Emissions: calculatedValuen20,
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
      if (!_rowToSave || _rowToSave.gas === "Please Select") {
        toast.error(
          intl.formatMessage({ id: "Please fill all the required fields" }),
        );
        return;
      }

      const payload: any = {
        ..._rowToSave,
        calculatorType: calculatorType!,
        period: selectedInterval,
        gas: _rowToSave.gas!,
        // gasGwp: _rowToSave.gasGwp!,
        inventoryChange: _rowToSave.inventoryChange!,
        transferredAmount: _rowToSave.transferredAmount!,
        capacityChange: _rowToSave.capacityChange!,
        startDateNow: dayjs(startDate).format("YYYY-MM-DD"),
        endDateNow: dayjs(endDate).format("YYYY-MM-DD"),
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
  const onDeleteSingle = async (params) => {};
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
      if (selectedRows.length > 0) {
        toast.error(
          intl.formatMessage({ id: "Please de-select before proceeding." }),
        );
        return;
      }
      const _row = {
        gas: "",
        // gasGwp: 0,
        inventoryChange: 0,
        transferredAmount: 0,
        capacityChange: 0,
        co2_Emissions: null,
        startDateNow: dayjs(startDate).format("YYYY-MM-DD"),
        endDateNow: dayjs(endDate).format("YYYY-MM-DD"),
      };
      const newRows = produce(rows, (draft) => {
        draft.unshift(_row as any);
        const newRowIndex = currentDraftIndex.current;
        currentDraftIndex.current++;
        setDraftRows((prev) => [...prev, newRowIndex]);
      });
      setRows(newRows);
    } else {
      toast.error("Limit completed");
    }
  }, [rows, selectedRows.length]);

  const sampleFun = () => {
    window.open("./sample/fire1.csv");
  };

  const sampleFunxlsx = () => {
    const link = document.createElement("a");
    link.href = `./sample/fire1.XLSX`;
    link.download = "./sample/fire1.XLSX";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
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

  useEffect(() => {
    localStorage.setItem("selectedTable", tableNo);
  }, [tableNo]);

  return (
    <>
      <div className="d-flex justify-content-end ">
        <select
          className="form-select form-select-lg mb-2 bg-red w-auto"
          // style={{ width: 200 }}
          onChange={(e) => setTableNo(e.target.value)}
          value={tableNo}
        >
          <option value="one">
            {intl.formatMessage({ id: "Material Balance" })}
          </option>
          <option value="two">
            {intl.formatMessage({ id: "Simplified Material Balance" })}
          </option>
          <option value="three">
            {intl.formatMessage({ id: "Screening Method" })}
          </option>
        </select>
      </div>
      {tableNo === "one" && (
        <>
          <div className="col-12 d-flex flex-wrap justify-content-between">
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
              category={"Material Balance"}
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
                inventoryChange?: number;
                transferredAmount?: number;
                capacityChange?: number;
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

                  minWidth: 220,
                  headerValueGetter: () =>
                    intl.formatMessage({ id: "Source Description" }),
                  headerTooltip: intl.formatMessage({
                    id: "Source Description",
                  }),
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
                  headerValueGetter: () =>
                    intl.formatMessage({ id: "To Date" }),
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
                  minWidth: 150,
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
                  minWidth: 210,

                  headerValueGetter: () =>
                    intl.formatMessage({ id: "Inventory Change (kg)" }),
                  headerTooltip: intl.formatMessage({
                    id: "Inventory Change (kg)",
                  }),

                  headerName: "Inventory Change (kg)",
                  field: "inventoryChange",
                  // cellRenderer: TextCell,
                },
                {
                  minWidth: 210,

                  headerValueGetter: () =>
                    intl.formatMessage({ id: "Transferred Amount (kg)" }),
                  headerTooltip: intl.formatMessage({
                    id: "Transferred Amount (kg)",
                  }),
                  headerName: "Transferred Amount (kg)",
                  field: "transferredAmount",
                  // cellRenderer: TextCell,
                },

                {
                  minWidth: 210,

                  headerValueGetter: () =>
                    intl.formatMessage({ id: "Capacity Change (kg)" }),
                  headerTooltip: intl.formatMessage({
                    id: "Capacity Change (kg)",
                  }),
                  headerName: "Capacity Change (kg)",
                  field: "capacityChange",
                  // cellRenderer: TextCell,
                },
                {
                  minWidth: 200,

                  headerName: "co2_Equivalent",
                  field: "co2_Equivalent",
                  headerValueGetter: () =>
                    intl.formatMessage({ id: "CO2 Equivalent (Mt)" }),
                  headerTooltip: intl.formatMessage({
                    id: "CO2 Equivalent (Mt)",
                  }),
                  editable: false,
                },
                //  ---------------------------------
                {
                  minWidth: 130,

                  headerValueGetter: () =>
                    intl.formatMessage({ id: "ACTIONS" }),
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
      )}
      {tableNo === "two" && <FireSuppression2 locationIds={locationIds} />}
      {tableNo === "three" && <FireSuppression3 locationIds={locationIds} />}
    </>
  );
};

export default FireSuppression;
