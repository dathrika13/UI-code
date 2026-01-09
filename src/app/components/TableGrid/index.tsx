import React, {
  useEffect,
  useMemo,
  useState,
  forwardRef,
  useImperativeHandle,
  ReactElement,
  Fragment,
} from "react";
import {
  RowSelectionState,
  SortingState,
  Table,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { KTCardBody } from "../../../_metronic/helpers";
import { Props, SortDirection } from "./types";
import { useColumns } from "./columnConfig";
import { Message } from "./message";
import { GridPagination } from "./pagination";
import { Selectbox } from "./selectbox";
import { GridHeader } from "./header";
// import { LoaderCat } from "../LoderCat";
import { Loader } from "../Loader";
import Loaders from "../loader/Loaders";

export type TableRef<T> = React.Ref<{ table: Table<T> }>;

export const TableGrid = <T extends { id: string | number }>(
  props: Props<T>,
  ref: TableRef<T>,
) => {
  const {
    isLoading,
    showIndex = false,
    isError,
    messages,
    Pagination = true,
    isSelectable,
    setSelectedValues,
    onDelete,
    onShare,
    onReminder,
    manualPagination = false,
    rowCount,
    onPaginationChange,
    pagination,
    selectedRowState,
    onSelectedRowChange,
    ManulaFilterData,
  } = props;

  const data = useData(props);
  const columns = useColumns(props);
  const [sorting, setSorting] = useSorting(props);
  const [searchFilter, setSearchFilter] = useState<string>("");
  const [rowSelection, setRowSelection] = useState<RowSelectionState>(
    selectedRowState ?? {},
  );
  const table = useReactTable(
    manualPagination
      ? {
          data,
          columns,
          getCoreRowModel: getCoreRowModel(),
          getSortedRowModel: getSortedRowModel(),
          onSortingChange: setSorting,
          onGlobalFilterChange: setSearchFilter,
          getFilteredRowModel: getFilteredRowModel(),
          getPaginationRowModel: getPaginationRowModel(),
          onRowSelectionChange: setRowSelection,
          enableRowSelection: isSelectable,
          enableGlobalFilter: true,
          state: manualPagination
            ? {
                sorting,
                globalFilter: searchFilter,
                rowSelection,
                pagination,
              }
            : {
                sorting,
                globalFilter: searchFilter,
                rowSelection,
              },

          manualPagination: manualPagination,
          rowCount: rowCount,
          onPaginationChange: onPaginationChange,
          meta: {
            isLoading,
            props,
          },
        }
      : {
          data,
          columns,
          getCoreRowModel: getCoreRowModel(),
          getSortedRowModel: getSortedRowModel(),
          onSortingChange: setSorting,
          onGlobalFilterChange: setSearchFilter,
          getFilteredRowModel: getFilteredRowModel(),
          getPaginationRowModel: getPaginationRowModel(),
          onRowSelectionChange: setRowSelection,

          enableRowSelection: isSelectable,
          enableGlobalFilter: true,
          state: {
            sorting,
            globalFilter: searchFilter,
            rowSelection,
          },
          meta: {
            isLoading,
            props,
          },
          // globalFilterFn: (row, columnId, filterValue) => {
          //   const rowValue = row.original?.[columnId];
          //   if (!rowValue) {
          //     return;
          //   }
          //   return rowValue.toLowerCase().includes(filterValue.toLowerCase());
          // },
        },
  );

  useImperativeHandle(ref, () => ({ table }));

  const values = table
    .getSelectedRowModel()
    .flatRows.map((data) => ({ ...data.original, id: data.id }));
  useEffect(() => {
    if (selectedRowState) {
      const newSelection: { [key: number]: boolean } = {};
      const selectedIds = Object.keys(selectedRowState).map(Number); // Convert to numbers
      table?.getRowModel()?.rows?.forEach((row) => {
        console.log(row.original);
        if (
          row.original?.id !== undefined &&
          selectedIds.includes(Number(row.original.id))
        ) {
          newSelection[row.id] = true; // Store index if ID matches
        }
      });
      setRowSelection(newSelection);
    }
  }, [selectedRowState, table, table.getState().pagination.pageIndex]);
  useEffect(() => {
    if (isSelectable) setSelectedValues?.(values);
  }, [isSelectable, rowSelection, setSelectedValues, values]);
  const emptyState = getEmptyState(props, table);
  const headerProps = {
    // isShowDeleteButton: true,
    isShowDeleteButton: false,
    isShowShareButton: false,
    isShowReminderButton: false,
    ...props,
    searchFilter,
    setSearchFilter,
    values,
    onDelete,
    onShare,
    onReminder,
    selectedRows: table.getSelectedRowModel().rows,
    ManulaFilterData,
  };

  useEffect(() => {
    setSearchFilter("");
  }, [data]);

  return (
    <KTCardBody className="py-0">
      <GridHeader {...headerProps} />
      <div className="table-responsive border block max-w-full">
        <table
          width={table.getTotalSize()}
          id="kt_table_users"
          className="table table-hover align-middle gs-4 gy-4 fs-7 no-footer w-full"
        >
          <thead className="table-header">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr
                key={headerGroup.id}
                style={{ backgroundColor: "#F4F6F6", color: "##999B9A" }}
                className="text-start text-capitalize text-gray-800 fw-bolder  gs-0 border-bottom border-grey-00"
              >
                {showIndex && <th key={"space"} className="col-3"></th>}
                {isSelectable && !isLoading && (
                  <th key={headerGroup.id} className="w-10px ">
                    <Selectbox
                      indeterminate={table.getIsSomeRowsSelected()}
                      checked={table.getIsAllRowsSelected()}
                      onChange={table.getToggleAllRowsSelectedHandler()}
                    />
                  </th>
                )}
                {headerGroup.headers.map((header) => {
                  if (header.isPlaceholder) return null;

                  return (
                    <Fragment key={header.id}>
                      {flexRender(
                        header.column.columnDef.header,
                        header.getContext(),
                      )}
                    </Fragment>
                  );
                })}
              </tr>
            ))}
          </thead>

          <tbody className="fw-normal border-bottom border-0">
            {!isError &&
              !isLoading &&
              table.getRowModel().rows.map((row, index) => {
                return (
                  <Fragment key={row.id}>
                    <tr className={`${index % 2 !== 0 ? "" : ""}`}>
                      {showIndex && <td>{index + 1}</td>}
                      {isSelectable && !isLoading && (
                        <td className="w-10px pe-2 border-bottom border-2">
                          <Selectbox
                            disabled={!row.getCanSelect()}
                            checked={row.getIsSelected()}
                            onChange={row.getToggleSelectedHandler()}
                          />
                        </td>
                      )}
                      {row.getVisibleCells().map((cell) => {
                        return (
                          <td
                            width={cell.column.getSize()}
                            key={cell.id}
                            className="py-2 px-2 fs-6 border-bottom  border-2 align-center"
                            // onClick={() => supplierClicked(cell.row.original)}
                          >
                            {flexRender(
                              cell.column.columnDef.cell,
                              cell.getContext(),
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  </Fragment>
                );
              })}
          </tbody>
        </table>
        <div className="d-flex text-center w-100 align-content-center justify-content-center">
          {isLoading && <Loaders />}
          {/* {isLoading && <LoaderCat />} */}
          {/* {isLoading && <Loader />} */}
          {isError && <Message message={messages.error} />}
          {!isLoading && emptyState && !isError && (
            <Message message={emptyState.message} />
          )}
        </div>
      </div>
      <div className="mt-5" />
      {Pagination &&
        !isLoading &&
        !isError &&
        !emptyState &&
        data?.length > 0 && (
          <GridPagination table={table} manualPagination={manualPagination} />
        )}
    </KTCardBody>
  );
};

export const TableGridComponent = forwardRef(TableGrid) as <T>(
  p: Props<T> & { ref?: TableRef<T> },
) => ReactElement;

function useData<T>(props: Props<T>): T[] {
  const { isLoading, items, showDummy } = props;

  return useMemo(() => {
    if (!isLoading) {
      if (typeof items === "string") {
        return [];
      }
      return items;
    }
    return showDummy ? Array(5) : [];
  }, [isLoading, items, showDummy]);
}

function getEmptyState<T>(
  props: Props<T>,
  table: Table<T>,
): { message: React.ReactNode } | null {
  const numberOfRenderRows = table.getRowModel().rows.length;
  const hasSearchFilterText = !!table.getState().globalFilter;
  const hasActiveColumnFilters = !!table.getState().columnFilters.length;
  const hasActiveFilters = hasSearchFilterText || hasActiveColumnFilters;
  if (numberOfRenderRows) return null;
  if (numberOfRenderRows === 0 && hasActiveFilters)
    return { message: "No data available for search filter" };
  return { message: props.messages.empty };
}

function useSorting<T>(props: Props<T>) {
  const { initialSort } = props;
  const initialSortedState: SortingState = !initialSort
    ? []
    : [
        {
          id: initialSort.column,
          desc: initialSort.direction === SortDirection.DESC,
        },
      ];

  return useState<SortingState>(initialSortedState);
}
