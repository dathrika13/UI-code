import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  ColumnDef,
} from "@tanstack/react-table";
import "bootstrap/dist/css/bootstrap.min.css";
import { useIntl } from "react-intl";

export interface RowData {
  id: boolean;
  kpiId: string | number;
  kpiShortname: string | null;
  value: {
    2021?: number | null;
    2022?: number | null;
    2023?: number | null;
    2024?: number | null;
  };
  units: string | null;
  kpiIndicator: number | null;
  category: string;
  kpiType: number;
  rwKpiUnits: string | null;
  sector: {
    type: string;
    name: string;
    min: number | null;
    max: number | null;
    med: number | null;
  };
  industry: {
    type: string;
    name: string;
    min: number | null;
    max: number | null;
    med: number | null;
  };
  name: string;
  children?: null;
}

type TableProps = {
  data: RowData[];
  columns: ColumnDef<RowData>[];
  quote: string;
  loginModal?: number;
  fixedheader?: boolean;
  fixedheadere?: boolean;
};

function DynamicTable({
  data,
  columns,
  quote,
  loginModal,
  fixedheader,
}: TableProps) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });
  const intl = useIntl();

  return (
    <div
      className="table-responsive border-0 scroll-container p-0"
      style={{ height: "500PX" }}
    >
      <div className="table-container position-relative my-4">
        <table className="table table-bordered table-striped m-0">
          <thead
            className="table-primary table table-bordered m-0 "
            style={{
              position: "sticky",
              top: 0,
              zIndex: 1,
              backgroundColor: "#0c1a27",
              fontSize: loginModal === 2 ? "12px" : "14px",
              padding: "0px",
            }}
          >
            {table.getHeaderGroups().map((headerGroup, index) => (
              <tr key={index}>
                {headerGroup.headers.map((header, index) => {
                  return (
                    <th
                      key={index}
                      className={`bg-primary border-0 bg-transparent text-white bold m-0 px-4 ${
                        header.column.columnDef.header === "INSIGHTS" ||
                        header.column.columnDef.header === "Insights"
                          ? "text-start"
                          : "text-center"
                      }`}
                      // style={{width:"110px"}}
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          {data?.length > 0 ? (
            <tbody>
              {table.getRowModel().rows.map((row, index) => (
                <tr key={index} className="">
                  {row.getVisibleCells().map((cell, index) => {
                    return (
                      <td
                        key={index}
                        // className="border-0 bg-transparent text-white px-4 "
                        className={`border-0 m-0 p-0 bg-transparent text-secondary px-4 ${
                          cell.column.columnDef.header === "INSIGHTS" ||
                          cell.column.columnDef.header === "Insights"
                            ? "text-start"
                            : "text-center"
                        } ${fixedheader === true ? "w-25" : ""}`}
                        style={{ width: "200px" }}
                      >
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          ) : (
            <></> // Empty tbody to allow the "No Data Available" message to be shown
          )}
        </table>
        {data?.length === 0 && (
          <div
            style={{ marginTop: "100px", height: "100px" }}
            className="no-data-message d-flex justify-content-center align-items-center position-absolute top-50 start-50 translate-middle fs-4 text-dark"
          >
            {intl.formatMessage({ id: "No data available" })}
          </div>
        )}
      </div>
      {data?.length === 0 && (
        <hr className="bg-white" style={{ height: 2, marginTop: 120 }} />
      )}
      {quote === "yearly" && (
        <div className="text-center fs-5">
          {intl.formatMessage({
            id: "*Predicted values from Redwoods GenAI Service",
          })}
        </div>
      )}
    </div>
  );
}

export default DynamicTable;
