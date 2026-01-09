/* eslint-disable jsx-a11y/anchor-is-valid */
import {
  Row,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import clsx from "clsx";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search } from "../../../components";
import { Checkbox } from "../../../components/TableCheckbox";

export const RegulatoryList = () => {
  const [data, setData] = useState<any[]>([]);

  useEffect(() => {
    fetch("/json/regulatory-list.json")
      .then((res) => {
        return res.json();
      })
      .then((data) => {
        setData(data);
      });
  }, []);


  const baseOptions = useMemo(() => {
    return [
      { title: "Share", onClick: undefined },
      { title: "Resend", onClick: undefined },
      { title: "Approve", onClick: undefined },
      { title: "Reject", onClick: undefined },
    ];
  }, []);

  const { getRowModel, getHeaderGroups } = useReactTable({
    data,
    columns: [
      {
        id: "selection",
        cell: ({ table, row }) => (
          <Checkbox table={table} row={row} isHeader={false} />
        ),
        header: ({ table }) => <Checkbox table={table} isHeader={true} />,
      },
      {
        accessorKey: "standards",
        header: "Standards",
      },
      {
        accessorKey: "owner",
        header: "Owner",
      },
      {
        accessorKey: "frequency",
        header: "Frequency",
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ renderValue }) => {
          return <span className="badge badge-light">{renderValue()}</span>;
        },
      },
      {
        accessorKey: "dueDate",
        header: "Due Date",
      },
      {
        header: "Results",
        accessorKey: "actions",
        cell: () => {
          return (
            <div className="dropdown">
              <button
                className="btn btn-light btn-active-light-primary btn-sm dropdown-toggle"
                type="button"
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                Options
              </button>
              <ul className="dropdown-menu menu menu-sub menu-sub-dropdown dropdown-menu-end">
                {baseOptions.map((option, index) => {
                  return (
                    <li key={index} className="menu-item" role="button">
                      <a className="dropdown-item px-3 menu-link">
                        {option.title}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        },
      },
    ],
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="card rounded p-4">
      <div
        className="d-flex justify-content-between align-items-center"
        id="header"
      >
        <Search value="" placeholder="Search by company name" />
        <div className="w-100 justify-content-end d-flex">
          <div className="dropdown">
            <button
              className="btn btn-light btn-active-light-primary btn-sm dropdown-toggle"
              type="button"
              data-bs-toggle="dropdown"
              aria-expanded="false"
            >
              Actions
            </button>
            <ul className="dropdown-menu menu menu-sub menu-sub-dropdown dropdown-menu-end">
              <li className="menu-item" role="button">
                <Link
                  to={"/regulatory-framework/new"}
                  className="dropdown-item px-3 menu-link"
                >
                  New Standards
                </Link>
              </li>
              <li className="menu-item" role="button">
                <a className="dropdown-item px-3 menu-link">Import</a>
              </li>
              <li className="menu-item" role="button">
                <a className="dropdown-item px-3 menu-link">Export</a>
              </li>
              <li className="menu-item" role="button">
                <a className="dropdown-item px-3 menu-link">Share</a>
              </li>
            </ul>
          </div>
        </div>
      </div>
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
                      <th key={header.id} className="text-left">
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext()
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
                            cell.getContext()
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
                    No matching records found
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
