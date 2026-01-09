import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import "react-datepicker/dist/react-datepicker.css";
import { safeParse } from "valibot";
import "../GHGTabsComponnet.scss";

import { useMutation, useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import { produce, setAutoFreeze } from "immer";
import "../GHGTabsComponnet.scss";
import {
  deleteWasteRow,
  offsetsGasesData,
  useCreateoffsetDataCalculator,
  useCreateoffsetDataRow,
} from "../../api";
import toast from "react-hot-toast";
import { FormattedMessage, useIntl } from "react-intl";
import { useAuth } from "@/app/modules/auth";
import { EditableGrid, GridRefValue } from "@/app/components/EditableGrid";
import { TextCell } from "@/app/components/EditableGrid/Renderers/TextCell";
import { EditGridActions } from "@/app/components/EditableGrid/Renderers/EditGridActions";
import { GHGHeader } from "../../components/GhgHeader";
import { AxiosError } from "axios";
import { offsetSchema } from "./Schema";
import { RowClassRules } from "ag-grid-community";
import { CustomCellRendererProps } from "ag-grid-react";
import { useGetCalculatorTypes } from "@/app/api/lookup/api";
import { Loader } from "@/app/components/Loader";
import { useOnRowsChanges } from "@/app/hooks/useOnRowsChanges";
import {
  useGetAllLeafNodes,
  useGetAllOrganizationByTenant,
} from "@/app/pages/Organisation-setup/api/api";
import { differenceBy } from "lodash";

setAutoFreeze(false);
//
const Offsets = ({ locationIds }) => {
  const { currentUser, setIsloader } = useAuth();

  const intl = useIntl();

  const { data } = useGetCalculatorTypes();

  const calculatorType = useMemo(() => {
    if (!data) {
      return;
    }

    return data.find((item) => item.categoryValue === "OFFSET")?.id;
  }, [data]);

  const currentDraftIndex = useRef(0);

  const [startDate, setStartDate] = useState<Date>(new Date());
  const [endDate, setEndDate] = useState<Date>(new Date());
  const [selectedInterval, setSelectedInterval] = useState<string>("Daily");
  const [esgYearstate, setEsgYearstate] = useState<Date>(new Date());

  const [draftRows, setDraftRows] = useState<number[]>([]);
  const [invalidDraftRows, setInvalidDraftRows] = useState<number[]>([]);
  const [selectedRows, setSelectedRows] = useState<Entity[]>([]);
  const gridRef = useRef<GridRefValue<any>>(null);
  const [editedRows, setEditedRows] = useState<number[]>([]);
  const [deletedRows, setDeletedRows] = useState<number[]>([]);
  const [allTableData, setAllTableData] = useState<any>({
    pageNumber: 0,
    content: [],
  });
  const [existingPage, setExixstingPage] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [offset, setOffset] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const {
    data: offsetData,
    refetch,
    isLoading,
  } = useQuery({
    queryKey: [
      "get-offset-data",
      esgYearstate,
      startDate,
      endDate,
      selectedInterval,
      currentUser?.tenantId,
      offset,
      locationIds,
    ],
    queryFn: () =>
      offsetsGasesData({
        startDate: dayjs(startDate).format("YYYY-MM-DD"),
        toDate: dayjs(endDate).format("YYYY-MM-DD"),
        type: "OFFSET",
        tenantId: currentUser?.tenantId,
        period: selectedInterval,
        esgYear: dayjs(startDate).format("YYYY"),
        page: offset,
        locationIds: locationIds,
      }),
    refetchOnWindowFocus: false,
    staleTime: 100000,
    retry: 0,
  });

  const { mutateAsync } = useCreateoffsetDataRow();
  const { mutateAsync: calculateOffset, isPending } =
    useCreateoffsetDataCalculator();

  const { mutateAsync: deleteRow } = useMutation({
    mutationKey: ["delete-row"],
    mutationFn: ({ id }: { id: number }) => deleteWasteRow(id),
  });

  const [rows, setRows] = useState<Entity[]>(offsetData?.content ?? []);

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
    if (isLoading || !offsetData) {
      return;
    }
    setRows(offsetData?.content ?? []);
  }, [isLoading, offsetData]);

  const onSave = useCallback(async () => {
    if (invalidDraftRows.length !== 0) {
      toast.error(intl.formatMessage({ id: "Invalid data, please resolve!" }));
      return;
    }
    const arrayPayload: IOffsetPayload[] = [];
    for (const index of draftRows) {
      const _row = rows[index];
      if (!_row.offpurchaseMetricTons) {
        continue;
      }
      const payload: any = {
        ..._row,
        offpurchaseMetricTons: _row?.offpurchaseMetricTons!,
        fromDate: new Date(_row?.fromDate).getTime(),
        toDate: new Date(_row?.toDate).getTime(),
        calculatorType: calculatorType!,
        period: selectedInterval,
        esgYear: Number(_row?.esgYear),
        scopeType: "Scope 3",
        emission_units: "KG",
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
    refetch,
    draftRows,
    rows,
    calculatorType,
    selectedInterval,
    mutateAsync,
    setDraftRows,
  ]);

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
        offpurchaseMetricTons: 0,
        co2_Emissions: null,
        co2_Equivalent: null,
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

  const onCalculate = useCallback(async () => {
    for await (const rowIndex of draftRows) {
      const _rowToCalculate = rows[rowIndex];
      if (!_rowToCalculate) {
        return;
      }

      if (
        !_rowToCalculate.offpurchaseMetricTons ||
        _rowToCalculate.sourceDescription === "Please Select"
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
        calculatorType: "OFFSET",
        fromDate: dayjs(startDate).format("YYYY-MM-DD"),
        toDate: dayjs(endDate).format("YYYY-MM-DD"),
        tenantId: currentUser?.tenantId,
        period: selectedInterval,
        esgYear: dayjs(startDate).format("YYYY"),
        offpurchaseMetricTons: _rowToCalculate.offpurchaseMetricTons,
      };

      try {
        const validationResult = await safeParse(offsetSchema, payload);
        if (!validationResult.success) {
          toast.error(
            intl.formatMessage({ id: "Please fill all the required fields" }),
          );
          setInvalidDraftRows((prev) => [...prev, rowIndex]);
          continue;
        }
        const result = await calculateOffset({
          ghgEmissionsEntityList: [payload],
        });

        const calculatedValue = result.data[0]?.co2_Emissions;

        setRows((rows) => {
          const newRows = produce(rows, (draft) => {
            draft[rowIndex] = {
              ...payload,
              co2_Emissions: calculatedValue,
            };
          });

          return newRows;
        });
      } catch (e) {
        if (e instanceof AxiosError) {
          toast.error(
            e.response?.data?.message ??
              `${intl.formatMessage({ id: "Server Error" })}`,
          );
        }
      }
    }
  }, [
    calculateOffset,
    currentUser?.tenantId,
    draftRows,
    endDate,
    esgYearstate,
    rows,
    selectedInterval,
    startDate,
  ]);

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
      if (!_rowToSave || _rowToSave.sourceDescription === "Please Select") {
        toast.error(
          intl.formatMessage({ id: "Please fill all the required fields" }),
        );
      }

      const payload: any = {
        ..._rowToSave,
        calculatorType: calculatorType!,
        period: selectedInterval,
        offpurchaseMetricTons: _rowToSave.offpurchaseMetricTons!,
      };

      const calculatedData = await calculateOffset({
        ghgEmissionsEntityList: [{ ...payload, calculatorType: "OFFSET" }],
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
    [calculateOffset, calculatorType, mutateAsync, rows, selectedInterval],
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

  const onDeleteSingle = async (params) => {};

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
    console.log("Hi offsets");
  };

  useEffect(() => {
    if (!offsetData?.content) {
      return; // Return if there's no content
    }

    const data = offsetData.content;
    const pageNum = offsetData?.pageable?.pageNumber;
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
  }, [allTableData, offsetData]);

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
        pageSize * currentPage >= offsetData?.numberOfElements &&
        offsetData?.pageable?.pageNumber !== offsetData?.totalPages
      ) {
        let page = offsetData?.pageable?.pageNumber;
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
          <h3 className="mt-5 ">
            {" "}
            {intl.formatMessage({
              id: "Offsets",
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
          calId={11}
          calservice={"offsetcalculator"}
          testButton={true}
          selectedRows={selectedRows}
          exportService={"OFFSET"}
        />
      </div>

      <EditableGrid<
        Entity & {
          actions?: string;
          boolean?: boolean;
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
        totalPage={offsetData?.totalElements}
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
            minWidth: 200,
            headerValueGetter: () =>
              intl.formatMessage({
                id: "Offsets Purchased (MetricTons CO2e)",
              }),
            headerTooltip: intl.formatMessage({
              id: "Offsets Purchased (MetricTons CO2e)",
            }),
            field: "offpurchaseMetricTons",
            cellRenderer: TextCell,
          },
          // {
          //   minWidth: 200,
          //   headerValueGetter: () =>
          //     intl.formatMessage({ id: "CO2 Emissions (kg)" }),
          //   headerTooltip: intl.formatMessage({
          //     id: "CO2 Emissions (kg)",
          //   }),
          //   field: "co2_Emissions",
          //   // cellRenderer: TextCell,
          //   editable: false,
          // },jjjjj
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
        key={"table"}
        onSelectionChange={(event) => {
          setSelectedRows(event.api.getSelectedRows());
        }}
      />
    </>
  );
};

export default Offsets;
