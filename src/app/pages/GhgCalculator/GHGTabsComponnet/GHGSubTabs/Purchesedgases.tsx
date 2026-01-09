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
import "react-datepicker/dist/react-datepicker.css";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  deleteWasteRow,
  purchesdGasesData,
  useCreatePgDataCalculator,
  useCreatePgDataRow,
} from "../../api";

import dayjs from "dayjs";
import { FormattedMessage, useIntl } from "react-intl";
import { useAuth } from "@/app/modules/auth";
import { EditGridActions } from "@/app/components/EditableGrid/Renderers/EditGridActions";
import { TextCell } from "@/app/components/EditableGrid/Renderers/TextCell";
import { GHGHeader } from "../../components/GhgHeader";
import { produce } from "immer";
import { useGetCalculatorTypes } from "@/app/api/lookup/api";
import { useOnRowsChanges } from "@/app/hooks/useOnRowsChanges";
import { EditableGrid, GridRefValue } from "@/app/components/EditableGrid";
import { CustomCellRendererProps } from "ag-grid-react";
import { RowClassRules } from "ag-grid-community";
import { AxiosError } from "axios";
import toast from "react-hot-toast";
import { safeParse } from "valibot";
import { pgSchema } from "./Schema";
import { Loader } from "@/app/components/Loader";
import { useGetAllLeafNodes } from "@/app/pages/Organisation-setup/api/api";
import { MdGasMeter } from "react-icons/md";
import { differenceBy } from "lodash";
import { dashboardUpdate } from "@/app/pages/recommendations/api";

