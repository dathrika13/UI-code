import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import "react-data-grid/lib/styles.css";

import "react-datepicker/dist/react-datepicker.css";
import "../GHGTabsComponnet.scss";
import { useMutation, useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import { produce } from "immer";
import "../GHGTabsComponnet.scss";

import {
  AcData,
  deleteWasteRow,
  travelData,
  useCreatebusinessDataCalculator,
  useCreatebusinessDataRow,
} from "../../api";
import toast from "react-hot-toast";
import { useAuth } from "@/app/modules/auth";
import BusinessTravel2 from "./BusinessTravel2";
import BusinessTravel3 from "./BusinessTravel3";
import { GHGHeader } from "../../components/GhgHeader";
import { EditableGrid, GridRefValue } from "@/app/components/EditableGrid";
import { TextCell } from "@/app/components/EditableGrid/Renderers/TextCell";
import { CustomCellRendererProps } from "ag-grid-react";
import { EditGridActions } from "@/app/components/EditableGrid/Renderers/EditGridActions";
import { RowClassRules } from "ag-grid-community";
import { AxiosError } from "axios";
import { upStramTableOneSchema } from "./Schema";
import { safeParseAsync } from "valibot";
import { useGetCalculatorTypes } from "@/app/api/lookup/api";
import { useOnRowsChanges } from "@/app/hooks/useOnRowsChanges";
import { Loader } from "@/app/components/Loader";
import { useIntl } from "react-intl";
import { useGetAllLeafNodes } from "@/app/pages/Organisation-setup/api/api";
import { differenceBy } from "lodash";

export const toAbsoluteUrl = (pathname: string) => {
  const baseURL = import.meta.env.BASE_URL;
  let url = pathname;
  if (baseURL === "/") {
    return url;
  }
  return baseURL + url;
};

const BusinessTravel = ({ locationIds }) => {
  const { currentUser, setIsloader } = useAuth();
  const intl = useIntl();
  const gridRef = useRef<GridRefValue<any>>(null);

  const [startDate, setStartDate] = useState<Date>(new Date());
  const [endDate, setEndDate] = useState<Date>(new Date());
  const [selectedInterval, setSelectedInterval] = useState<string>("Daily");
  const [esgYearstate, setEsgYearstate] = useState<Date>(new Date());
  const [draftRows, setDraftRows] = useState<number[]>([]);
  const [invalidDraftRows, setInvalidDraftRows] = useState<number[]>([]);
  const [deletedRows, setDeletedRows] = useState<number[]>([]);
  const [tableNo, setTableNo] = useState<string>(
    () => localStorage.getItem("selectedTableBt") || "one",
  );
  const [selectedRows, setSelectedRows] = useState<Entity[]>([]);

  const [editedRows, setEditedRows] = useState<number[]>([]);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [offset, setOffset] = useState(1);
  const [existingPage, setExixstingPage] = useState(1);
  const [allTableData, setAllTableData] = useState<any>({
    pageNumber: 0,
    content: [],
  });
  const { data } = useGetCalculatorTypes();

  const calculatorType = useMemo(() => {
    if (!data) {
      return;
    }
    return data.find((item) => item.categoryValue === "Business Travel")?.id;
  }, [data]);

  const {
    isLoading,
    data: businessData,
    refetch,
  } = useQuery({
    queryKey: [
      "get-business-data",
      setStartDate,
      setEndDate,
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
        type: "Business Travel",
        tenantId: currentUser?.tenantId,
        period: selectedInterval,
        startDate: dayjs(startDate).format("YYYY-MM-DD"),
        toDate: dayjs(endDate).format("YYYY-MM-DD"),
        esg_year: dayjs(startDate).format("YYYY"),
        category: "PersonalRentalTaxi",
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

  const { mutateAsync } = useCreatebusinessDataRow();
  const { mutateAsync: claculateBusiness, isPending } =
    useCreatebusinessDataCalculator();

  const currentDraftIndex = useRef(0);
  console.log();

  const [rows, setRows] = useState(businessData?.content ?? []);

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
    if (isLoading || !businessData) {
      setRows([]);
      return;
    }
    setRows(businessData?.content ?? []);
  }, [isLoading, businessData, startDate, endDate]);

  const sampleFun = () => {
    window.open("./sample/businessTravel.csv");
  };

  const sampleFunxlsx = () => {
    const link = document.createElement("a");
    link.href = `./sample/businessTravel.XLSX`;
    link.download = "./sample/businessTravel.XLSX";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  const onAddRow = useCallback(() => {
    if (draftRows.length < 100) {
      if (selectedRows.length > 0) {
        toast.error("Please de-select before proceeding.");
        return;
      }
      const _row = {
        sourceId: "",
        sourceDescription: "",
        totalMiles: 0,
        vehicleType: "",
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

  const onDeleteSingle = async (params) => {};

  const onSave = useCallback(async () => {
    if (invalidDraftRows.length !== 0) {
      toast.error("Invalid data, please resolve!");
      return;
    }
    const arrayPayload: IUpstreamPayload2[] = [];
    for (const index of draftRows) {
      const _row = rows[index];
      if (!_row.totalMiles || !_row.co2_Emissions) {
        continue;
      }
      const payload: any = {
        ..._row,
        totalMiles: _row?.totalMiles!,
        vehicleType: _row?.vehicleType!,
        fromDate: new Date(_row?.fromDate).getTime(),
        toDate: new Date(_row?.toDate).getTime(),
        calculatorType: calculatorType!,
        period: selectedInterval,
        esgYear: Number(_row?.esgYear),
        scopeType: "Scope 3",
        units: "vehicle-miles",
        category: "PersonalRentalTaxi",
        n2o_Emission_Units: "kg",
        ch4_Emission_Units: "kg",
        co2_Emission_Units: "kg",
        co2_Equivalent_Units: "metric ton",
        co2_Equivalent: _row?.co2_Equivalent!,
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

  const onCalculate = useCallback(async () => {
    for await (const rowIndex of draftRows) {
      const _rowToCalculate = rows[rowIndex];
      if (!_rowToCalculate) {
        return;
      }

      if (
        !_rowToCalculate.totalMiles ||
        _rowToCalculate.sourceDescription === "Please Select" ||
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
        calculatorType: "Business Travel",
        fromDate: dayjs(startDate).format("YYYY-MM-DD"),
        toDate: dayjs(endDate).format("YYYY-MM-DD"),
        tenantId: currentUser?.tenantId,
        period: selectedInterval,
        vehicleType: _rowToCalculate.vehicleType!,
        esgYear: dayjs(startDate).format("YYYY"),
        units: "vehicle-miles",
        totalMiles: _rowToCalculate.totalMiles!,
      };

      try {
        const validationResult = await safeParseAsync(
          upStramTableOneSchema,
          payload,
        );
        if (!validationResult.success) {
          toast.error(
            intl.formatMessage({ id: "Please fill all the required fields" }),
          );
          setInvalidDraftRows((prev) => [...prev, rowIndex]);
          continue;
        }
        const result = await claculateBusiness({
          ghgEmissionsEntityList: [payload],
        });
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
    claculateBusiness,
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
      if (
        !_rowToSave ||
        _rowToSave.sourceDescription === "Please Select" ||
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
        vehicleType: _rowToSave.vehicleType!,
        totalMiles: _rowToSave.totalMiles!,
      };
      const calculatedData = await claculateBusiness({
        ghgEmissionsEntityList: [
          { ...payload, calculatorType: "Business Travel" },
        ],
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
    [calculatorType, claculateBusiness, mutateAsync, rows, selectedInterval],
  );

  const CustomDeleteToast = () => (
    <div style={{ display: "flex" }}>
      <span
        style={{
          marginLeft: "10px",
          marginRight: "10px",
          backgroundColor: "#FFF5F8",
          padding: "10px",
          display: "inline-block",
          width: "400px",
          height: "80px",
        }}
      >
        <h5 style={{ color: "#ff4b4b" }} className="mb-1">
          <img
            src={toAbsoluteUrl("/DeleteImage.svg")}
            alt="Row deleted"
            style={{ width: "25px", marginLeft: "10px", marginRight: "10px" }}
          />

          {intl.formatMessage({ id: "Deleted" })}
        </h5>
        <div
          style={{ marginLeft: "45px", marginRight: "10px", color: "#ff4b4b" }}
        >
          {intl.formatMessage({ id: "Row deleted Successfully" })}
        </div>
      </span>
    </div>
  );

  const onDelete = useCallback(async () => {
    for await (const [index, row] of selectedRows.entries()) {
      if (!!row.id) {
        await deleteRow({ id: row.id });
        toast.custom(<CustomDeleteToast />, {
          duration: 1000, // duration in milliseconds (1000ms = 1 second)
        });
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
    if (!businessData?.content) {
      return; // Return if there's no content
    }

    const data = businessData.content;
    const pageNum = businessData?.pageable?.pageNumber;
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
  }, [allTableData, businessData]);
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
        pageSize * currentPage >= businessData?.numberOfElements &&
        businessData?.pageable?.pageNumber !== businessData?.totalPages
      ) {
        let page = businessData?.pageable?.pageNumber;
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
    localStorage.setItem("selectedTableBt", tableNo);
  }, [tableNo]);

  return (
    <>
      <div className="d-flex justify-content-end">
        <select
          className="form-select form-select-lg mb-2 bg-red"
          style={{ width: 200 }}
          onChange={(e) => setTableNo(e.target.value)}
          value={tableNo}
        >
          <option value="one">
            {intl.formatMessage({ id: "Rental Car or Taxi" })}
          </option>
          <option value="two">
            {intl.formatMessage({ id: "Rail or Bus" })}
          </option>
          <option value="three">{intl.formatMessage({ id: "Air" })}</option>
        </select>
      </div>
      {tableNo === "one" && (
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
                  id: "Business Travel",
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
              calId={4}
              sampleFunxlsx={sampleFunxlsx}
              calservice={"businesstravelcalculator"}
              testButton={false}
              selectedRows={selectedRows}
              categoryNameService={""}
              exportService={"Business Travel"}
              category={"PersonalRentalTaxi"}
            />
          </div>

          {false ? (
            <Loader key={"loader"} />
          ) : (
            <EditableGrid<
              Entity & {
                actions?: string;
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
              totalPage={businessData?.totalElements}
              existingPage={existingPage}
              columnConfig={[
                {
                  minWidth: 190,
                  checkboxSelection: true,

                  headerCheckboxSelection: rows?.length === 0 ? false : true,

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
                //   // cellRenderer: TextCell,
                //   editable: false,
                // },
                {
                  minWidth: 140,

                  headerValueGetter: () =>
                    intl.formatMessage({ id: "Vehicle Type" }),
                  headerTooltip: intl.formatMessage({ id: "Vehicle Type" }),
                  field: "vehicleType",
                  cellEditor: "agSelectCellEditor",
                  cellEditorParams: {
                    values: [
                      "Please Select",
                      "Passenger Car",
                      "Light-Duty Truck",
                      "Motorcycle",
                    ],
                    allowTyping: true,
                    filterList: true,
                    highlightMatch: true,
                    valueListMaxHeight: 220,
                  },
                },
                {
                  minWidth: 185,

                  headerValueGetter: () =>
                    intl.formatMessage({ id: "Vehicle-Miles (miles)" }),
                  headerTooltip: intl.formatMessage({
                    id: "Vehicle-Miles (miles)",
                  }),
                  headerName: "Vehicle-Miles (miles)",
                  field: "totalMiles",
                  // cellRenderer: TextCell,
                },
                {
                  minWidth: 180,

                  headerValueGetter: () =>
                    intl.formatMessage({ id: "CO2 Emissions (kg)" }),
                  headerTooltip: intl.formatMessage({
                    id: "CO2 Emissions (kg)",
                  }),
                  field: "co2_Emissions",
                  editable: false,
                },
                {
                  minWidth: 180,

                  headerValueGetter: () =>
                    intl.formatMessage({ id: "CH4 Emissions (kg)" }),
                  headerTooltip: intl.formatMessage({
                    id: "CH4 Emissions (kg)",
                  }),
                  headerName: "Ch4 Emissions (kg)",
                  field: "ch4_Emissions",
                  editable: false,
                },
                {
                  minWidth: 180,

                  headerValueGetter: () =>
                    intl.formatMessage({ id: "N2O Emissions (kg)" }),
                  headerTooltip: intl.formatMessage({
                    id: "N2O Emissions (kg)",
                  }),
                  headerName: "n2o Emissions (kg)",
                  field: "n2o_Emissions",
                  editable: false,
                },
                {
                  minWidth: 190,

                  headerValueGetter: () =>
                    intl.formatMessage({ id: "CO2 Equivalent (Mt)" }),
                  headerTooltip: intl.formatMessage({
                    id: "CO2 Equivalent (Mt)",
                  }),
                  headerName: "CO2 Equivalent",
                  field: "co2_Equivalent",
                  editable: false,
                },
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
      {tableNo === "two" && <BusinessTravel2 />}
      {tableNo === "three" && <BusinessTravel3 />}
    </>
  );
};

export default BusinessTravel;
