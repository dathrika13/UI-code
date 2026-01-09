/* eslint-disable jsx-a11y/anchor-is-valid */
import { Checkbox } from "@/app/components/TableCheckbox";
import {
  Row,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  useReactTable,
} from "@tanstack/react-table";
import clsx from "clsx";
import { useMemo, useState } from "react";
import { useIntl } from "react-intl";
import { Link } from "react-router-dom";
//   import { Search } from "../../../components";
//   import "../incidents.css";

interface Data {
  id: number;
  location: string;
  type: string;
  severity: string;
  happenedDate: string;
  description: string;
  status: string;
  dueDate: string;
}

export const InvestigationList = ({ data }: { data: Data[] }) => {
  const intl = useIntl();
  const baseOptions = useMemo(() => {
    return [
      { title: "Share", onClick: undefined },
      { title: "Resend", onClick: undefined },
      { title: "Approve", onClick: undefined },
      { title: "Reject", onClick: undefined },
    ];
  }, []);

  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 5 });

  const {
    getRowModel,
    getHeaderGroups,
    getPageOptions,
    getCanPreviousPage,
    getCanNextPage,
    previousPage,
    nextPage,
    setPageIndex,
  } = useReactTable<Data>({
    data,
    state: { pagination },
    onPaginationChange: (updatedState) => setPagination(updatedState),
    getPaginationRowModel: getPaginationRowModel(),
    columns: [
      {
        id: "selection",
        cell: ({ table, row }) => (
          <Checkbox table={table} row={row} isHeader={false} />
        ),
        header: ({ table }) => <Checkbox table={table} isHeader={true} />,
      },
      {
        accessorKey: "name",
        header: intl.formatMessage({ id: "Name" }),
        cell: (item) => {
          return (
            <>
              {/* to={`/incidents/${item.row.original.id}`} */}
              <div className=" d-flex justify-content-start">
                <p className="text-truncate pt-2">{item.renderValue()}</p>
              </div>
            </>
          );
        },
      },
      {
        accessorKey: "role",
        header: intl.formatMessage({ id: "Role" }),
      },
      {
        accessorKey: "availableforinvestigation",
        header: intl.formatMessage({ id: "AVAILABLE FOR INVESTIGATION" }),
        cell: () => {
          return (
            <div className="dropdown btngroup  ">
              <select className="form-select fs-5   " id="salutation">
                <option value="">
                  {" "}
                  {intl.formatMessage({ id: "Select" })}{" "}
                </option>
                <option> {intl.formatMessage({ id: "Yes" })} </option>
                <option> {intl.formatMessage({ id: "No" })} </option>
              </select>
            </div>
          );
        },
      },
      {
        header: intl.formatMessage({ id: "Remark" }),
        accessorKey: "remark",
      },
    ],
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="card rounded p-4">
      <div className="row">
        <div className="mt-5 mx-2 table-responsive">
          <table className="table align-middle fs-6 gy-4 gx-4 dataTable no-footer">
            <thead>
              {getHeaderGroups().map((group) => {
                return (
                  <tr
                    key={group.id}
                    className="fw-bold fs-6 text-gray-800 border-bottom text-uppercase border-gray-200"
                  >
                    {group.headers.map((header) => {
                      return (
                        <th key={header.id}>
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
                );
              })}
            </thead>
            <tbody className="text-gray-600">
              {getRowModel().rows.length > 0 ? (
                getRowModel().rows.map((row: Row<any>, i) => {
                  return (
                    <tr key={row.id}>
                      {row.getVisibleCells().map((cell) => {
                        return (
                          <td
                            className={clsx({
                              "min-w-100px": cell.column.id === "actions",
                            })}
                            key={cell.id}
                          >
                            {flexRender(
                              cell.column.columnDef.cell,
                              cell.getContext(),
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7}>
                    <div className="d-flex text-center w-100 align-content-center justify-content-center">
                      {intl.formatMessage({ id: "No matching records found" })}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {/* <ul className="pagination">
          <li
            className={clsx("page-item previous", {
              disabled: !getCanPreviousPage(),
            })}
          >
            <button
              onClick={previousPage}
              disabled={!getCanPreviousPage()}
              className="page-link"
            >
              <i className="previous"></i>
            </button>
          </li>
          {getPageOptions().map((number) => {
            return (
              <li
                key={number}
                className={clsx("page-item", {
                  active: pagination.pageIndex === number,
                })}
              >
                <button
                  onClick={() => setPageIndex(number)}
                  className="page-link"
                >
                  {number + 1}
                </button>
              </li>
            );
          })}
          <li
            className={clsx("page-item next", {
              disabled: !getCanNextPage(),
            })}
          >
            <button
              onClick={nextPage}
              disabled={!getCanNextPage()}
              className="page-link"
            >
              <i className="next"></i>
            </button>
          </li>
        </ul> */}
      </div>
    </div>
  );
};
