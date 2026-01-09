import { Row, Table } from "@tanstack/react-table";
import { useCallback, useEffect, useRef } from "react";

export const Checkbox = ({
  table,
  isHeader,
  row,
}: {
  table: Table<any>;
  isHeader?: boolean;
  row?: Row<any>;
}) => {
  const headerCheckboxRef = useRef<HTMLInputElement | null>(null);

  const indeterminate = table.getIsSomePageRowsSelected();

  useEffect(() => {
    if (!isHeader) return;
    if (indeterminate && headerCheckboxRef.current) {
      headerCheckboxRef.current.indeterminate = true;
    }
  }, [indeterminate, isHeader]);

  const onChange = useCallback(() => {
    if (isHeader) {
      table.toggleAllRowsSelected();
      return;
    }

    row?.toggleSelected();
  }, [isHeader, table, row]);

  return (
    <input
      className="form-check-input"
      type="checkbox"
      ref={headerCheckboxRef}
      checked={isHeader ? table.getIsAllRowsSelected() : row?.getIsSelected()}
      onChange={onChange}
      name="selection"
    />
  );
};
