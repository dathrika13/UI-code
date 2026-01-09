import { Dispatch, SetStateAction, useCallback } from "react";
import { RowChange } from "../components/EditableGrid";
import unique from "lodash/uniq";

export const useOnRowsChanges = <T extends { id?: number | string }>({
  setEditedRows,
  draftRows,
  setDraftRows,
  setRows,
  setInvalidDraftRows,
}: {
  setEditedRows: Dispatch<SetStateAction<number[]>>;
  draftRows: number[];
  setDraftRows: Dispatch<SetStateAction<number[]>>;
  setRows: Dispatch<SetStateAction<T[]>>;
  setInvalidDraftRows: Dispatch<SetStateAction<number[]>>;
}) => {
  const onRowsChange: RowChange<T> = useCallback(
    ({ rows, index }) => {
      const _row = rows[index];
      if (!_row) {
        return;
      }

      if (!!_row.id) {
        setEditedRows((prev) => [...prev, index]);
        return;
      }

      if (draftRows.includes(index)) {
        return;
      } else {
        setDraftRows((prev) => unique([...prev, index]));
      }
      setRows(rows);
      setInvalidDraftRows([]);
    },
    [draftRows, setDraftRows, setEditedRows, setInvalidDraftRows, setRows],
  );

  return onRowsChange;
};
