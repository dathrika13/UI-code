import { useMemo } from "react";
import { Column, ColumnDef, Header, Table } from "@tanstack/react-table";
import { ColumnConfiguration, Props, SortDirection } from "./types";
import clsx from "clsx";

export function useColumns<T>(props: Props<T>): ColumnDef<T>[] {
  const { columnConfig } = props;
  return useMemo(
    () => columnConfig.map((c) => mapConfigurationColumns(c, props)),
    [columnConfig, props],
  );
}

function mapConfigurationColumns<T>(
  column: ColumnConfiguration<T>,
  gridProps: Props<T>,
): ColumnDef<T> {
  const columnDef: ColumnDef<T> = {
    id: column.id,
    header: ColumnHeader,
    cell: (props) => {
      const meta = props.table.options.meta as { isLoading: boolean };
      return column.render(
        props.cell.row.original,
        props.table.options.data,
        props.cell.row.index,
        meta?.isLoading ?? false,
        props.table,
      );
    },
    size: column.size,
    ...(column.sort
      ? {
          accessorFn: (item) =>
            column.sort && !gridProps.isLoading
              ? column.sort?.value(item)
              : column.id,
        }
      : { accessorKey: column.id }),
    meta: column,
    enableGlobalFilter: column.isSearchable ?? false,
    filterFn: "auto",
  };
  return columnDef;
}

function ColumnHeader<T>(props: {
  table: Table<T>;
  header: Header<T, unknown>;
  column: Column<T>;
  isSelectable?: boolean;
}) {
  const { table, column, header } = props;
  const { title, sort, className, info } = header.column.columnDef
    .meta as ColumnConfiguration<T>;
  const meta = props.table.options.meta as { isLoading: boolean };

  const isColumnSortable = header.column.getCanSort();
  const sortDirection = header.column.getIsSorted();

  const handleSort = () => {
    const nextSortingOrder = column.getNextSortingOrder();
    table.setSorting(() => {
      return [
        {
          id: column.id,
          desc: nextSortingOrder === SortDirection.DESC,
        },
      ];
    });
  };

  if (!sort || !isColumnSortable || meta.isLoading) {
    return (
      <th
        data-toggle="tooltip"
        title={info}
        colSpan={header.colSpan}
        key={column.id}
        role="columnHeader"
        className="px-2"
      >
        {title}
      </th>
    );
  }

  return (
    <th
      data-toggle="tooltip"
      title={info}
      colSpan={header.colSpan}
      key={column.id}
      style={{ cursor: "pointer" }}
      role="columnHeader"
      onClick={handleSort}
      className={clsx(
        className,
        sortDirection &&
          sortDirection !== undefined &&
          `table-sort-${sortDirection}`,
      )}
    >
      {title}
    </th>
  );
}
