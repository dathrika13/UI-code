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
  deleteWasteRowBulk,
  getStationaryData,
  useCreateStationDataCalculator,
  useCreateStationaryDataRow,
} from "../../api";
import { FormattedMessage, useIntl } from "react-intl";
import "react-datepicker/dist/react-datepicker.css";
import dayjs from "dayjs";
import toast from "react-hot-toast";
import { produce } from "immer";
import { useAuth } from "@/app/modules/auth";
import { GHGHeader } from "../../components/GhgHeader";
import { IRichCellEditorParams, RowClassRules } from "ag-grid-community";
import { safeParse, minLength } from "valibot";
import { AxiosError } from "axios";
import { useGetCalculatorTypes } from "@/app/api/lookup/api";
import { EditableGrid, GridRefValue } from "@/app/components/EditableGrid";
import { stationarySchema } from "./Schema";
import { EditGridActions } from "@/app/components/EditableGrid/Renderers/EditGridActions";
import { CustomCellRendererProps } from "ag-grid-react";
import { TextCell } from "@/app/components/EditableGrid/Renderers/TextCell";
import { useOnRowsChanges } from "@/app/hooks/useOnRowsChanges";

import {
  useGetAllLeafNodes,
  useGetAllOrganizationByTenant,
} from "@/app/pages/Organisation-setup/api/api";

import "../GHGTabsComponnet.scss";
import Loaders from "@/app/components/loader/Loaders";
import { MdLocalFireDepartment } from "react-icons/md";
import { differenceBy } from "lodash";
import { dashboardUpdate } from "@/app/pages/recommendations/api";
const getFuelState = (fuelType: string) => {
  if (["Plastics", "Tiers", "Peat"].includes(fuelType)) {
    return "Gas";
  }
  return "Solid";
};

