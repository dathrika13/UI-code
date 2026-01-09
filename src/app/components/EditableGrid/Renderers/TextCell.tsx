import { CustomCellRendererProps } from "ag-grid-react";
import { useCallback, useMemo } from "react";
import { TiPencil } from "react-icons/ti";

export const TextCell = <T,>(params: CustomCellRendererProps<T>) => {
  const onEditClick = useCallback(() => {
    const _colKey = params.column?.getColId();
    const _rowIndex = params.node.rowIndex;
    if (!_colKey || _rowIndex === null) {
      return;
    }
    params.api.startEditingCell({ colKey: _colKey, rowIndex: _rowIndex });
  }, [params]);

  const children = useMemo(() => {
    const _key = params.column?.getColId();
    if (!_key) {
      return "--";
    }
    const _value = params.node.data?.[_key];
    if (!_value) {
      return "---";
    }
    return _value;
  }, [params.column, params.node.data]);

  return (
    <div className="d-flex align-items-center h-100 justify-content-between">
      {children}
      <TiPencil role="button" onClick={onEditClick} />
    </div>
  );
};
