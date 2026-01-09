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
import {
  deleteWasteRow,
  getElectricityData,
  useCreateElectricityDataCalculator,
  useCreateElectricityDataRow,
} from "../../api";
import dayjs from "dayjs";
import { useMutation, useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { FormattedMessage, useIntl } from "react-intl";

import { useAuth } from "@/app/modules/auth";
import { GHGHeader } from "../../components/GhgHeader";
import { produce } from "immer";
import { useGetCalculatorTypes } from "@/app/api/lookup/api";
import { safeParse } from "valibot";
import { RowClassRules } from "ag-grid-community";
import { EditableGrid, GridRefValue } from "@/app/components/EditableGrid";
import { AxiosError } from "axios";
import { electricSchema } from "./Schema";
import { EditGridActions } from "@/app/components/EditableGrid/Renderers/EditGridActions";
import { CustomCellRendererProps } from "ag-grid-react";
import { TextCell } from "@/app/components/EditableGrid/Renderers/TextCell";
import { Loader } from "@/app/components/Loader";
import { useOnRowsChanges } from "@/app/hooks/useOnRowsChanges";
import { useGetAllLeafNodes } from "@/app/pages/Organisation-setup/api/api";
import { differenceBy } from "lodash";
import { dashboardUpdate } from "@/app/pages/recommendations/api";

const Electricity = ({ direction, locationIds }: any) => {
  const { currentUser, setIsloader } = useAuth();
  const intl = useIntl();
  const currentDraftIndex = useRef(0);
  const [deletedRows, setDeletedRows] = useState<number[]>([]);
  const [startDate, setStartDate] = useState<Date>(new Date());
  const [endDate, setEndDate] = useState<Date>(new Date());
  const [selectedInterval, setSelectedInterval] = useState<string>("Daily");
  console.log(selectedInterval, "selectedInterval");

  const [esgYearstate, setEsgYearstate] = useState<Date>(new Date());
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
  const { data: calculatorTypes } = useGetCalculatorTypes();
  const calculatorType = useMemo(() => {
    if (!calculatorTypes) {
      return;
    }
    return calculatorTypes.find((item) => item.categoryValue === "Electricity")
      ?.id;
  }, [calculatorTypes]);
  const columnData = useMemo((): ColumnOrColumnGroup<any>[] => {
    return [
      {
        key: "sourceId",
        frozen: true,
        name: <FormattedMessage id="Source ID" />,
        renderEditCell: textEditor,
      },
      {
        key: "sourceDescription",
        name: <FormattedMessage id="Source Description" />,
        renderEditCell: textEditor,
      },
      {
        key: "sourceArea",
        name: <FormattedMessage id="Source Area (sq ft)" />,
        renderEditCell: textEditor,
      },
      {
        key: "eGridSubregion",
        name: <FormattedMessage id="eGRID Subregion" />,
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
              {/* Add more fuel state options as needed */}
              <option value="AKGD">AKGD (ASCC Alaska Grid)</option>
              <option value="AKMS">AKMS (ASCC Miscellaneous)</option>
              <option value="AZNM">AZNM (WECC Southwest)</option>
              <option value="CAMX">CAMX (WECC California)</option>
              <option value="ERCT">ERCT (ERCOT All)</option>
              <option value="FRCC">FRCC (FRCC All)</option>
              <option value="HIMS">HIMS (HICC Miscellaneous)</option>
              <option value="HIOA">HIOA (HICC Oahu)</option>
              <option value="MROE">MROE (MRO East)</option>
              <option value="MROW">MROW (MRO West)</option>
              <option value="NEWE">NEWE (NPCC New England)</option>
              <option value="NWPP">NWPP (WECC Northwest)</option>
              <option value="NYCW">NYCW (NPCC NYC/Westchester)</option>
              <option value="NYLI">NYLI (NPCC Long Island)</option>
              <option value="NYUP">NYUP (NPCC Upstate NY)</option>
              <option value="PRMS">PRMS (Puerto Rico Miscellaneous)</option>
              <option value="RFCE">RFCE (RFC East)</option>
              <option value="RFCM">RFCM (RFC Michigan)</option>
              <option value="RFCW">RFCW (RFC West)</option>
              <option value="RMPA">RMPA (WECC Rockies)</option>
              <option value="SPNO">SPNO (SPP North)</option>
              <option value="SPSO">SPSO (SPP South)</option>
              <option value="SRMV">SRMV (SERC Mississippi Valley)</option>
              <option value="SRMW">SRMW (SERC Midwest)</option>
              <option value="SRSO">SRSO (SERC South)</option>
              <option value="SRTV">SRTV (SERC Tennessee Valley)</option>
              <option value="SRVC">SRVC (SERC Virginia/Carolina)</option>
            </select>
          );
        },
      },
      {
        key: "ElectricityPurchased",
        name: <FormattedMessage id="Electricity Purchased (kWh)" />,
        renderEditCell: textEditor,
      },
      // {
      //   name: <FormattedMessage id="Market-Based" />,
      //   children: [
      //     {
      //       name: <FormattedMessage id="Emissions Factors" />,
      //       children: [
      //         {
      //           key: "MarketEmissionsEmissionssCo2Emissions",
      //           name: <FormattedMessage id="CO2 Emissions (lb / MWh)" />,
      //           renderEditCell: textEditor,
      //         },
      //         {
      //           key: "MarketEmissionsEmissionssCh4Emissions",
      //           name: <FormattedMessage id="CH4 Emissions(lb / MWh)" />,
      //           renderEditCell: textEditor,
      //         },
      //         {
      //           key: "MarketEmissionsEmissionssN2oEmissions",
      //           name: <FormattedMessage id="N2O Emissions(lb / MWh)" />,
      //           renderEditCell: textEditor,
      //         },
      //       ],
      //     },
      //     {
      //       name: <FormattedMessage id="Emissions" />,
      //       children: [
      //         {
      //           key: "MarketEmissionsCo2Emissions",
      //           name: <FormattedMessage id="CO2 Emissions (Ib)" />,
      //           renderEditCell: textEditor,
      //         },
      //         {
      //           key: "MarketEmissionsCh4Emissions",
      //           name: <FormattedMessage id="CH4 Emissions (Ib)" />,
      //           renderEditCell: textEditor,
      //         },
      //         {
      //           key: "MarketEmissionsN2oEmissions",
      //           name: <FormattedMessage id="N2O Emissions (Ib)" />,
      //           renderEditCell: textEditor,
      //         },
      //       ],
      //     },
      //   ],
      // },
      {
        name: <FormattedMessage id="Location-Based" />,
        children: [
          {
            name: <FormattedMessage id="Emissions" />,
            children: [
              {
                key: "LoacationEmissionssCo2Emissions",
                name: <FormattedMessage id="CO2 Emissions (Ib)" />,
                renderEditCell: textEditor,
              },
              {
                key: "LoacationEmissionsCh4Emissions",
                name: <FormattedMessage id="CH4 Emissions (Ib)" />,
                renderEditCell: textEditor,
              },
              {
                key: "LoacationEmissionsN2oEmissions",
                name: <FormattedMessage id="N2O Emissions (Ib)" />,
                renderEditCell: textEditor,
              },
            ],
          },
        ],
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
                // onClick={() => deleteRow(row?.id)}
              ></i>
            </div>
          );
        },
      },
    ];
  }, []);
  const gridRef = useRef<GridRefValue<any>>(null);
  const {
    isLoading,
    data: ElectricityData,
    refetch,
  } = useQuery({
    queryKey: [
      "get-Electricity-data",
      esgYearstate,
      startDate,
      endDate,
      selectedInterval,
      currentUser?.tenantId,
      offset,
      locationIds,
    ],
    queryFn: () =>
      getElectricityData({
        startDate: dayjs(startDate).format("YYYY-MM-DD"),
        toDate: dayjs(endDate).format("YYYY-MM-DD"),
        type: "Electricity",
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

  const { mutateAsync: deleteRow } = useMutation({
    mutationKey: ["delete-row"],
    mutationFn: ({ id }: { id: number }) => deleteWasteRow(id),
  });

  const [rows, setRows] = useState(ElectricityData?.content ?? []);

  useEffect(() => {
    if (isLoading) {
      setIsloader(true);
    } else {
      setIsloader(false);
    }
    if (isLoading || !ElectricityData) {
      return;
    }
    setRows(ElectricityData?.content ?? []);
  }, [isLoading, ElectricityData]);

  const { mutateAsync } = useCreateElectricityDataRow();
  const { mutateAsync: claculateElectricity, isPending } =
    useCreateElectricityDataCalculator();

  // ---------------------------------------------------------------------------------

  const onDeleteSingle = async (params) => {};

  const onSave = useCallback(async () => {
    if (invalidDraftRows.length !== 0) {
      toast.error(intl.formatMessage({ id: "Invalid data, please resolve!" }));
      return;
    }
    const arrayPayload: ElectricityPayload[] = [];
    for (const index of draftRows) {
      const _row = rows[index];
      if (!_row?.electricityPurchased || !_row?.co2_Emissions) {
        continue;
      }
      const payload: any = {
        ..._row,
        electricityPurchased: _row?.electricityPurchased!,
        fromDate: new Date(_row?.fromDate).getTime(),
        toDate: new Date(_row?.toDate).getTime(),
        calculatorType: calculatorType!,
        period: selectedInterval,
        esgYear: Number(_row?.esgYear),
        scopeType: "Scope 2",
        emission_units: "KG",
        sourceAreaSqFt: _row?.sourceAreaSqFt!,
        gridSubReason: _row?.gridSubReason!,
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

  const onRowsChange = useOnRowsChanges<Entity>({
    draftRows,
    setDraftRows,
    setEditedRows,
    setInvalidDraftRows,
    setRows,
  });

  const onCalculate = useCallback(async () => {
    console.log(draftRows, "draft");
    console.log(startDate, endDate);
    console.log(dayjs(startDate).format("YYYY"), "dayjs(startDate)");
    for await (const rowIndex of draftRows) {
      const _rowToCalculate = rows[rowIndex];
      if (!_rowToCalculate) {
        return;
      }

      if (
        !_rowToCalculate.electricityPurchased ||
        _rowToCalculate.sourceDescription === "Please Select" ||
        _rowToCalculate.gridSubReason === "Please Select"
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
        calculatorType: "Electricity",
        fromDate: dayjs(startDate).format("YYYY-MM-DD"),
        toDate: dayjs(endDate).format("YYYY-MM-DD"),
        tenantId: currentUser?.tenantId,
        period: selectedInterval,
        // esgYear: dayjs(esgYearstate).format("YYYY"),
        esgYear: dayjs(startDate).format("YYYY"),
        electricityPurchased: _rowToCalculate.electricityPurchased,
        sourceAreaSqFt: _rowToCalculate?.sourceAreaSqFt!,
        gridSubReason: _rowToCalculate.gridSubReason!,
      };

      console.log(payload, "payload cal");

      try {
        const validationResult = await safeParse(electricSchema, payload);
        if (!validationResult.success) {
          toast.error(
            intl.formatMessage({ id: "Please fill all the required fields" }),
          );
          setInvalidDraftRows((prev) => [...prev, rowIndex]);
          continue;
        }
        const result = await claculateElectricity({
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
          toast.error(e.response?.data?.message ?? "Server Error");
        }
      }
    }
  }, [
    claculateElectricity,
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

  useEffect(() => {
    if (!ElectricityData?.content) {
      return; // Return if there's no content
    }

    const data = ElectricityData.content;
    const pageNum = ElectricityData?.pageable?.pageNumber;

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
  }, [allTableData, ElectricityData]);

  console.log(allTableData, "allTableData");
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
        pageSize * currentPage >= ElectricityData?.numberOfElements &&
        ElectricityData?.pageable?.pageNumber !== ElectricityData?.totalPages
      ) {
        let page = ElectricityData?.pageable?.pageNumber;
        if (page === 0) {
          page = 1;
        }
        setOffset((p) => p + 1);
        setExixstingPage(currentPage);
      }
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
        _rowToSave.gridSubReason === "Please Select"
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
        gridSubReason: _rowToSave.gridSubReason!,
        electricityPurchased: _rowToSave.electricityPurchased!,
      };

      const calculatedData = await claculateElectricity({
        ghgEmissionsEntityList: [{ ...payload, calculatorType: "Electricity" }],
      });

      payload["co2_Emissions"] = calculatedData.data?.[0].co2_Emissions;
      payload["ch4_Emissions"] = calculatedData.data?.[0].ch4_Emissions;
      payload["n2o_Emissions"] = calculatedData.data?.[0].n2o_Emissions;
      payload["co2_Equivalent"] = calculatedData.data?.[0].co2_Equivalent;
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

    [calculatorType, claculateElectricity, mutateAsync, rows, selectedInterval],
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
      if (selectedRows.length > 0) {
        toast.error(
          intl.formatMessage({ id: "Please de-select before proceeding." }),
        );
        return;
      }
      const _row = {
        sourceId: "",
        sourceDescription: "",
        electricityPurchased: 0,
        gridSubReason: "",
        sourceAreaSqFt: 0,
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
  }, [draftRows.length, rows, selectedRows.length]);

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
    window.open("./sample/electricity.csv");
  };

  const sampleFunxlsx = () => {
    const link = document.createElement("a");
    link.href = `./sample/electricity.XLSX`;
    link.download = "./sample/electricity.XLSX";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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
          <h3 className="mt-5 ">
            {" "}
            {intl.formatMessage({
              id: "Electricity",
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
          calId={5}
          calservice={"electricitycalculator"}
          sampleFunxlsx={sampleFunxlsx}
          testButton={false}
          selectedRows={selectedRows}
          exportService={"Electricity"}
          updateDashboard={updateDashboard}
        />
      </div>

      <EditableGrid<
        Entity & {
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
        totalPage={ElectricityData?.totalElements}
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
          //   editable: false,
          // },
          {
            minWidth: 200,
            headerValueGetter: () =>
              intl.formatMessage({ id: "Source Area (sq ft)" }),
            headerTooltip: intl.formatMessage({ id: "Source Area (sq ft)" }),
            headerName: "Source Area (sq ft)",
            field: "sourceAreaSqFt",
            // cellRenderer: TextCell,
          },
          {
            minWidth: 200,
            headerValueGetter: () =>
              intl.formatMessage({ id: "eGRID Subregion" }),
            headerTooltip: intl.formatMessage({ id: "eGRID Subregion" }),
            headerName: "eGRID Subregion",
            field: "gridSubReason",
            cellEditor: "agSelectCellEditor",
            cellEditorParams: {
              highlightMatch: true,
              valueListMaxHeight: 200,
              values: [
                "Please Select",
                "AKGD (ASCC Alaska Grid)",
                "AKMS (ASCC Miscellaneous)",
                "AZNM (WECC Southwest)",
                "CAMX (WECC California)",
                "ERCT (ERCOT All)",
                "FRCC (FRCC All)",
                "HIMS (HICC Miscellaneous)",
                "HIOA (HICC Oahu)",
                "MROE (MRO East)",
                "MROW (MRO West)",
                "NEWE (NPCC New England)",
                "NWPP (WECC Northwest)",
                "NYCW (NPCC NYC/Westchester)",
                "NYLI (NPCC Long Island)",
                "NYUP (NPCC Upstate NY)",
                "PRMS (Puerto Rico Miscellaneous)",
                "RFCE (RFC East)",
                "RFCM (RFC Michigan)",
                "RFCW (RFC West)",
                "RMPA (WECC Rockies)",
                "SPNO (SPP North)",
                "SPSO (SPP South)",
                "SRMV (SERC Mississippi Valley)",
                "SRMW (SERC Midwest)",
                "SRSO (SERC South)",
                "SRTV (SERC Tennessee Valley)",
                "SRVC (SERC Virginia/Carolina)",
              ],
            },
          },

          {
            minWidth: 200,

            headerValueGetter: () =>
              intl.formatMessage({ id: "Electricity Purchased (kWh)" }),
            headerTooltip: intl.formatMessage({
              id: "Electricity Purchased (kWh)",
            }),
            headerName: intl.formatMessage({
              id: "Electricity Purchased (kWh)",
            }),
            field: "electricityPurchased",
            // cellRenderer: TextCell,
          },

          {
            minWidth: 200,

            headerName: intl.formatMessage({ id: "Location-Based" }),
            headerValueGetter: () =>
              intl.formatMessage({ id: "Location-Based" }),
            headerTooltip: intl.formatMessage({ id: "Location-Based" }),
            children: [
              {
                headerValueGetter: () =>
                  intl.formatMessage({ id: "Emissions" }),
                headerTooltip: intl.formatMessage({ id: "Emissions" }),
                headerName: "Emissions",
                children: [
                  {
                    minWidth: 200,
                    columnGroupShow: "closed",
                    field: "total",
                    headerValueGetter: () => intl.formatMessage({ id: "..." }),
                    headerTooltip: intl.formatMessage({ id: "..." }),
                    editable: false,
                    suppressMenu: true,
                  },
                  {
                    minWidth: 200,
                    headerValueGetter: () =>
                      intl.formatMessage({ id: "CO2 Emissions (kg)" }),
                    headerTooltip: intl.formatMessage({
                      id: "CO2 Emissions (kg)",
                    }),
                    headerName: "Co2_Emissions (lb)",
                    columnGroupShow: "open",
                    editable: false,

                    field: "co2_Emissions",
                  },
                  {
                    minWidth: 200,

                    headerValueGetter: () =>
                      intl.formatMessage({ id: "CH4 Emissions (kg)" }),
                    headerTooltip: intl.formatMessage({
                      id: "CH4 Emissions (kg)",
                    }),
                    headerName: "Ch4_Emissions (lb)",
                    columnGroupShow: "open",
                    editable: false,

                    field: "ch4_Emissions",
                  },
                  {
                    minWidth: 200,

                    headerValueGetter: () =>
                      intl.formatMessage({ id: "N2O Emissions (kg)" }),
                    headerTooltip: intl.formatMessage({
                      id: "N2O Emissions (kg)",
                    }),
                    headerName: "N2o_Emissions (lb)",
                    columnGroupShow: "open",
                    field: "n2o_Emissions",
                    editable: false,
                  },
                ],
              },
            ],
          },
          {
            minWidth: 200,

            headerValueGetter: () =>
              intl.formatMessage({ id: "CO2 Equivalent (Mt)" }),
            headerTooltip: intl.formatMessage({ id: "CO2 Equivalent (Mt)" }),
            headerName: "co2_Equivalent",
            field: "co2_Equivalent",
            editable: false,
          },
          {
            minWidth: 150,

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
    </>
  );
};

export default Electricity;