const Stationary = ({ locationIds }) => {
  const intl = useIntl();
  const currentDraftIndex = useRef(0);
  const { currentUser, setIsloader } = useAuth();
  console.log(currentUser, "cur");
  const gridRef = useRef<GridRefValue<any>>(null);

  const [startDate, setStartDate] = useState<Date>(new Date());
  const [endDate, setEndDate] = useState<Date>(new Date());
  const [deletedRows, setDeletedRows] = useState<number[]>([]);
  const [selectedInterval, setSelectedInterval] = useState<string>("Daily");
  const [esgYearstate, setEsgYearstate] = useState<Date>(new Date());
  const [draftRows, setDraftRows] = useState<number[]>([]);
  const [invalidDraftRows, setInvalidDraftRows] = useState<number[]>([]);
  const [editedRows, setEditedRows] = useState<number[]>([]);
  const [selectedRows, setSelectedRows] = useState<Entity[]>([]);
  const [allTableData, setAllTableData] = useState<any>({
    pageNumber: 0,
    content: [],
  });
  const [existingPage, setExixstingPage] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [offset, setOffset] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const { data: calculatorTypes } = useGetCalculatorTypes();
  console.log(
    gridRef.current?.grid.api.paginationGetCurrentPage(),
    "from statuionary",
  );

  const calculatorType = useMemo(() => {
    if (!calculatorTypes) {
      return;
    }
    return calculatorTypes.find(
      (item) => item.categoryValue === "Stationary Combustion",
    )?.id;
  }, [calculatorTypes]);

  const {
    data: stationaryDate,
    refetch,
    isLoading,
  } = useQuery({
    queryKey: [
      "get-stationary-data",
      esgYearstate,
      startDate,
      endDate,
      selectedInterval,
      currentUser?.tenantId,
      offset,

      locationIds,
    ],
    queryFn: () =>
      getStationaryData({
        type: "Stationary Combustion",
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

  useEffect(() => {
    if (isLoading) {
      setIsloader(true);
    } else {
      setIsloader(false);
    }
    if (isLoading || !stationaryDate) {
      return;
    }

    setRows(stationaryDate?.content ?? []);
  }, [isLoading, stationaryDate]);

  const { mutateAsync } = useCreateStationaryDataRow();
  const { mutateAsync: claculatedDataSationary, isPending } =
    useCreateStationDataCalculator();

  const [rows, setRows] = useState<Entity[]>(stationaryDate?.content ?? []);
  console.log(stationaryDate);
  const onRowsChange = useOnRowsChanges<Entity>({
    draftRows,
    setDraftRows,
    setEditedRows,
    setInvalidDraftRows,
    setRows,
  });
  const onDeleteSingle = async (params) => {};

  const { mutateAsync: deleteRow } = useMutation({
    mutationKey: ["delete-row"],
    mutationFn: ({ id }: { id: number }) => deleteWasteRow(id),
  });

  const { mutateAsync: deleteBulk } = useMutation({
    mutationKey: ["delete-row"],
    mutationFn: ({ id }: { id: number }) => deleteWasteRowBulk(id),
  });

  const onSave = useCallback(async () => {
    if (invalidDraftRows.length !== 0) {
      toast.error(intl.formatMessage({ id: "Invalid data, please resolve!" }));
      return;
    }
    const arrayPayload: IStationaryPayload[] = [];
    for (const index of draftRows) {
      const _row = rows[index];
      if (
        !_row.quantityCombusted ||
        _row.co2_Emissions === undefined ||
        _row.co2_Emissions === null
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
        scopeType: "Scope 3",
        emission_units: "KG",
        sourceAreaSqFt: _row.sourceAreaSqFt!,
        fuelCombusted: _row.fuelCombusted!,
        fuelState: _row.fuelState!,
        quantityCombusted: _row.quantityCombusted!,
        units: _row.units!,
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
    invalidDraftRows.length,
    mutateAsync,
    refetch,
    draftRows,
    rows,
    calculatorType,
    selectedInterval,
    startDate,
    endDate,
  ]);

  const sampleFun = () => {
    window.open("./sample/Stationary.csv");
  };

  const sampleFunxlsx = () => {
    const link = document.createElement("a");
    link.href = `./sample/Stationary.XLSX`;
    link.download = "./sample/Stationary.XLSX";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const onCalculate = useCallback(async () => {
    for await (const rowIndex of draftRows) {
      const _rowToCalculate = rows[rowIndex];
      if (!_rowToCalculate) {
        return;
      }

      if (
        !_rowToCalculate.quantityCombusted ||
        !_rowToCalculate.fuelCombusted ||
        !_rowToCalculate.units ||
        _rowToCalculate.sourceDescription === "Please Select" ||
        _rowToCalculate.fuelCombusted === "Please Select" ||
        _rowToCalculate.units === "Please Select"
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
        calculatorType: "Stationary Combustion",
        fromDate: dayjs(startDate).format("YYYY-MM-DD"),
        toDate: dayjs(endDate).format("YYYY-MM-DD"),
        tenantId: currentUser?.tenantId,
        period: selectedInterval,
        esgYear: dayjs(startDate).format("YYYY"),
        sourceAreaSqFt: _rowToCalculate.sourceAreaSqFt!,
        fuelCombusted: _rowToCalculate.fuelCombusted!,
        fuelState: _rowToCalculate.fuelState!,
        quantityCombusted: _rowToCalculate.quantityCombusted!,
        units: _rowToCalculate.units!,
        sourceDescription: _rowToCalculate.sourceDescription,
      };

      try {
        const validationResult = await safeParse(stationarySchema, payload);
        if (!validationResult.success) {
          toast.error(
            intl.formatMessage({ id: "Please fill all the required fields" }),
          );
          setInvalidDraftRows((prev) => [...prev, rowIndex]);
          continue;
        }
        const result = await claculatedDataSationary({
          ghgEmissionsEntityList: [payload],
        });
        const calculatedValue = result.data[0]?.co2_Emissions;
        const calculatedValuech4 = result.data[0]?.ch4_Emissions;
        const calculatedValuen2o = result.data[0]?.n2o_Emissions;

        const calculatedValuencoE = result.data[0]?.co2_Equivalent;

        setRows((rows) => {
          const newRows = produce(rows, (draft) => {
            draft[rowIndex] = {
              ...payload,
              co2_Equivalent: calculatedValuencoE,
              co2_Emissions: calculatedValue,
              ch4_Emissions: calculatedValuech4,
              n2o_Emissions: calculatedValuen2o,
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
    claculatedDataSationary,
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

  const onEdit = useCallback(
    async (rowId: number) => {
      if (rowId === null) {
        return;
      }
      const _rowToSave = rows[rowId];
      if (
        !_rowToSave ||
        _rowToSave.sourceDescription === "Please Select" ||
        _rowToSave.sourceDescription === "Please Select" ||
        _rowToSave.fuelCombusted === "Please Select" ||
        _rowToSave.units === "Please Select"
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
        fuelState: _rowToSave.fuelState!,
        quantityCombusted: _rowToSave.quantityCombusted!,
        units: _rowToSave.units!,
        sourceDescription: _rowToSave.sourceDescription,
      };

      const calculatedData = await claculatedDataSationary({
        ghgEmissionsEntityList: [
          { ...payload, calculatorType: "Stationary Combustion" },
        ],
      });

      payload["co2_Emissions"] = calculatedData.data?.[0].co2_Emissions;
      payload["ch4_Emissions"] = calculatedData.data?.[0].ch4_Emissions;
      payload["n2o_Emissions"] = calculatedData.data?.[0].n2o_Emissions;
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
    [
      calculatorType,
      claculatedDataSationary,
      mutateAsync,
      rows,
      selectedInterval,
    ],
  );

  const onDelete = useCallback(async () => {
    //     const DeleteData :any = selectedRows.map((item, index) => {
    //       return  item.id
    //   });

    //   console.log(DeleteData);

    //  await  deleteBulk(DeleteData)

    for await (const [index, row] of selectedRows.entries()) {
      if (!!row.id) {
        await deleteRow({ id: row.id });
      } else {
        setRows((rows) => {
          // const newRows = produce(rows, (draft) => {
          //   draft.splice(index, 1);
          // });
          // console.log("newRows.....", newRows)
          const newRows = rows.filter(
            (item1) =>
              !selectedRows.some((item2) => item2?.rowId === item1?.rowId),
          );
          if (draftRows.length > 0) {
            setDraftRows([]);
          }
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
        rowId: Math.floor(1000 + Math.random() * 9000),
        sourceId: "",
        sourceDescription: "",
        sourceAreaSqFt: 0,
        fuelCombusted: "",
        fuelState: "",
        quantityCombusted: 0,
        units: "",
        co2_Emissions: null,
        ch4_Emissions: null,
        n2o_Emissions: null,
        startDateNow: dayjs(startDate).format("YYYY-MM-DD"),
        endDateNow: dayjs(endDate).format("YYYY-MM-DD"),
      };
      const newRows = produce(rows, (draft) => {
        console.log();
        draft.unshift(_row as any);
        const newRowIndex = currentDraftIndex.current;
        currentDraftIndex.current++;
        setDraftRows((prev) => [...prev, newRowIndex]);
      });
      setRows(newRows);
      console.log(newRows);
      // setAllTableData((prev) => ({
      //   pageNumber: allTableData.pageNumber,
      //   content: [...prev.content, _row],
      // }));
    } else {
      toast.error(intl.formatMessage({ id: "Limit completed" }));
    }
  }, [draftRows.length, endDate, rows, selectedRows.length, startDate]);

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

  useEffect(() => {
    if (!stationaryDate?.content) {
      return; // Return if there's no content
    }

    const data = stationaryDate.content;
    const pageNum = stationaryDate?.pageable?.pageNumber;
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
  }, [allTableData, stationaryDate]);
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
        pageSize * currentPage >= stationaryDate?.numberOfElements &&
        stationaryDate?.pageable?.pageNumber !== stationaryDate?.totalPages
      ) {
        let page = stationaryDate?.pageable?.pageNumber;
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
  console.log(selectedRows, "sl");

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center">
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
          <h3 className="my-1">
            {" "}
            <FormattedMessage id="STATIONARY COMBUSTION" />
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
          selectedRows={selectedRows}
          onDelete={onDelete}
          sampleFun={sampleFun}
          calId={9}
          sampleFunxlsx={sampleFunxlsx}
          calservice={"stationarycombustioncalculator"}
          exportService={"Stationary Combustion"}
          testButton={false}
          updateDashboard={updateDashboard}
        />
      </div>

      <EditableGrid<
        Entity & {
          actions?: string;
          valueListMaxHeight?: number;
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
        suppressPaginationPanel={true}
        callAPInewPage={callAPInewPage}
        isDisableNextButton={false}
        pageSize={pageSize}
        totalPage={stationaryDate?.totalElements}
        existingPage={existingPage}
        columnConfig={[
          {
            minWidth: 190,
            checkboxSelection: true,
            headerCheckboxSelection: rows?.length === 0 ? false : true,

            headerValueGetter: () =>
              intl.formatMessage({ id: "Source Description" }),
            headerTooltip: intl.formatMessage({ id: "Source Description" }),

            cellEditor: "agSelectCellEditor",
            cellEditorParams: () => {
              const leafs = leafElementsData;
              const valuesList = leafs?.map((ele) => ele.description);
              return {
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

          {
            headerValueGetter: () =>
              intl.formatMessage({ id: "Source Area (sq ft)" }),
            headerTooltip: intl.formatMessage({ id: "Source Area (sq ft)" }),
            field: "sourceAreaSqFt",
            // cellRenderer: TextCell,
            minWidth: 175,
          },
          {
            minWidth: 165,
            headerValueGetter: () =>
              intl.formatMessage({ id: "Fuel Combusted" }),
            headerTooltip: intl.formatMessage({ id: "Fuel Combusted" }),
            field: "fuelCombusted",
            cellEditor: "agSelectCellEditor",
            cellEditorParams: {
              valueListMaxHeight: 220,
              values: [
                "Please Select",
                "Anthracite Coal",
                "Bituminous Coal",
                "Sub-bituminous Coal",
                "Lignite Coal",
                "Mixed (Commercial Sector)",
                "Mixed (Electric Power Sector)",
                "Mixed (Industrial Coking)",
                "Mixed (Industrial Sector)",
                "Coal Coke",
                "Municipal Solid Waste",
                "Petroleum Coke (Solid)",
                "Plastics",
                "Tires",
                "Agricultural Byproducts",
                "Peat",
                "Solid Byproducts",
                "Wood and Wood Residuals",
                "Natural Gas",
                "Propane Gas",
                "Landfill Gas",
                "Distillate Fuel Oil No. 2",
                "Residual Fuel Oil No. 6",
                "Kerosene",
                "Liquefied Petroleum Gases (LPG)",
                "Biodiesel (100%)",
                "Ethanol (100%)",
                "Vegetable Oil",
              ],
            },
          },
          {
            minWidth: 218,
            headerValueGetter: () =>
              intl.formatMessage({ id: "Fuel State (solid,liquid,gas)" }),
            headerTooltip: intl.formatMessage({
              id: "Fuel State (solid,liquid,gas)",
            }),
            field: "fuelState",
            cellEditor: "agSelectCellEditor",
            // cellEditorParams: {
            //   values: ["Gas", "Liquid", "Solid"],
            // },
            cellEditorParams: (params) => {
              const x = params.data.fuelCombusted;

              const gasList = ["Natural Gas", "Propane Gas", "Landfill Gas"];

              const solidList = [
                "Anthracite Coal",
                "Bituminous Coal",
                "Sub-bituminous Coal",
                "Lignite Coal",
                "Coal Coke",
                "Municipal Solid Waste",
                "Plastics",
                "Tires",
                "Agricultural Byproducts",
                "Peat",
                "Solid Byproducts",
                "Wood and Wood Residuals",
                "Mixed (Commercial Sector)",
                "Mixed (Electric Power Sector)",
                "Mixed (Industrial Coking)",
                "Mixed (Industrial Sector)",
                "Petroleum Coke (Solid)",
              ];

              const liquidsList = [
                "Distillate Fuel Oil No. 2",
                "Residual Fuel Oil No. 6",
                "Kerosene",
                "Biodiesel (100%)",
                "Ethanol (100%)",
                "Vegetable Oil",
                "Liquefied Petroleum Gases (LPG)",
              ];

              const gasTrue = gasList.includes(x);
              const solidTrue = solidList.includes(x);
              const liquidTrue = liquidsList.includes(x);

              if (gasTrue) {
                return {
                  values: ["Gas"],
                };
              }
              if (solidTrue) {
                return {
                  values: ["Solid"],
                };
              }
              if (liquidTrue) {
                return {
                  values: ["Liquid"],
                };
              }
            },
          },
          {
            minWidth: 190,
            headerValueGetter: () =>
              intl.formatMessage({ id: "Quantity Combusted" }),
            headerTooltip: intl.formatMessage({ id: "Quantity Combusted" }),
            field: "quantityCombusted",
            // cellRenderer: TextCell,
          },
          {
            minWidth: 105,
            headerTooltip: intl.formatMessage({ id: "Units" }),

            headerValueGetter: () => intl.formatMessage({ id: "Units" }),
            field: "units",
            cellEditor: "agSelectCellEditor",
            cellEditorParams: (params) => {
              const x = params.data.fuelState;

              if (x === "Solid") {
                return {
                  values: ["Please Select", "Short Ton", "MMBtu"],
                };
              }
              if (x === "Gas") {
                return {
                  values: ["Please Select", "SCF", "Therm", "MMBtu"],
                };
              }
              if (x === "Liquid") {
                return {
                  values: ["Please Select", "Gallons", "MMBtu"],
                };
              }
            },

            // cellEditorParams: {
            //   values: ["SCF", "Therm", "MMBtu"],
            // },
          },
          {
            minWidth: 176,
            headerTooltip: intl.formatMessage({ id: "CO2 Emissions (kg)" }),
            headerValueGetter: () =>
              intl.formatMessage({ id: "CO2 Emissions (kg)" }),
            field: "co2_Emissions",
            editable: false,
          },
          {
            minWidth: 176,
            headerTooltip: intl.formatMessage({ id: "CH4 Emissions (kg)" }),
            headerValueGetter: () =>
              intl.formatMessage({ id: "CH4 Emissions (kg)" }),
            field: "ch4_Emissions",
            editable: false,
          },
          {
            minWidth: 176,
            headerTooltip: intl.formatMessage({ id: "N2O Emissions (kg)" }),
            headerValueGetter: () =>
              intl.formatMessage({ id: "N2O Emissions (kg)" }),
            field: "n2o_Emissions",
            editable: false,
          },
          {
            minWidth: 185,
            headerName: "CO2 Equivalent",
            field: "co2_Equivalent",
            headerValueGetter: () =>
              intl.formatMessage({ id: "CO2 Equivalent (Mt)" }),
            headerTooltip: intl.formatMessage({ id: "CO2 Equivalent (Mt)" }),
            editable: false,
          },
          {
            minWidth: 200,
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
        // getRowStyle={(params) => {
        //   const rowIndex = params.node.rowIndex;
        //   return {
        //     backgroundColor: rowIndex % 2 === 0 ? 'green' : 'black',
        //     color: rowIndex % 2 === 0 ? 'white' : 'white', // Set text color to white for visibility
        //   };
        // }}
      />
    </>
  );
};

export default Stationary;