const Purchesedgases = ({ locationIds }) => {
  const { currentUser, setIsloader } = useAuth();
  const intl = useIntl();
  const gridRef = useRef<GridRefValue<any>>(null);
  const currentDraftIndex = useRef(0);

  const columns = useMemo(() => {
    return [
      {
        key: "gas",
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
              <option value="CO2"> CO2 </option>
              <option value="CH4"> CH4 </option>
              <option value="N2O"> N2O </option>
              <option value="SF6"> SF6 </option>
              <option value="NF3"> NF3 </option>
              <option value="HFC-23"> HFC-23 </option>
              <option value="HFC-32"> HFC-32 </option>
              <option value="HFC-125"> HFC-125 </option>
              <option value="HFC-134a"> HFC-134a </option>
              <option value="HFC-143a"> HFC-143a </option>
              <option value="HFC-152a"> HFC-152a </option>
              <option value="HFC-236fa"> HFC-236fa </option>
              <option value="CF4"> CF4 </option>
              <option value="C2F6"> C2F6 </option>
              <option value="C3F8"> C3F8 </option>
              <option value="C4F10"> C4F10 </option>
              <option value="c-C4F8"> c-C4F8 </option>
              <option value="C5F12"> C5F12 </option>
              <option value="C6F14"> C6F14 </option>
              <option value="R-401A"> R-401A </option>
              <option value="R-401B"> R-401B </option>
              <option value="R-401C"> R-401C </option>
              <option value="R-402A"> R-402A </option>
              <option value="R-402B"> R-402B </option>
              <option value="R-403B"> R-403B </option>
              <option value="R-404A"> R-404A </option>
              <option value="R-406A"> R-406A </option>
              <option value="R-407A"> R-407A </option>
              <option value="R-407B"> R-407B </option>
              <option value="R-407C"> R-407C </option>
              <option value="R-407D"> R-407D </option>
              <option value="R-407E"> R-407E </option>
              <option value="R-408A"> R-408A </option>
              <option value="R-409A"> R-409A </option>
              <option value="R-410A"> R-410A </option>
              <option value="R-410B"> R-410B </option>
              <option value="R-411A"> R-411A </option>
              <option value="R-411B"> R-411B </option>
              <option value="R-413A"> R-413A </option>
              <option value="R-414A"> R-414A </option>
              <option value="R-414B"> R-414B </option>
              <option value="R-417A"> R-417A </option>
              <option value="R-422A"> R-422A </option>
              <option value="R-422D"> R-422D </option>
              <option value="R-423A"> R-423A </option>
              <option value="R-424A"> R-424A </option>
              <option value="R-426A"> R-426A </option>
              <option value="R-428A"> R-428A </option>
              <option value="R-434A"> R-434A </option>
              <option value="R-500"> R-500</option>
              <option value="R-502"> R-502</option>
              <option value="R-504"> R-504</option>
              <option value="R-507"> R-507</option>
              <option value="R-508A"> R-508A</option>
              <option value="R-508B"> R-508B</option>
            </select>
          );
        },
        frozen: true,
      },
      {
        key: "gasGwp",
        name: <FormattedMessage id="Gas GWP" />,
        // renderEditCell: textEditor,,
      },
      {
        key: "purchaseAmountInLb",
        name: <FormattedMessage id="Purchesed Amount (Ib)" />,

        renderEditCell: textEditor,
      },
      {
        key: "co2EquivalentEmmisions",
        name: <FormattedMessage id="CO2 Equivalent Emissions (lb)" />,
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

  const [deletedRows, setDeletedRows] = useState<number[]>([]);
  const [startDate, setStartDate] = useState<Date>(new Date());
  const [endDate, setEndDate] = useState<Date>(new Date());
  const [selectedInterval, setSelectedInterval] = useState<string>("Daily");
  const [draftRows, setDraftRows] = useState<number[]>([]);
  const [invalidDraftRows, setInvalidDraftRows] = useState<number[]>([]);
  const [editedRows, setEditedRows] = useState<number[]>([]);
  const [selectedRows, setSelectedRows] = useState<Entity[]>([]);
  const [esgYearstate, setEsgYearstate] = useState<Date>(new Date());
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

    return calculatorTypes.find((item) => item.categoryValue === "PG")?.id;
  }, [calculatorTypes]);

  const params = {
    startDate: dayjs(startDate).format("YYYY-MM-DD"),
    toDate: dayjs(endDate).format("YYYY-MM-DD"),
    type: "PG",
    tenantId: currentUser?.tenantId,
    period: selectedInterval,
    esg_year: dayjs(startDate).format("YYYY"),
    page: offset,

    locationIds: locationIds,
  };
  const {
    isError,
    isLoading,
    data: pgData,
    refetch,
  } = useQuery({
    queryKey: [
      "get- purchesdGases-data",
      esgYearstate,
      startDate,
      endDate,
      selectedInterval,
      currentUser?.tenantId,
      offset,

      locationIds,
    ],
    queryFn: () => purchesdGasesData(params),
    refetchOnWindowFocus: false,
    staleTime: 100000,
    retry: 0,
  });

  const { mutateAsync: deleteRow } = useMutation({
    mutationKey: ["delete-row"],
    mutationFn: ({ id }: { id: number }) => deleteWasteRow(id),
  });

  const [rows, setRows] = useState<Entity[]>(pgData?.content ?? []);
  console.log(rows);

  const onRowsChange = useOnRowsChanges<Entity>({
    draftRows,
    setDraftRows,
    setEditedRows,
    setInvalidDraftRows,
    setRows,
  });

  const onDeleteSingle = async (params) => {};

  useEffect(() => {
    if (isLoading) {
      setIsloader(true);
    } else {
      setIsloader(false);
    }
    if (isLoading || !pgData) {
      return;
    }
    setRows(pgData.content ?? []);
  }, [isLoading, pgData]);

  const { mutateAsync } = useCreatePgDataRow();

  const { mutateAsync: claculatePg, isPending } = useCreatePgDataCalculator();

  const onSave = useCallback(async () => {
    if (invalidDraftRows.length !== 0) {
      toast.error(intl.formatMessage({ id: "Invalid data, please resolve!" }));
      return;
    }
    const arrayPayload: IPGPayload[] = [];
    for (const index of draftRows) {
      const _row = rows[index];
      if (!_row.purchaseAmountInLb || !_row.co2_Emissions) {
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
        gas: _row.gas!,
        // gasGwp: _row.gasGwp!,
        purchaseAmountInLb: _row.purchaseAmountInLb!,
        co2_Equivalent_Units: "metric ton",
        co2_Equivalent: _row?.co2_Equivalent!,
        n2o_Emission_Units: "kg",
        ch4_Emission_Units: "kg",
        co2_Emission_Units: "kg",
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
        !_rowToCalculate.purchaseAmountInLb ||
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
        calculatorType: "PG",
        fromDate: dayjs(startDate).format("YYYY-MM-DD"),
        toDate: dayjs(endDate).format("YYYY-MM-DD"),
        tenantId: currentUser?.tenantId,
        period: selectedInterval,
        esgYear: dayjs(startDate).format("YYYY"),
        gas: _rowToCalculate.gas!,
        // gasGwp: _rowToCalculate.gasGwp!,
        purchaseAmountInLb: _rowToCalculate.purchaseAmountInLb!,
      };

      try {
        const validationResult = await safeParse(pgSchema, payload);
        if (!validationResult.success) {
          toast.error(
            intl.formatMessage({ id: "Please fill all the required fields" }),
          );

          setInvalidDraftRows((prev) => [...prev, rowIndex]);
          continue;
        }
        const result = await claculatePg({
          ghgEmissionsEntityList: [payload],
        });
        const calculatedValue = result.data[0]?.co2_Emissions;
        const calculatedValuencoE = result.data[0]?.co2_Equivalent;

        setRows((rows) => {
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
          toast.error(
            e.response?.data?.message ??
              `${intl.formatMessage({ id: "Server Error" })})`,
          );
        }
      }
    }
  }, [
    claculatePg,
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
        gas: _rowToSave.gas!,
        // gasGwp: _rowToSave.gasGwp!,
        purchaseAmountInLb: _rowToSave.purchaseAmountInLb!,
      };

      const calculatedData = await claculatePg({
        ghgEmissionsEntityList: [{ ...payload, calculatorType: "PG" }],
      });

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
    [calculatorType, claculatePg, mutateAsync, rows, selectedInterval],
  );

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
        purchaseAmountInLb: 0,
        co2_Emissions: null,
        startDateNow: dayjs(startDate).format("YYYY-MM-DD"),
        endDateNow: dayjs(endDate).format("YYYY-MM-DD"),
      };
      const newRows = produce(rows, (draft) => {
        console.log("draft...", draft);
        draft.unshift(_row as any);
        const newRowIndex = currentDraftIndex.current;
        currentDraftIndex.current++;
        setDraftRows((prev) => [...prev, newRowIndex]);
      });
      setRows(newRows);
    } else {
      toast.error(intl.formatMessage({ id: "Limit completed" }));
    }
  }, [rows, selectedRows.length]);

  const sampleFun = () => {
    window.open("./sample/PG.csv");
  };

  const sampleFunxlsx = () => {
    const link = document.createElement("a");
    link.href = `./sample/PG.XLSX`;
    link.download = "./sample/PG.XLSX";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  useEffect(() => {
    if (!pgData?.content) {
      return; // Return if there's no content
    }

    const data = pgData.content;
    const pageNum = pgData?.pageable?.pageNumber;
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
  }, [allTableData, pgData]);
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
        pageSize * currentPage >= pgData?.numberOfElements &&
        pgData?.pageable?.pageNumber !== pgData?.totalPages
      ) {
        let page = pgData?.pageable?.pageNumber;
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
      <div className="d-flex flex-wrap justify-content-between align-items-center">
        <div
          className="col-3 d-flex align-items-center"
          style={{
            backgroundColor: "",
            borderRadius: "27px",
            paddingLeft: "15px",
          }}
        >
          <h3 className="mt-5 ">
            {" "}
            <FormattedMessage id="Purchased Gases" />
          </h3>
        </div>
        <GHGHeader
          rows={rows || []}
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
          sampleFunxlsx={sampleFunxlsx}
          calId={8}
          calservice={"purchasedgasescalculator"}
          testButton={false}
          selectedRows={selectedRows}
          exportService={"PG"}
          updateDashboard={updateDashboard}
        />
      </div>
      <EditableGrid<
        Entity & {
          actions?: string;
          gas?: string;
          purchaseAmountInLb?: number;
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
        totalPage={pgData?.totalElements}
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
          //   editable: false,
          // },

          {
            minWidth: 80,
            maxWidth: 130,

            headerValueGetter: () => intl.formatMessage({ id: "Gas" }),
            headerTooltip: intl.formatMessage({ id: "Gas" }),
            field: "gas",
            cellEditor: "agSelectCellEditor",
            // cellRenderer: TextCell,
            cellEditorParams: {
              highlightMatch: true,
              valueListMaxHeight: 200,
              values: [
                "Please Select",
                "CO2",
                "CH4",
                "N2O",
                "SF6",
                "NF3",
                "HFC-23",
                "HFC-32",
                "HFC-125",
                "HFC-134a",
                "HFC-143a",
                "HFC-152a",
                "HFC-236fa",
                "CF4",
                "C2F6",
                "C3F8",
                "C4F10",
                "c-C4F8",
                "C5F12",
                "C6F14",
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
            sortingOrder: [null],
          },
          // {
          //   headerName: "Gas GWP",
          //   field: "gasGwp",
          //   cellRenderer: TextCell,
          // },
          {
            minWidth: 230,

            headerValueGetter: () =>
              intl.formatMessage({ id: "Purchase Amount In Lb" }),
            headerTooltip: intl.formatMessage({
              id: "Purchase Amount In Lb",
            }),
            field: "purchaseAmountInLb",
            // cellRenderer: TextCell,
          },
          {
            minWidth: 220,

            headerValueGetter: () =>
              intl.formatMessage({ id: "CO2 Emissions (kg)" }),
            headerTooltip: intl.formatMessage({ id: "CO2 Emissions (kg)" }),
            headerName: "CO2 Emissions (kg)",
            field: "co2_Emissions",
            editable: false,
          },
          {
            minWidth: 200,

            headerName: "co2_Equivalent",
            field: "co2_Equivalent",
            headerValueGetter: () =>
              intl.formatMessage({ id: "CO2 Equivalent (Mt)" }),
            headerTooltip: intl.formatMessage({ id: "CO2 Equivalent (Mt)" }),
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
    </>
  );
};

export default Purchesedgases;
