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
import { produce, setAutoFreeze } from "immer";
import "../GHGTabsComponnet.scss";
//-------------------
import {
  deleteWasteRow,
  getWasteData,
  useCreateWasteDataCalculator,
  useCreateWasteDataRow,
} from "../../api";
import toast from "react-hot-toast";
import { useAuth } from "@/app/modules/auth";
import { EditableGrid, GridRefValue } from "@/app/components/EditableGrid";
import { GHGHeader } from "../../components/GhgHeader";
import { AxiosError } from "axios";
import { wasteSchema } from "./Schema";
import { safeParse } from "valibot";
import { EditGridActions } from "@/app/components/EditableGrid/Renderers/EditGridActions";
import { CustomCellRendererProps } from "ag-grid-react";
import { TextCell } from "@/app/components/EditableGrid/Renderers/TextCell";
import { RowClassRules } from "ag-grid-community";
import { useGetCalculatorTypes } from "@/app/api/lookup/api";
import { useOnRowsChanges } from "@/app/hooks/useOnRowsChanges";
import { Loader } from "@/app/components/Loader";
import { useIntl } from "react-intl";
import { useGetAllLeafNodes } from "@/app/pages/Organisation-setup/api/api";
import { boolean } from "yup";
import { differenceBy } from "lodash";

export const toAbsoluteUrl = (pathname: string) => {
  const baseURL = import.meta.env.BASE_URL;
  let url = pathname;
  if (baseURL === "/") {
    return url;
  }
  return baseURL + url;
};

setAutoFreeze(false);

