import { AgGridReact } from "ag-grid-react";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-quartz.css";
import {
  ColDef,
  ColGroupDef,
  RowClassRules,
  SelectionChangedEvent,
  FirstDataRenderedEvent,
  GridApi,
  GridOptions,
  GridReadyEvent,
  PaginationNumberFormatterParams,
  createGrid,
  PaginationChangedEvent,
} from "ag-grid-community";
import clsx from "clsx";
import {
  ReactElement,
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { produce } from "immer";
import { useIntl } from "react-intl";
import noRecordsImg from "/No Records Found.svg";
import { AGGridPagination } from "./AGGridPagination";

export type RowChange<T> = ({
  rows,
  index,
  edited,
}: {
  rows: T[];
  index: number;
  edited: T;
}) => void;

export interface Props<T> {
  data: T[];
  columnConfig: (ColDef<T> | ColGroupDef<T>)[];
  selectionMode?: "single" | "multiple";
  className?: string;
  singleClickEdit?: boolean;
  onRowsChange: RowChange<T>;
  rowClassesRules?: RowClassRules<T>;
  onSelectionChange?: (event: SelectionChangedEvent<T>) => void;
  getRowClass?: any;
  paginationPageSize?: number;
  suppressPaginationPanel?: boolean;
  suppressScrollOnNewData?: boolean;
  paginationPageSizeSelector?: any;
  domLayout?: any;
  paginationNumberFormatter?: any;
  paginationAutoPageSize?: any;
  onPaginationChange?: (pageNumber: number, pageSize: number) => void;
  pageSize?: number;
  totalPage?: number;
  callAPInewPage?: (type: string) => void;
  isDisableNextButton?: boolean;
  existingPage?: number;
  service?: string;
  otherCal?: any;
}

export type GridRefValue<T> = { grid: AgGridReact<T> };

export type GridRef<T> = React.ForwardedRef<GridRefValue<T>>;

export const Grid = <T,>({
  data,
  columnConfig,
  selectionMode,
  className,
  singleClickEdit,
  onRowsChange,
  rowClassesRules,
  onSelectionChange,
  getRowClass,
  onPaginationChange,
  suppressPaginationPanel = false,
  pageSize = 20,
  totalPage = 0,
  existingPage = 1,
  callAPInewPage,
  isDisableNextButton = false,
  service,
  otherCal,
}: Props<T>) => {
  console.log(service);
  const intl = useIntl();
  const gridRef = useRef<AgGridReact | null>(null);
  const [gridApi, setGridApi] = useState<GridApi | null>(null);
  const getRowStyle = (params) => {
    if (params.node.rowIndex % 2) return { background: "#dcdcdc5c" };
  };
  const [currentPage, setCurrentPage] = useState(0);
  const paginationPageSizeSelector = useMemo<number[] | boolean>(() => {
    return [10, 20, 50, 100, 200, 500, 1000];
  }, []);
  const [totalItems, setTotalItems] = useState(0);
  const paginationNumberFormatter = useCallback(
    (params: PaginationNumberFormatterParams) => {
      return params.value.toLocaleString();
    },
    [],
  );
  const onGridReady = useCallback((params: GridReadyEvent) => {
    setGridApi(params.api);
    setTotalItems(params.api.getDisplayedRowCount());
  }, []);

  const onFirstDataRendered = useCallback((params: FirstDataRenderedEvent) => {
    params.api.paginationGoToPage(0);
  }, []);

  const onPaginationChanged = useCallback(
    (event: PaginationChangedEvent) => {
      // if (gridRef.current) {
      //   const currentPage = gridRef.current.api.paginationGetCurrentPage();
      //   setCurrentPage(currentPage);
      // }
      if (event.api) {
        setTotalItems(event.api.getDisplayedRowCount());
        const currentPage = event.api.paginationGetCurrentPage();
        const pageSize = event.api.paginationGetPageSize();
        if (onPaginationChange) {
          onPaginationChange(currentPage + 1, pageSize);
        }
      }
    },
    [onPaginationChange],
  );
  useEffect(() => {
    if (gridApi) {
      setTotalItems(gridApi.getDisplayedRowCount());
    }
  }, [data, gridApi]);
  return (
    <div
      className={clsx("ag-theme-quartz", className)}
      style={{
        height: 800,
        width: "100%",
        boxShadow: "rgba(0, 0, 0, 0.15) 0px 5px 15px 0px",
        display: "flex",
        flexDirection: "column",
      }} // the grid will fill the size of the parent container
    >
      <AgGridReact
        getRowStyle={getRowStyle}
        // editType={"fullRow"}
        // suppressClickEdit={true}
        rowData={data || []}
        columnDefs={columnConfig}
        rowSelection={selectionMode}
        rowClassRules={rowClassesRules}
        defaultColDef={{
          flex: 1,
          filter: true,
          resizable: true,
          editable: true,
          singleClickEdit: singleClickEdit,
        }}
        pagination={true}
        paginationPageSizeSelector={paginationPageSizeSelector}
        suppressRowClickSelection={true}
        groupSelectsChildren={true}
        paginationPageSize={pageSize}
        suppressPaginationPanel={suppressPaginationPanel}
        suppressScrollOnNewData={suppressPaginationPanel}
        paginationNumberFormatter={paginationNumberFormatter}
        onFirstDataRendered={onFirstDataRendered}
        onPaginationChanged={onPaginationChanged} // Attach pagination change handler
        onCellValueChanged={(event) => {
          const editedRowIndex = event.rowIndex;
          const editedData = event.data;
          if (editedRowIndex === null) {
            return;
          }
          const newRows = produce(data, (draft) => {
            const updatingIndex = event.rowIndex;
            if (updatingIndex === null) {
              return;
            }
            const updateRowData = draft[updatingIndex];
            if (!updateRowData) {
              return;
            }

            draft[updatingIndex] = event.data;
          });
          onRowsChange({
            rows: newRows,
            index: editedRowIndex,
            edited: editedData,
          });
        }}
        onGridReady={onGridReady}
        ref={gridRef}
        onSelectionChanged={onSelectionChange}
        // suppressRowClickSelection={true}
        overlayNoRowsTemplate={`
        <div style="text-align: center; padding: 20px;">
          <img src="${noRecordsImg}" alt="No data Available" style="width: 140px; height: auto; margin-bottom: 10px;" />
          <h3>${intl.formatMessage({ id: "No Records Found" })}</h3>
          ${
            service === "generic" || otherCal
              ? `<p> ${intl.formatMessage({ id: "Allocated locations data not in the file and please make sure insert the allocated locations in the file" })}</p>`
              : `<p> ${intl.formatMessage({ id: "Please Add Records To Display Here" })}</p>`
          }
        </div>
      `}
        // <div>${intl.formatMessage({ id: "No-data-available" })}</div>
      />
      <div style={{ marginTop: "auto" }}>
        {gridApi && (
          <AGGridPagination
            gridApi={gridApi}
            manualPagination={suppressPaginationPanel}
            onPaginationChange={onPaginationChange}
            pageSize={pageSize}
            totalPage={totalPage}
            callAPInewPage={callAPInewPage}
            isDisableNextButton={isDisableNextButton}
            existingPage={existingPage}
          />
        )}
      </div>
    </div>
  );
};

export const EditableGrid = forwardRef(Grid) as <T>(
  p: Props<T> & { ref: GridRef<T> },
) => ReactElement;
