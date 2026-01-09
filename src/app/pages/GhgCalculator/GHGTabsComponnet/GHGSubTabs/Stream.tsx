import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import "react-data-grid/lib/styles.css";
import "../GHGTabsComponnet.scss";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  deleteWasteRow,
  getStreamData,
  useCreateStreamDataCalculator,
  useCreateStreamDataRow,
} from "../../api";
import dayjs from "dayjs";
import { useAuth } from "@/app/modules/auth";
import toast from "react-hot-toast";
import { EditGridActions } from "@/app/components/EditableGrid/Renderers/EditGridActions";
import { CustomCellRendererProps } from "ag-grid-react";
import { GHGHeader } from "../../components/GhgHeader";
import { TextCell } from "@/app/components/EditableGrid/Renderers/TextCell";
import {
  EditableGrid,
  GridRefValue,
  RowChange,
} from "@/app/components/EditableGrid";
import unique from "lodash/uniq";
import { RowClassRules } from "ag-grid-community";
import { useGetCalculatorTypes } from "@/app/api/lookup/api";
import { AxiosError } from "axios";
import { produce } from "immer";
import { safeParse } from "valibot";
import { streamSchema } from "./Schema";
import { Loader } from "@/app/components/Loader";
import { FormattedMessage, useIntl } from "react-intl";
import { useOnRowsChanges } from "@/app/hooks/useOnRowsChanges";
import {
  useGetAllLeafNodes,
  useGetAllOrganizationByTenant,
} from "@/app/pages/Organisation-setup/api/api";
import { differenceBy } from "lodash";
import { dashboardUpdate } from "@/app/pages/recommendations/api";

