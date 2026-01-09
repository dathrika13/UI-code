// declare module '@yaireo/tagify';
// declare module '@yaireo/tagify/dist/react.tagify';

import "@tanstack/react-table";

declare module "@tanstack/table-core" {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    [key: string]: unknown;
  }
}
