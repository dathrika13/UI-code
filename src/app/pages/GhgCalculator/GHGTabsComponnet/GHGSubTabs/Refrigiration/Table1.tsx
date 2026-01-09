import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import "react-data-grid/lib/styles.css";
import { textEditor } from "react-data-grid";
import "../../GHGTabsComponnet.scss";
import Table2 from "./Table2";
import { FormattedMessage, useIntl } from "react-intl";

import toast from "react-hot-toast";
import {
  AcData,
  deleteWasteRow,
  useCreateAc1DataCalculator1,
  useCreateAcDataRow1,
} from "../../../api";
import { useMutation, useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import { useAuth } from "@/app/modules/auth";
import Table3 from "./Table3";
import { GHGHeader } from "../../../components/GhgHeader";
import { EditGridActions } from "@/app/components/EditableGrid/Renderers/EditGridActions";
import { CustomCellRendererProps } from "ag-grid-react";
import { TextCell } from "@/app/components/EditableGrid/Renderers/TextCell";
import {
  EditableGrid,
  GridRefValue,
  RowChange,
} from "@/app/components/EditableGrid";
import { produce } from "immer";
import { useGetCalculatorTypes } from "@/app/api/lookup/api";
import { RowClassRules } from "ag-grid-community";
import unique from "lodash/uniq";
import { safeParse } from "valibot";
import { Ac1Schema } from "../Schema";
import { AxiosError } from "axios";
import { MdOutlineCo2 } from "react-icons/md";
import { Loader } from "@/app/components/Loader";
import { useGetAllLeafNodes } from "@/app/pages/Organisation-setup/api/api";
import { differenceBy } from "lodash";
import { dashboardUpdate } from "@/app/pages/recommendations/api";

const Table1 = ({ locationIds }) => {
  const { currentUser, setIsloader } = useAuth();
  const intl = useIntl();

  const gridRef = useRef<GridRefValue<any>>(null);
  const columns = useMemo(() => {
    return [
      {
        key: "gas",
        frozen: true,
        name: <FormattedMessage id="Gas" />,
        renderEditCell: (props) => {
          return (
            <select
              value={props.row[props.column.key]}
              onChange={(e) => {
                props.onRowChange({
                  ...props.row,
                  [props.column.key]: e.target.value,
                });
              }}
            >
              <option value="">Please Select</option>
              {/* Add more fuel state options as neede*/}

              <option value="">Please Select</option>
              <option value="CO2">CO2</option>
              <option value="HFC-23">HFC-23</option>
              <option value="HFC-32">HFC-32</option>
              <option value="HFC-125">HFC-125</option>
              <option value="HFC-134a">HFC-134a</option>
              <option value="HFC-143a">HFC-143a</option>
              <option value="HFC-152a">HFC-152a</option>
              <option value="HFC-236fa">HFC-236fa</option>
              <option value="CF4">CF4</option>
              <option value="C2F6">C2F6</option>
              <option value="SF6">SF6</option>
              <option value="R-401A">R-401A</option>
              <option value="R-401B">R-401B</option>
              <option value="R-401C">R-401C</option>
              <option value="R-402A">R-402A</option>
              <option value="R-402B">R-402B</option>
              <option value="R-403B">R-403B</option>
              <option value="R-404A">R-404A</option>
              <option value="R-406A">R-406A</option>
              <option value="R-407A">R-407A</option>
              <option value="R-407B">R-407B</option>
              <option value="R-407C">R-407C</option>
              <option value="R-407D">R-407D</option>
              <option value="R-407E">R-407E</option>
              <option value="R-408A">R-408A</option>
              <option value="R-409A">R-409A</option>
              <option value="R-410A">R-410A</option>
              <option value="R-410B">R-410B</option>
              <option value="R-411A">R-411A</option>
              <option value="R-411B">R-411B</option>
              <option value="R-413A">R-413A</option>
              <option value="R-414A">R-414A</option>
              <option value="R-414B">R-414B</option>
              <option value="R-417A">R-417A</option>
              <option value="R-422A">R-422A</option>
              <option value="R-422D">R-422D</option>
              <option value="R-423A">R-423A</option>
              <option value="R-424A">R-424A</option>
              <option value="R-426A">R-426A</option>
              <option value="R-428A">R-428A</option>
              <option value="R-434A">R-434A</option>
              <option value="R-500">R-500</option>
              <option value="R-502">R-502</option>
              <option value="R-504">R-504</option>
              <option value="R-507">R-507</option>
              <option value="R-508A">R-508A</option>
              <option value="R-508B">R-508B</option>
            </select>
          );
        },
      },
      {
        key: "gasGwp",
        name: <FormattedMessage id="Gas GWP" />,
        // renderEditCell: textEditor,
      },
      {
        key: "inventoryChange",
        name: <FormattedMessage id="Inventory Change (kg)" />,
        renderEditCell: textEditor,
      },
      {
        key: "transferredAmount",
        name: <FormattedMessage id="Transferred Amount (kg)" />,
        renderEditCell: textEditor,
      },
      {
        key: "capacityChange",
        name: <FormattedMessage id="Capacity Change (kg)" />,
        renderEditCell: textEditor,
      },
      {
        key: "co2EquivalentEmission",
        name: <FormattedMessage id="CO2 Equivalent Emissions (Mt)" />,
        renderEditCell: textEditor,
      },
      {
        key: "id",
        name: <FormattedMessage id="ACTIONS" />,
        renderCell: function ({ column, row }) {
          // if (isLoading) return <span>--</span>;
          return (
            <div className="d-flex justify-content-around align-items-center mt-4">
              <i
                className="bi bi-trash text-danger cursor-pointer"
                onClick={() => deleteRow(row?.id)}
              ></i>
            </div>
          );
        },
      },
    ];
  }, []);
  const [startDate, setStartDate] = useState<Date>(new Date());
  const [endDate, setEndDate] = useState<Date>(new Date());
  const [selectedInterval, setSelectedInterval] = useState<string>("Daily");
  const [esgYearstate, setEsgYearstate] = useState<Date>(new Date());
  const [draftRows, setDraftRows] = useState<number[]>([]);
  const [editedRows, setEditedRows] = useState<number[]>([]);
  const [selectedRows, setSelectedRows] = useState<Entity[]>([]);
  const [deletedRows, setDeletedRows] = useState<number[]>([]);
  const [tableNo, setTableNo] = useState<string>(
    () => localStorage.getItem("selectedTableAc") || "one",
  );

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
      (item) => item.categoryValue === "Refrigination and AC",
    )?.id;
  }, [calculatorTypes]);
  const {
    isLoading,
    data: Ac1,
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
        type: "Refrigination and AC",
        tenantId: currentUser?.tenantId,
        period: selectedInterval,
        startDate: dayjs(startDate).format("YYYY-MM-DD"),
        toDate: dayjs(endDate).format("YYYY-MM-DD"),
        esg_year: dayjs(startDate).format("YYYY"),
        category: "Material Balance",
        page: offset,

        locationIds: locationIds,
      }),
  });

  const [rows, setRows] = useState<any[]>(Ac1?.content ?? []);

  const { mutateAsync } = useCreateAcDataRow1();
  const { mutateAsync: claculateAc1, isPending } =
    useCreateAc1DataCalculator1();

  const onSave = useCallback(async () => {
    if (invalidDraftRows.length !== 0) {
      toast.error(intl.formatMessage({ id: "Invalid data, please resolve!" }));
      return;
    }
    const arrayPayload: ac1[] = [];
    for (const index of draftRows) {
      const _row = rows[index];
      if (!_row.capacityChange || !_row.co2_Equivalent) {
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
        category: "Material Balance",
        n2o_Emission_Units: "kg",
        ch4_Emission_Units: "kg",
        co2_Emission_Units: "kg",
        co2_Equivalent_Units: "metric ton",
        co2_Equivalent: _row?.co2_Equivalent!,
        gas: _row?.gas!,
        inventoryChange: _row?.inventoryChange!,
        transferredAmount: _row?.transferredAmount!,
        capacityChange: _row?.capacityChange!,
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

  const { mutateAsync: deleteRow } = useMutation({
    mutationKey: ["delete-row"],
    mutationFn: ({ id }: { id: number }) => deleteWasteRow(id),
  });

  useEffect(() => {
    if (isLoading) {
      setIsloader(true);
    } else {
      setIsloader(false);
    }
    if (isLoading || !Ac1) {
      setRows([]);
      return;
    }
    setRows(Ac1?.content ?? []);
    // setRows(Ac2);
  }, [isLoading, Ac1]);

  const onCalculate = useCallback(async () => {
    for await (const rowIndex of draftRows) {
      const _rowToCalculate = rows[rowIndex];
      if (!_rowToCalculate) {
        return;
      }

      if (
        _rowToCalculate.sourceDescription === "Please Select" ||
        _rowToCalculate.gas === "Please Select" ||
        !_rowToCalculate.capacityChange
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
        units: "lb",
        gas: _rowToCalculate?.gas!,
        inventoryChange: _rowToCalculate?.inventoryChange!,
        transferredAmount: _rowToCalculate?.transferredAmount!,
        capacityChange: _rowToCalculate?.capacityChange!,
        category: "Material Balance",
      };

      try {
        const validationResult = safeParse(Ac1Schema, payload);
        if (!validationResult.success) {
          setInvalidDraftRows((prev) => [...prev, rowIndex]);
          continue;
        }
        const result = await claculateAc1([payload]);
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
    claculateAc1,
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
      "deleted-row": (params) => {
        if (deletedRows.includes(params.rowIndex)) {
          return true;
        }
        return false;
      },
    };

    return classes;
  }, [deletedRows, draftRows, invalidDraftRows]);

  const onRowsChange: RowChange<Entity> = useCallback(
    ({ rows, index }) => {
      const _row = rows[index];
      if (!_row) {
        return;
      }

      if (!!_row.id) {
        setEditedRows((prev) => [...prev, index]);
        return;
      }

      if (draftRows.includes(index)) {
        return;
      } else {
        setDraftRows((prev) => unique([...prev, index]));
      }
      setRows(rows);
      setInvalidDraftRows([]);
    },
    [draftRows],
  );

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

      const payload: any = {
        ..._rowToSave,
        calculatorType: calculatorType!,
        period: selectedInterval,
        gas: _rowToSave?.gas!,
        inventoryChange: _rowToSave?.inventoryChange!,
        transferredAmount: _rowToSave?.transferredAmount!,
        capacityChange: _rowToSave?.capacityChange!,
      };

      const calculatedData = await claculateAc1([
        { ...payload, calculatorType: "Refrigination and AC" },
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
    [calculatorType, claculateAc1, mutateAsync, rows, selectedInterval],
  );

  const onDeleteSingle = async (params) => {};
  const onDelete = useCallback(async () => {
    for await (const [index, row] of selectedRows.entries()) {
      if (!!row.id) {
        await deleteRow({ id: row.id });
      } else {
        setRows((rows) => {
          const newRows = rows.filter(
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

  const onAddRow = useCallback(() => {
    if (draftRows.length < 100) {
      const _row = {
        rowId: Math.floor(1000 + Math.random() * 9000),
        gas: "",
        inventoryChange: 0,
        transferredAmount: 0,
        capacityChange: 0,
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
    window.open("./sample/ac1.csv");
  };

  const sampleFunxlsx = () => {
    const link = document.createElement("a");
    link.href = `./sample/ac1.XLSX`;
    link.download = "./sample/ac1.XLSX";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  useEffect(() => {
    if (!Ac1?.content) {
      return; // Return if there's no content
    }

    const data = Ac1.content;
    const pageNum = Ac1?.pageable?.pageNumber;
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
  }, [allTableData, Ac1]);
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
        pageSize * currentPage >= Ac1?.numberOfElements &&
        Ac1?.pageable?.pageNumber !== Ac1?.totalPages
      ) {
        let page = Ac1?.pageable?.pageNumber;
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
    localStorage.setItem("selectedTableAc", tableNo);
  }, [tableNo]);

  return (
    <>
      <div className="d-flex justify-content-end">
        <select
          className="form-select form-select-lg mb-2 bg-red w-auto"
          onChange={(e) => setTableNo(e.target.value)}
          value={tableNo}
        >
          <option value="one">
            {" "}
            {intl.formatMessage({ id: "Material Balance" })}
          </option>
          <option value="two">
            {" "}
            {intl.formatMessage({ id: "Simplified Material Balance" })}
          </option>
          <option value="three">
            {" "}
            {intl.formatMessage({ id: "Screening Method" })}
          </option>
        </select>
      </div>
      {tableNo === "one" && (
        <>
          <div className=" col-12 d-flex  flex-wrap justify-content-between  ">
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
              sampleFunxlsx={sampleFunxlsx}
              calservice={"refrigerationandaccalculator"}
              testButton={false}
              selectedRows={selectedRows}
              exportService={"Refrigination and AC"}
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
              totalPage={Ac1?.totalElements}
              existingPage={existingPage}
              columnConfig={[
                {
                  checkboxSelection: true,

                  headerCheckboxSelection: rows?.length === 0 ? false : true,

                  minWidth: 210,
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
                  maxWidth: 120,
                  headerValueGetter: () => intl.formatMessage({ id: "Gas" }),
                  headerTooltip: intl.formatMessage({
                    id: "Gas",
                  }),
                  sortingOrder: [null],
                  headerName: "Gas",
                  field: "gas",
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
                //   headerName: "gasGwp",
                //   field: "gasGwp",
                //   cellRenderer: TextCell,
                // },
                {
                  maxWidth: 210,
                  headerValueGetter: () =>
                    intl.formatMessage({ id: "Inventory Change (kg)" }),
                  headerTooltip: intl.formatMessage({
                    id: "Inventory Change (Ib)",
                  }),
                  headerName: "Inventory Change (Ib)",
                  field: "inventoryChange",
                  // cellRenderer: TextCell,
                },
                {
                  maxWidth: 210,
                  headerValueGetter: () =>
                    intl.formatMessage({ id: "Transferred Amount (kg)" }),
                  headerTooltip: intl.formatMessage({
                    id: "Transferred Amount (Ib)",
                  }),
                  headerName: "Transferred Amount (Ib)",
                  field: "transferredAmount",
                  // cellRenderer: TextCell,
                },
                {
                  maxWidth: 200,
                  headerValueGetter: () =>
                    intl.formatMessage({ id: "Capacity Change (kg)" }),
                  headerTooltip: intl.formatMessage({
                    id: "Capacity Change (Ib)",
                  }),
                  headerName: "Capacity Change (Ib)",
                  field: "capacityChange",
                  // cellRenderer: TextCell,
                },
                {
                  maxWidth: 185,
                  headerValueGetter: () =>
                    intl.formatMessage({ id: "CO2 Equivalent (Mt)" }),
                  headerTooltip: intl.formatMessage({
                    id: "CO2 Equivalent (Mt)",
                  }),
                  headerName: "CO2 Equivalent",
                  field: "co2_Equivalent",
                  editable: false,
                },
                //  --------------------------------
                {
                  minWidth: 130,

                  headerValueGetter: () =>
                    intl.formatMessage({ id: "ACTIONS" }),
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
      )}

      {tableNo === "two" && <Table2 locationIds={locationIds} />}
      {tableNo === "three" && <Table3 locationIds={locationIds} />}
    </>
  );
};

export default Table1;