const Stream = ({ direction, locationIds }: any) => {
  const { currentUser, setIsloader } = useAuth();

  const gridRef = useRef<GridRefValue<any>>(null);

  const intl = useIntl();

  const [esgYearstate, setEsgYearstate] = useState<Date>(new Date());

  const [startDate, setStartDate] = useState<Date>(new Date());
  const [endDate, setEndDate] = useState<Date>(new Date());
  const [selectedInterval, setSelectedInterval] = useState<string>("Daily");
  const [draftRows, setDraftRows] = useState<number[]>([]);
  const [editedRows, setEditedRows] = useState<number[]>([]);
  const [selectedRows, setSelectedRows] = useState<Entity[]>([]);
  const [invalidDraftRows, setInvalidDraftRows] = useState<number[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [offset, setOffset] = useState(1);
  const [existingPage, setExixstingPage] = useState(1);
  const [allTableData, setAllTableData] = useState<any>({
    pageNumber: 0,
    content: [],
  });
  const currentDraftIndex = useRef(0);
  const [deletedRows, setDeletedRows] = useState<number[]>([]);
  const {
    isLoading,
    data: streamData,
    refetch,
  } = useQuery({
    queryKey: [
      "get-Stream-data",
      esgYearstate,
      startDate,
      endDate,
      selectedInterval,
      currentUser?.tenantId,
      offset,

      locationIds,
    ],
    queryFn: () =>
      getStreamData({
        startDate: dayjs(startDate).format("YYYY-MM-DD"),
        toDate: dayjs(endDate).format("YYYY-MM-DD"),
        type: "Steam",
        tenantId: currentUser?.tenantId,
        period: selectedInterval,
        esg_year: dayjs(startDate).format("YYYY"),
        page: offset,

        locationIds: locationIds,
      }),
    refetchOnWindowFocus: false,
    staleTime: 100000,
    retry: 0,
  });

  const { data: calculatorTypes } = useGetCalculatorTypes();

  const calculatorType = useMemo(() => {
    if (!calculatorTypes) {
      return;
    }

    return calculatorTypes.find((item) => item.categoryValue === "Steam")?.id;
  }, [calculatorTypes]);
  const [rows, setRows] = useState(streamData?.content ?? []);

  useEffect(() => {
    if (isLoading) {
      setIsloader(true);
    } else {
      setIsloader(false);
    }
    if (isLoading || !streamData) {
      return;
    }
    setRows(streamData?.content || []);
  }, [isLoading, streamData]);

  const { mutateAsync: deleteRow } = useMutation({
    mutationKey: ["delete-row"],
    mutationFn: ({ id }: { id: number }) => deleteWasteRow(id),
  });

  const onDeleteSingle = async (params) => {};

  const { mutateAsync } = useCreateStreamDataRow();
  const { mutateAsync: claculateStream, isPending } =
    useCreateStreamDataCalculator();

  const onSave = useCallback(async () => {
    if (invalidDraftRows.length !== 0) {
      toast.error(intl.formatMessage({ id: "Invalid data, please resolve!" }));
      return;
    }
    const arrayPayload: StreamPayload[] = [];
    for (const index of draftRows) {
      const _row = rows[index];
      if (
        !_row.steamPurchased ||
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
        scopeType: "Scope 2",
        emission_units: "KG",
        sourceAreaSqFt: _row.sourceAreaSqFt!,
        fuelCombusted: _row.fuelCombusted!,
        biolerEffiPercent: _row.biolerEffiPercent!,
        steamPurchased: _row.steamPurchased!,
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
        !_rowToCalculate.steamPurchased ||
        _rowToCalculate.sourceDescription === "Please Select" ||
        _rowToCalculate.fuelCombusted === "Please Select"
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
        calculatorType: "Steam",
        fromDate: dayjs(startDate).format("YYYY-MM-DD"),
        toDate: dayjs(endDate).format("YYYY-MM-DD"),
        tenantId: currentUser?.tenantId,
        period: selectedInterval,
        esgYear: dayjs(startDate).format("YYYY"),
        sourceAreaSqFt: _rowToCalculate.sourceAreaSqFt!,
        fuelCombusted: _rowToCalculate.fuelCombusted!,
        biolerEffiPercent: _rowToCalculate.biolerEffiPercent!,
        steamPurchased: _rowToCalculate.steamPurchased!,
      };

      try {
        const validationResult = safeParse(streamSchema, payload);
        if (!validationResult.success) {
          setInvalidDraftRows((prev) => [...prev, rowIndex]);
          continue;
        }
        const result = await claculateStream({
          ghgEmissionsEntityList: [payload],
        });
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
    claculateStream,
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

  const onRowsChange = useOnRowsChanges<Entity>({
    draftRows,
    setDraftRows,
    setEditedRows,
    setInvalidDraftRows,
    setRows,
  });

  const onEdit = useCallback(
    async (rowId: number) => {
      if (rowId === null) {
        return;
      }
      const _rowToSave = rows[rowId];
      if (
        !_rowToSave ||
        _rowToSave.sourceDescription === "Please Select" ||
        _rowToSave.fuelCombusted === "Please Select"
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
        sourceAreaSqFt: _rowToSave.sourceAreaSqFt!,
        fuelCombusted: _rowToSave.fuelCombusted!,
        biolerEffiPercent: _rowToSave.biolerEffiPercent!,
        steamPurchased: _rowToSave.steamPurchased!,
        co2_Equivalent_Units: "metric ton",
      };

      const calculatedData = await claculateStream({
        ghgEmissionsEntityList: [{ ...payload, calculatorType: "Steam" }],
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
    },
    [calculatorType, claculateStream, mutateAsync, rows, selectedInterval],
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
  //   setRows(newRows);
  // }, [rows, selectedRows.length]);

  const onAddRow = useCallback(() => {
    if (draftRows.length < 100) {
      if (selectedRows.length > 0) {
        toast.error(
          intl.formatMessage({ id: "Please de-select before proceeding." }),
        );
        return;
      }
      const _row = {
        sourceId: "",
        sourceDescription: "",
        sourceAreaSqFt: 0,
        fuelCombusted: "",
        biolerEffiPercent: 0,
        steamPurchased: 0,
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
    window.open("./sample/steam.csv");
  };

  const sampleFunxlsx = () => {
    const link = document.createElement("a");
    link.href = `./sample/steam.XLSX`;
    link.download = "./sample/steam.XLSX";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  useEffect(() => {
    if (!streamData?.content) {
      return; // Return if there's no content
    }

    const data = streamData.content;
    const pageNum = streamData?.pageable?.pageNumber;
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
  }, [allTableData, streamData]);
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
        pageSize * currentPage >= streamData?.numberOfElements &&
        streamData?.pageable?.pageNumber !== streamData?.totalPages
      ) {
        let page = streamData?.pageable?.pageNumber;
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
          className="col-3 d-flex gap-2"
          style={{
            backgroundColor: "",
            borderRadius: "27px",
            paddingLeft: "15px",
          }}
        >
          {/* <MdOutlineCo2
            size="45"
            className="mt-0 my-0  "
            style={{ color: "#1BC5BD", fontSize: "44px" }}
          /> */}

          <h3 className="mt-5">
            {" "}
            {intl.formatMessage({
              id: "Steam",
            })}
          </h3>
        </div>

        <GHGHeader
          rows={rows ?? []}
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
          calId={6}
          calservice={"steamcalculator"}
          sampleFunxlsx={sampleFunxlsx}
          testButton={false}
          selectedRows={selectedRows}
          exportService={"Steam"}
          updateDashboard={updateDashboard}
        />
      </div>

      <EditableGrid<
        Entity & {
          sourceAreaSqFt?: number;
          fuelCombusted?: string;
          biolerEffiPercent?: number;
          steamPurchased?: number;
          actions?: string;
          total?: string;
          co2_Equivalent?: number;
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
        totalPage={streamData?.totalElements}
        existingPage={existingPage}
        columnConfig={[
          {
            minWidth: 200,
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
            headerValueGetter: () => intl.formatMessage({ id: "From Date" }),
            headerTooltip: intl.formatMessage({ id: "From Date" }),
            field: "startDateNow",
            minWidth: 125,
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
            minWidth: 125,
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
            minWidth: 200,

            headerName: "Source Area (sq ft)",
            headerValueGetter: () =>
              intl.formatMessage({ id: "Source Area (sq ft)" }),
            field: "sourceAreaSqFt",
            // cellRenderer: TextCell,
            headerTooltip: intl.formatMessage({ id: "Source Area (sq ft)" }),
          },
          {
            minWidth: 200,

            headerName: "Fuel Type",
            headerValueGetter: () => intl.formatMessage({ id: "Fuel Type" }),
            headerTooltip: intl.formatMessage({ id: "Fuel Type" }),
            field: "fuelCombusted",
            cellEditor: "agSelectCellEditor",
            cellEditorParams: {
              highlightMatch: true,
              valueListMaxHeight: 200,
              values: [
                "Please Select",
                "Natural Gas",
                "Distillate Fuel Oil No. 2",
                "Residual Fuel Oil No. 6",
                "Kerosene",
                "Liquefied Petroleum Gases (LPG)",
                "Anthracite Coal",
                "Bituminous Coal",
                "Sub-bituminous Coal",
                "Lignite Coal",
                "Mixed (Electric Power Sector)",
                "Coal Coke",
                "Wood and Wood Residuals",
                "Landfill Gas",
              ],
            },
          },
          {
            minWidth: 200,

            headerValueGetter: () =>
              intl.formatMessage({ id: "Boiler Efficiency (%)" }),
            headerTooltip: intl.formatMessage({
              id: "Boiler Efficiency (%)",
            }),
            headerName: intl.formatMessage({
              id: "Boiler Efficiency (%)",
            }),
            field: "biolerEffiPercent",

            // cellRenderer: TextCell,
          },
          {
            minWidth: 200,

            headerValueGetter: () =>
              intl.formatMessage({ id: "Steam Purchased (mmBtu)" }),
            headerTooltip: intl.formatMessage({
              id: "Steam Purchased (mmBtu)",
            }),
            headerName: intl.formatMessage({
              id: "Steam Purchased (mmBtu)",
            }),
            field: "steamPurchased",
            // cellRenderer: TextCell,
          },
          {
            minWidth: 200,

            headerName: "Location-Based",
            headerValueGetter: () =>
              intl.formatMessage({ id: "Location-Based" }),
            headerTooltip: intl.formatMessage({ id: "Location-Based" }),
            children: [
              // {
              //   headerName: "Emissions Factors",
              //   headerValueGetter: () =>
              //     intl.formatMessage({ id: "Emissions Factors" }),
              //   headerTooltip: intl.formatMessage({
              //     id: "Emissions Factors",
              //   }),
              //   children: [
              //     {
              //       columnGroupShow: "closed",
              //       field: "total",
              //       editable: false,
              //       headerValueGetter: () =>
              //         intl.formatMessage({ id: "total" }),
              //       headerTooltip: intl.formatMessage({ id: "total" }),
              //     },
              //     {
              //       headerValueGetter: () =>
              //         intl.formatMessage({
              //           id: "CO2 Emissions (kg / mmBtu)",
              //         }),
              //         headerTooltip:
              //           intl.formatMessage({
              //             id: "CO2 Emissions (kg / mmBtu)",
              //           }),
              //       headerName: "CO2 Emissions (kg / mmBtu)",
              //       columnGroupShow: "open",
              //       field: "co2_Emissions",
              //       editable: false,
              //     },
              //     {
              //       headerValueGetter: () =>
              //         intl.formatMessage({
              //           id: "CH2 Emissions (kg / mmBtu)",
              //         }),
              //         headerTooltip:
              //           intl.formatMessage({
              //             id: "CH2 Emissions (kg / mmBtu)",
              //           }),
              //       headerName: "CH4 Emissions (kg / mmBtu)",
              //       columnGroupShow: "open",
              //       editable: false,

              //       field: "ch4_Emissions",
              //     },
              //     {
              //       headerValueGetter: () =>
              //         intl.formatMessage({
              //           id: "N2O Emissions (kg / mmBtu)",
              //         }),
              //         headerTooltip:
              //           intl.formatMessage({
              //             id: "N2O Emissions (kg / mmBtu)",
              //           }),
              //       headerName: "N2o Emissions (kg / mmBtu)",
              //       columnGroupShow: "open",
              //       field: "n2o_Emissions",
              //       editable: false,
              //     },
              //   ],
              // },
              {
                minWidth: 200,

                headerName: "Emissions",
                headerValueGetter: () =>
                  intl.formatMessage({ id: "Emissions" }),
                headerTooltip: intl.formatMessage({ id: "Emissions" }),
                children: [
                  {
                    minWidth: 200,

                    columnGroupShow: "closed",
                    headerValueGetter: () =>
                      intl.formatMessage({ id: "total" }),
                    headerTooltip: intl.formatMessage({ id: "total" }),
                    field: "total",
                    editable: false,
                  },
                  {
                    minWidth: 200,

                    columnGroupShow: "open",
                    editable: false,
                    field: "co2_Emissions",
                    headerName: "CO2 Emissions (kg)",
                    headerValueGetter: () =>
                      intl.formatMessage({ id: "CO2 Emissions (kg)" }),
                    headerTooltip: intl.formatMessage({
                      id: "CO2 Emissions (kg)",
                    }),
                  },
                  {
                    minWidth: 200,

                    columnGroupShow: "open",
                    editable: false,
                    field: "ch4_Emissions",
                    headerName: "CH4 Emissions (kg)",
                    headerValueGetter: () =>
                      intl.formatMessage({ id: "CH4 Emissions (kg)" }),
                    headerTooltip: intl.formatMessage({
                      id: "CH4 Emissions (kg)",
                    }),
                  },
                  {
                    minWidth: 200,

                    columnGroupShow: "open",
                    editable: false,
                    field: "n2o_Emissions",
                    headerName: "N2O Emissions (kg)",
                    headerValueGetter: () =>
                      intl.formatMessage({ id: "N2O Emissions (kg)" }),
                    headerTooltip: intl.formatMessage({
                      id: "N2O Emissions (kg)",
                    }),
                  },
                ],
              },
            ],
          },
          // {
          //   headerName: "Market-Based",
          //   headerValueGetter: () =>
          //     intl.formatMessage({ id: "Market-Based" }),
          //   headerTooltip: intl.formatMessage({ id: "Market-Based" }),
          //   children: [
          //     {
          //       headerName: "Emission Factors",
          //       headerTooltip: intl.formatMessage({ id: "Emission Factors" }),
          //       headerValueGetter: () =>
          //         intl.formatMessage({ id: "Emission Factors" }),
          //       children: [
          //         {
          //           columnGroupShow: "closed",
          //           field: "total",
          //           editable: false,
          //           headerValueGetter: () =>
          //             intl.formatMessage({ id: "total" }),
          //           headerTooltip: intl.formatMessage({ id: "total" }),
          //         },
          //         {
          //           headerValueGetter: () =>
          //             intl.formatMessage({
          //               id: "CO2 Emissions (kg / mmBtu)",
          //             }),
          //           headerTooltip: intl.formatMessage({
          //             id: "CO2 Emissions (kg / mmBtu)",
          //           }),
          //           headerName: "CO2 Emissions (kg / mmBtu)",
          //           columnGroupShow: "open",
          //           field: "co2_Emissions",
          //           editable: false,
          //         },
          //         {
          //           headerValueGetter: () =>
          //             intl.formatMessage({
          //               id: "CH2 Emissions (kg / mmBtu)",
          //             }),
          //           headerName: "CH4 Emissions (kg / mmBtu)",
          //           columnGroupShow: "open",
          //           editable: false,
          //           headerTooltip: intl.formatMessage({
          //             id: "CH2 Emissions (kg / mmBtu)",
          //           }),

          //           field: "ch4_Emissions",
          //         },
          //         {
          //           headerValueGetter: () =>
          //             intl.formatMessage({
          //               id: "N2O Emissions (kg / mmBtu)",
          //             }),
          //           headerTooltip: intl.formatMessage({
          //             id: "N2O Emissions (kg / mmBtu)",
          //           }),
          //           headerName: "N2o Emissions (kg / mmBtu)",
          //           columnGroupShow: "open",
          //           field: "n2o_Emissions",
          //           editable: false,
          //         },
          //       ],
          //     },
          //     {
          //       headerName: "Emissions",
          //       headerValueGetter: () =>
          //         intl.formatMessage({ id: "Emissions" }),
          //       headerTooltip: intl.formatMessage({ id: "Emissions" }),
          //       children: [
          //         {
          //           columnGroupShow: "closed",
          //           field: "total",
          //           editable: false,
          //           headerValueGetter: () =>
          //             intl.formatMessage({ id: "total" }),
          //           headerTooltip: intl.formatMessage({ id: "total" }),
          //         },
          //         {
          //           columnGroupShow: "open",
          //           editable: false,
          //           headerValueGetter: () =>
          //             intl.formatMessage({ id: "CO2 Emissions (kg)" }),
          //           headerTooltip: intl.formatMessage({
          //             id: "CO2 Emissions (kg)",
          //           }),

          //           field: "co2_Emissions",
          //           headerName: "CH2 Emissions (kg)",
          //         },
          //         {
          //           columnGroupShow: "open",
          //           editable: false,
          //           headerValueGetter: () =>
          //             intl.formatMessage({ id: "CH4 Emissions (kg)" }),
          //           headerTooltip: intl.formatMessage({
          //             id: "CH4 Emissions (kg)",
          //           }),
          //           field: "ch4_Emissions",
          //           headerName: "CH4 Emissions (kg)",
          //         },
          //         {
          //           columnGroupShow: "open",
          //           editable: false,
          //           headerValueGetter: () =>
          //             intl.formatMessage({ id: "N2O Emissions (kg)" }),
          //           headerTooltip: intl.formatMessage({
          //             id: "N2O Emissions (kg)",
          //           }),
          //           field: "n2o_Emissions",
          //           headerName: "N2O Emissions (kg)",
          //         },
          //       ],
          //     },
          //   ],
          // },
          {
            minWidth: 200,

            headerName: "CO2 Equivalent",
            headerValueGetter: () =>
              intl.formatMessage({ id: "CO2 Equivalent (Mt)" }),
            headerTooltip: intl.formatMessage({ id: "CO2 Equivalent (Mt)" }),
            field: "co2_Equivalent",
            editable: false,
          },
          //  ---------------------------------
          {
            minWidth: 140,

            field: "actions",
            headerValueGetter: () => intl.formatMessage({ id: "ACTIONS" }),
            headerTooltip: intl.formatMessage({ id: "ACTIONS" }),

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

export default Stream;
