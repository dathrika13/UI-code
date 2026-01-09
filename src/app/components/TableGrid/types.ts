import { Row, RowSelectionState, Table } from "@tanstack/react-table";
import React, { ReactElement, ReactNode } from "react";

export type PaginationState = {
  pageIndex: number;
  pageSize: number;
};

export type PaginationTableState = {
  pagination: PaginationState;
};

export type PaginationInitialTableState = {
  pagination?: Partial<PaginationState>;
};
export interface Props<T> {
  pageNumber?: number | undefined;
  items: T[];
  columnConfig: ColumnConfiguration<T>[];
  isLoading?: boolean;
  isError?: boolean;
  messages: {
    error: React.ReactNode;
    empty: React.ReactNode;
  };
  initialSort?: {
    column: { [K in keyof Props<T>["columnConfig"][number]]: any }["id"];
    direction: SortDirection;
  };
  className?: string;
  isSearchFilter?: boolean;
  isShowDeleteButton?: boolean;
  isShowShareButton?: boolean;
  isShowReminderButton?: boolean;
  actions?: Actions[];
  isSelectable?: boolean;
  showIndex?: boolean;
  Pagination?: boolean;
  setSelectedValues?: (values: T[]) => void;
  onDelete?: (rows: Row<T>[]) => void;
  onShare?: (rows: Row<T>[]) => void;
  onNewAssesment?: (rows: Row<T>[]) => void;
  onNewAssessment?: (rows: Row<T>[]) => void;
  onReminder?: (rows: Row<T>[]) => void;
  showDummy?: boolean;
  manualPagination?: boolean;
  rowCount?: number;
  pagination?: PaginationState;
  onPaginationChange?: React.Dispatch<React.SetStateAction<PaginationState>>;
  onRowSelectionCustom?: (rows: Row<T>[]) => void;
  selectedRowState?: RowSelectionState; // ✅ Renamed prop
  onSelectedRowChange?: (updater: RowSelectionState) => void; // ✅ Renamed handler
  ManulaFilterData?: (value: string) => void;
}

export type Actions = {
  component: React.ReactNode;
  color?: string;
  bgColor?: string;
};

export enum SortDirection {
  ASC = "asc",
  DESC = "desc",
}

export type ColumnConfiguration<T> = {
  id: string;
  title: string;
  className?: any;
  info?: any;
  render: (
    item: T,
    items: T[],
    index: number,
    isLoading: boolean,
    table: Table<T>,
  ) => ReactNode;
  isSearchable?: boolean;
  size?: number;
  sort?: {
    value: (item: T) => unknown;
  };
};

export interface PaginationProps<T> {
  table: Table<T>;
  setValue?: (s: number) => void;
  value?: number;
  manualPagination?: boolean;
}

export interface SelectboxProps {
  checked: boolean;
  onChange: (v: unknown) => void;
  indeterminate?: boolean;
  disabled?: boolean;
}

export interface DeleteProps {
  numberOfSelectedData: number;
  onDelete: () => void;
}
export interface ShareProps {
  numberOfSelectedData: number;
  onShare: () => void;
}
export interface ReminderProps {
  numberOfSelectedData: number;
  onRemminder: () => void;
}