const Waste = ({ locationIds }) => {
  const { currentUser, setIsloader } = useAuth();
  // const intl = useIntl();
  const gridRef = useRef<GridRefValue<any>>(null);
  const currentDraftIndex = useRef(0);
  const [deletedRows, setDeletedRows] = useState<number[]>([]);
  const [startDate, setStartDate] = useState<Date>(new Date());
  const [endDate, setEndDate] = useState<Date>(new Date());
  const [selectedInterval, setSelectedInterval] = useState<string>("Daily");
  const [esgYearstate, setEsgYearstate] = useState<Date>(new Date());
  const [draftRows, setDraftRows] = useState<number[]>([]);
  const [invalidDraftRows, setInvalidDraftRows] = useState<number[]>([]);
  const [editedRows, setEditedRows] = useState<number[]>([]);
  const [selectedRows, setSelectedRows] = useState<Entity[]>([]);
  const { data: calculatorTypes } = useGetCalculatorTypes();

  const [allTableData, setAllTableData] = useState<any>({
    pageNumber: 0,
    content: [],
  });
  const [existingPage, setExixstingPage] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [offset, setOffset] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const intl = useIntl();

  const calculatorType = useMemo(() => {
    if (!calculatorTypes) {
      return;
    }

    return calculatorTypes.find((item) => item.categoryValue === "WASTE")?.id;
  }, [calculatorTypes]);

  const {
    data: wasteData,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: [
      "get-waste-data",
      esgYearstate,
      startDate,
      endDate,
      selectedInterval,
      currentUser?.tenantId,
      offset,

      locationIds,
    ],
    queryFn: () =>
      getWasteData({
        startDate: dayjs(startDate).format("YYYY-MM-DD"),
        toDate: dayjs(endDate).format("YYYY-MM-DD"),
        type: "WASTE",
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

  const { mutateAsync: deleteRow } = useMutation({
    mutationKey: ["delete-row"],
    mutationFn: ({ id }: { id: number }) => deleteWasteRow(id),
  });

  const [rows, setRows] = useState<any[]>(wasteData?.content ?? []);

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
    if (isLoading || !wasteData) {
      return;
    }
    setRows(wasteData?.content ?? []);
  }, [isLoading, wasteData]);

  const { mutateAsync } = useCreateWasteDataRow();
  const { mutateAsync: claculateWaste, isPending } =
    useCreateWasteDataCalculator();
  // ------------------------------------------------------------------

  const onSave = useCallback(async () => {
    if (invalidDraftRows.length !== 0) {
      toast.error(intl.formatMessage({ id: "Invalid data, please resolve!" }));
      return;
    }
    const arrayPayload: any[] = [];
    for (const index of draftRows) {
      const _row = rows[index];
      if (
        !_row.wasteWeight ||
        !_row.co2_Emissions === null ||
        !_row.co2_Emissions === undefined
      ) {
        continue;
      }
      const payload: any = {
        ..._row,
        wasteWeight: _row?.wasteWeight!,
        fromDate: new Date(_row?.fromDate).getTime(),
        toDate: new Date(_row?.toDate).getTime(),
        calculatorType: calculatorType!,
        period: selectedInterval,
        esgYear: Number(_row?.esgYear),
        scopeType: "Scope 3",
        emission_units: "KG",
        wasteMaterial: _row?.wasteMaterial!,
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

  const onCalculate = useCallback(async () => {
    for await (const rowIndex of draftRows) {
      const _rowToCalculate = rows[rowIndex];
      if (!_rowToCalculate) {
        return;
      }

      if (
        !_rowToCalculate.wasteWeight ||
        _rowToCalculate.sourceDescription === "Please Select" ||
        _rowToCalculate.wasteMaterial === "Please Select"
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
        calculatorType: "WASTE",
        fromDate: dayjs(startDate).format("YYYY-MM-DD"),
        toDate: dayjs(endDate).format("YYYY-MM-DD"),
        tenantId: currentUser?.tenantId,
        period: selectedInterval,
        esgYear: dayjs(startDate).format("YYYY"),
        wasteWeight: _rowToCalculate.wasteWeight!,
        wasteMaterial: _rowToCalculate?.wasteMaterial!,
      };

      try {
        const validationResult = await safeParse(wasteSchema, payload);
        if (!validationResult.success) {
          toast.error(
            intl.formatMessage({ id: "Please fill all the required fields" }),
          );
          setInvalidDraftRows((prev) => [...prev, rowIndex]);
          continue;
        }
        const result = await claculateWaste({
          ghgEmissionsEntityList: [payload],
        });
        const calculatedValue = result.data[0]?.co2_Emissions;
        const calculatedValuencoE = result.data[0]?.co2_Equivalent;

        setRows((rows) => {
          const newRows = produce(rows, (draft) => {
            draft[rowIndex] = {
              ...payload,
              co2_Equivalent: calculatedValuencoE,
              co2_Emissions: calculatedValue,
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
    claculateWaste,
    currentUser?.tenantId,
    draftRows,
    endDate,
    esgYearstate,
    rows,
    selectedInterval,
    startDate,
  ]);

  // const rowClasses = useMemo(() => {
  //   const classes: RowClassRules<any> = {
  //     "validation-error": (params) => {
  //       if (
  //         draftRows.includes(params.rowIndex) &&
  //         invalidDraftRows.includes(params.rowIndex)
  //       ) {
  //         return true;
  //       }

  //       return false;
  //     },
  //   };

  //   return classes;
  // }, [draftRows, invalidDraftRows]);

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
        _rowToSave.wasteMaterial === "Please Select"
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
        wasteMaterial: _rowToSave.wasteMaterial!,
        wasteWeight: _rowToSave.wasteWeight!,
      };

      const calculatedData = await claculateWaste({
        ghgEmissionsEntityList: [{ ...payload, calculatorType: "WASTE" }],
      });

      payload["co2_Emissions"] = calculatedData.data?.[0].co2_Emissions;
      payload["co2_Equivalent"] = calculatedData.data?.[0].co2_Equivalent;
      const equalenCo2t = calculatedData.data?.[0].co2_Equivalent;

      const savedData = await mutateAsync([
        { ...payload, co2_Equivalent: equalenCo2t },
      ]);
      console.log(savedData, "s");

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
    [calculatorType, claculateWaste, mutateAsync, rows, selectedInterval],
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
          Deleted
        </h5>
        <div
          style={{ marginLeft: "45px", marginRight: "10px", color: "#ff4b4b" }}
        >
          Row deleted Successfully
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
        wasteMaterial: "",
        disposalMethod: "",
        units: "",
        wasteWeight: 0,
        co2_Emissions: null,
        randomId: crypto.randomUUID(),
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

  const sampleFun = () => {
    window.open("./sample/Waste.csv");
  };
  const sampleFunxlsx = () => {
    const link = document.createElement("a");
    link.href = `./sample/Waste.XLSX`;
    link.download = "./sample/Waste.XLSX";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const date = new Date().toUTCString();

  const onDeleteSingle = async (params) => {};

  useEffect(() => {
    if (!wasteData?.content) {
      return; // Return if there's no content
    }

    const data = wasteData.content;
    const pageNum = wasteData?.pageable?.pageNumber;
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
  }, [allTableData, wasteData]);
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
        pageSize * currentPage >= wasteData?.numberOfElements &&
        wasteData?.pageable?.pageNumber !== wasteData?.totalPages
      ) {
        let page = wasteData?.pageable?.pageNumber;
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
              id: "Waste",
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
          calId={3}
          calservice={"wastecalculator"}
          sampleFunxlsx={sampleFunxlsx}
          testButton={false}
          selectedRows={selectedRows}
          exportService={"WASTE"}
        />
      </div>

      <EditableGrid<
        Entity & {
          actions?: string;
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
        totalPage={wasteData?.totalElements}
        existingPage={existingPage}
        columnConfig={[
          {
            checkboxSelection: true,
            //               headerCheckboxSelection: rows?.length === 0 ? false : true,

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
            minWidth: 160,

            headerValueGetter: () =>
              intl.formatMessage({ id: "Waste Material" }),
            headerTooltip: intl.formatMessage({ id: "Waste Material" }),
            field: "wasteMaterial",
            cellEditor: "agSelectCellEditor",
            cellEditorParams: {
              highlightMatch: true,
              valueListMaxHeight: 200,
              filterList: true,
              searchType: "match",
              allowTyping: true,
              values: [
                "Please Select",
                "Aluminum Cans",
                "Aluminum Ingot",
                "Steel Cans",
                "Copper Wire",
                "HDPE",
                "LDPE",
                "PET",
                "LLDPE",
                "PP",
                "PS",
                "PVC",
                "PLA",
                "Corrugated Containers",
                "Magazines and Third class mail",
                "Electronic Peripherals",
                "Newspaper",
                "Office Paper",
                "Phonebooks",
                "Textbooks",
                "Dimensional Lumber",
                "Medium density Fibreboard",
                "Food Waste Non-meat",
                "Food Waste Meat only",
                "Beef",
                "Poultry",
                "Grains",
                "Bread",
                "Fruits and Vegetables",
                "Dairy Products",
                "Yard Trimmings",
                "Grass",
                "Leaves",
                "Branches",
                "Mixed Paper general",
                "Mixed Paper primarily residential",
                "Mixed Paper primarily from offices",
                "Mixed Metals",
                "Mixed Plastics",
                "Mixed Recyclables",
                "Mixed Organics",
                "Mixed MSW municipal solid waste",
                "Carpet",
                "Desktop CPUs",
                "Portable Electronic Devices",
                "Flat panel Displays",
                "CRT Displays",
                "Hard Copy Devices",
                "Mixed Electronics",
                "Clay Bricks",
                "Concrete",
                "Fly Ash",
                "Tires",
                "Asphalt Concrete",
                "Asphalt Shingles",
                "Drywall",
                "FibreGlass Insulation",
                "Vinyl Flooring",
                "Wood Flooring",
                "Glass",
                "Food Waste",
              ],
            },
          },
          {
            minWidth: 170,
            headerValueGetter: () =>
              intl.formatMessage({ id: "Disposal Method" }),
            headerTooltip: intl.formatMessage({ id: "Disposal Method" }),
            field: "disposalMethod",
            cellEditor: "agSelectCellEditor",
            cellEditorParams: (params) => {
              const x = params.data.wasteMaterial;

              const commonList = [
                "Aluminum Cans",
                "Aluminum Ingot",
                "Steel Cans",
                "Copper Wire",
                "HDPE",
                "PET",
                "Glass",
                "Corrugated Containers",
                "Magazines and Third class mail",
                "Newspaper",
                "Office Paper",
                "Phonebooks",
                "Textbooks",
                "Dimensional Lumber",
                "Medium density Fibreboard",
                "Mixed Paper general",
                "Mixed Paper primarily Residential",
                "Mixed Paper primarily from offices",

                "Mixed Metals",

                "Mixed Plastics",

                "Mixed Recyclables",

                "Tires",

                "Asphalt Shingles",
                "Mixed Paper general",
                "Mixed Paper primarily residential",
                "Mixed Paper primarily from offices",
              ];

              const commonList2 = [
                "Electronic Peripherals",
                "Vinyl Flooring",
                "LLDPE",
                "LDPE",
                "PP",
                "PS",
                "PVC",
                "Wood Flooring",
                "Mixed Electronics",
                "Hard Copy Devices",
                "Electronics Peripherals",
                "CRT Displays",
                "Flat panel Displays",
                "Portable Electronic Devices",
                "Carpet",
                "Desktop CPUs",
                "Mixed MSW municipal solid waste",
              ];
              const commonList3 = ["PLA", "Mixed Organics", "Food Waste"];
              const commonList4 = [
                "FibreGlass Insulation",
                "Asphalt Concrete",
                "Fly Ash",
                "Concrete",
              ];
              const commonList5 = ["Drywall", "Clay Bricks"];
              const commonList6 = [
                "Branches",
                "Leaves",
                "Grass",
                "Yard Trimmings",
              ];
              const commonList7 = [
                "Food Waste Non-meat",
                "Beef",
                "Poultry",
                "Grains",
                "Dairy Products",
                "Fruits and Vegetables",
                "Bread",
              ];
              const commonList8 = ["Food Waste Meat only"];

              const commonlistTrue = commonList.includes(x);
              const commonlist2True = commonList2.includes(x);
              const commonlist3True = commonList3.includes(x);
              const commonlist4True = commonList4.includes(x);
              const commonlist5True = commonList5.includes(x);
              const commonlist6True = commonList6.includes(x);
              const commonlist7True = commonList7.includes(x);
              const commonlist8True = commonList8.includes(x);

              if (commonlistTrue) {
                return {
                  values: ["Landfilled", "Recycled", "Combusted"],
                };
              }
              if (commonlist2True) {
                return {
                  values: ["Landfilled", "Combusted"],
                };
              }
              if (commonlist3True) {
                return {
                  values: ["Landfilled", "Combusted", "Composted"],
                };
              }
              if (commonlist4True) {
                return {
                  values: ["Landfilled", "Recycled"],
                };
              }
              if (commonlist5True) {
                return {
                  values: ["Landfilled"],
                };
              }

              if (commonlist6True) {
                return {
                  values: [
                    "Landfilled",
                    "Combusted",
                    "Composted",
                    // "Anaerobically Digested (Dry Digestate with Curing)",
                    "Anaerobically Digested (Dry Digestate with Curing)",
                  ],
                };
              }

              if (commonlist7True) {
                return {
                  values: [
                    "Landfilled",
                    "Combusted",
                    "Composted",
                    // "Anaerobically Digested (Dry Digestate with Curing)",
                    "Anaerobically Digested (Dry Digestate with Curing)",
                    // "Anaerobically Digested (Wet  Digestate with Curing)",
                    "Anaerobically Digested (Wet  Digestate with Curing)",
                  ],
                };
              }
              if (commonlist8True) {
                return {
                  values: [
                    "Landfilled",
                    "Combusted",
                    "Anaerobically Digested (Dry Digestate with Curing)",
                    "Anaerobically Digested (Wet  Digestate with Curing)",
                    // "Anaerobically Digested (Dry Digestate with Curing)",
                    // "Anaerobically Digested (Wet  Digestate with Curing)",
                  ],
                };
              }

              // if (commonlist6True) {
              //   return {
              //     values: ["Landfilled"],
              //   };
              // }
            },
          },
          {
            minWidth: 150,
            headerTooltip: intl.formatMessage({ id: "Weight" }),
            headerValueGetter: () => intl.formatMessage({ id: "Weight" }),
            field: "wasteWeight",
            // cellRenderer: TextCell,
          },
          {
            minWidth: 110,

            headerValueGetter: () => intl.formatMessage({ id: "Units" }),
            headerTooltip: intl.formatMessage({ id: "Units" }),

            field: "units",
            cellEditor: "agSelectCellEditor",
            cellEditorParams: {
              highlightMatch: true,
              valueListMaxHeight: 200,
              values: ["kg", "g", "lb", "mt", "T"],
            },
          },
          {
            minWidth: 190,

            headerValueGetter: () =>
              intl.formatMessage({ id: "CO2 Emissions (kg)" }),
            headerTooltip: intl.formatMessage({ id: "CO2 Emissions (kg)" }),

            headerName: "CO2 Emissions (kg)",
            field: "co2_Emissions",
            editable: false,
          },
          {
            minWidth: 190,

            headerName: "CO2 Equivalent",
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

export default Waste;
