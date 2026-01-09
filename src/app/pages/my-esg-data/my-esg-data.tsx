/* eslint-disable jsx-a11y/anchor-is-valid */
import {
  Row,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { Link, Route, Routes } from "react-router-dom";
import { Search } from "../../components";

import { useEffect, useState } from "react";
import clsx from "clsx";
import { useGenerateESGColumns } from "./generateColumns";
import { useIntl } from "react-intl";

const MyESGData = () => {
  const [data, setData] = useState<any[]>([]);
  const intl = useIntl();

  const columns = useGenerateESGColumns(data[0]);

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
  } = useReactTable({
    data,
    columns: columns,
    state: { pagination },
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onPaginationChange: (updatedState) => setPagination(updatedState),
  });

  useEffect(() => {
    // fetch("/json/esg.json")
    fetch("")
      .then((value) => value.json())
      .then((data) => setData(data));
  }, []);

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
              {intl.formatMessage({ id: "Actions" })}
            </button>
            <ul className="dropdown-menu menu menu-sub menu-sub-dropdown dropdown-menu-end">
              <li className="menu-item" role="button">
                <Link
                  to={"/supplier/create"}
                  className="dropdown-item px-3 menu-link"
                >
                  {intl.formatMessage({ id: "New Assessment" })}
                </Link>
              </li>
              <li className="menu-item" role="button">
                <a className="dropdown-item px-3 menu-link">
                  {intl.formatMessage({ id: "New Supplier" })}
                </a>
              </li>
              <li className="menu-item" role="button">
                <a className="dropdown-item px-3 menu-link">
                  {intl.formatMessage({ id: "Import" })}
                </a>
              </li>
              <li className="menu-item" role="button">
                <a className="dropdown-item px-3 menu-link">
                  {intl.formatMessage({ id: "Export" })}
                </a>
              </li>
              <li className="menu-item" role="button">
                <a className="dropdown-item px-3 menu-link">
                  {intl.formatMessage({ id: "Share" })}
                </a>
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
                    const { className } = (header.column.columnDef?.meta ??
                      {}) as { className: string };
                    return (
                      <th key={header.id} className={className as string}>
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
                      const { editable } = (cell.column.columnDef.meta ??
                        {}) as { editable?: boolean };
                      return (
                        <td
                          key={cell.id}
                          contentEditable={editable as boolean}
                          suppressContentEditableWarning={true}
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
        <ul className="pagination">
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
        </ul>
      </div>
    </div>
  );
};

const ESGRoutes = () => {
  return (
    <Routes>
      <Route path="*" element={<MyESGData />} />
    </Routes>
  );
};

export default ESGRoutes;
