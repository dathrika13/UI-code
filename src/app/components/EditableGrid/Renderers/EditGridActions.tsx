import { CustomCellRendererProps } from "ag-grid-react";
import { ColDef } from "ag-grid-community";
import {
  MdDeleteForever,
  MdDeleteOutline,
  MdOutlineEditOff,
} from "react-icons/md";
import { FiEdit, FiSave } from "react-icons/fi";
import { useCallback, useMemo } from "react";
import { TiPencil } from "react-icons/ti";
import styles from "./_.module.css";
import toast from "react-hot-toast";
import { useIntl } from "react-intl";
export const EditGridActions = <T,>({
  onEdit,
  params,
  onDeleteSingle,
  editedRows = [],
  scope1,
  selectedRows,
  onDelete,
  generic,
}: {
  onEdit: (rowIndex: any) => void;
  params: CustomCellRendererProps<T>;
  onDeleteSingle: (rowIndex: any) => void;
  onDelete?: (rowIndex: any) => void;
  editedRows?: number[];
  scope1?: boolean;
  generic?: string;
  selectedRows?: any;
}) => {
  // console.log(selectedRows, "selectedRows");
  const intl = useIntl();

  const editableColumns = useMemo(() => {
    const columnDef = params.api.getColumnDefs();

    const editableColumns: string[] = [];
    columnDef?.forEach((def: ColDef) => {
      if (def.editable) {
        editableColumns.push(def.colId ?? "");
      }
    });

    return editableColumns;
  }, [params.api]);

  const onGlobalEdit = useCallback(() => {
    const _index = params.node.rowIndex;
    if (_index === null) {
      return;
    }
    editableColumns.forEach((column) => {
      params.api.startEditingCell({
        rowIndex: _index,
        colKey: column,
      });
    });
    // params.api.setGridOption("editType", "fullRow");
  }, [editableColumns, params.api, params.node.rowIndex]);

  const shouldShowSave = useMemo(
    () => editedRows.includes(params.node.rowIndex!),
    [editedRows, params.node.rowIndex],
  );

  // console.log(params, "params");

  const onEditSelectionTime = () => {
    toast.error(
      intl.formatMessage({
        id: "You can not perform this action in when rows  selected",
      }),
    );
  };
  const onDeleteSingleSelection = () => {
    toast.error(
      intl.formatMessage({
        id: "You can not perform this action when rows selected",
      }),
    );
  };

  return (
    <div className="d-flex align-items-center h-100">
      {/* <div className={styles["edit-button"]}>
        <TbTrashFilled
          onClick={() => {
            if (params.node.rowIndex === null) {
              return;
            }
            onDelete(params.node.rowIndex);
          }}
        />
      </div> */}
      {!scope1 && (
        <div className={styles["edit-button"]}>
          <>
            {shouldShowSave ? (
              <FiSave onClick={() => onEdit(params.node.rowIndex!)} />
            ) : (
              <TiPencil onClick={onGlobalEdit} />
            )}
          </>
        </div>
      )}
      <div className="d-flex justify-content-center align-items-center">
        {/* <>
          <img
            onClick={() => onEdit(params.node.rowIndex!)}
            src="../../../../../public/ButtonEdit.svg"
            alt="delete button"
            className="mx-1"
          />
        </> */}
        {scope1 && (
          <>
            {selectedRows?.length === 0 ? (
              <>
                <>
                  {generic !== "Scope 1" &&
                  generic !== "Scope 2" &&
                  generic !== "Scope 3" ? (
                    <></>
                  ) : (
                    <>
                      <div
                        className="editAndDeleteButtonForGeneric"
                        onClick={() => onEdit(params)}
                      >
                        <FiEdit className="fs-2 colo" />
                      </div>
                    </>
                  )}
                </>
                <div
                  onClick={() => onDeleteSingle(params.node.rowIndex)}
                  className="editAndDeleteButtonForGeneric rounded-circle"
                >
                  <MdDeleteOutline className="fs-1 rounded-circle colo" />
                </div>
              </>
            ) : (
              <>
                <>
                  {generic !== "Scope 1" &&
                  generic !== "Scope 2" &&
                  generic !== "Scope 3" ? (
                    <></>
                  ) : (
                    <div
                      className="editAndDeleteButtonForGeneric"
                      onClick={onEditSelectionTime}
                    >
                      <MdOutlineEditOff className="fs-1  rounded-circle text-primary" />
                    </div>
                  )}
                </>
                <div
                  onClick={onDeleteSingleSelection}
                  className="editAndDeleteButtonForGeneric rounded-circle"
                >
                  <MdDeleteForever className="fs-1  rounded-circle text-primary" />
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
};
