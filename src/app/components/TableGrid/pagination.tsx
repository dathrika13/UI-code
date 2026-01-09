import clsx from "clsx";
import { PaginationProps } from "./types";
import { FormattedMessage, useIntl } from "react-intl";
import { useEffect, useState } from "react";
import "./actions.css";
import {
  FaAngleLeft,
  FaAngleRight,
  FaAngleDoubleLeft,
  FaAngleDoubleRight,
} from "react-icons/fa";

export function GridPagination<T>(props: PaginationProps<T>) {
  const { table, manualPagination } = props;
  const [pageNumber, setPageNumber] = useState();
  const [inputPage, setInputPage] = useState("");
  const intl = useIntl();

  useEffect(() => {
    pageNumber && table.setPageIndex(pageNumber);
  }, [pageNumber, table]);

  // ManualPagination specific state
  const [pageGroup, setPageGroup] = useState(0);
  const itemsPerPage = 10;

  const totalPages = table.getPageCount();
  const currentPage = table.getState().pagination.pageIndex + 1;
  const pageSize = table.getState().pagination.pageSize;

  // For direct page input handling
  const handlePageInputChange = (e) => {
    setInputPage(e.target.value);
  };

  const handlePageInputKeyDown = (e) => {
    if (e.key === "Enter") {
      const pageNum = parseInt(inputPage, 10);
      if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= totalPages) {
        table.setPageIndex(pageNum - 1);
        setInputPage("");
      }
    }
  };

  const totalItems = manualPagination
    ? table.getPageCount() * pageSize
    : table.getCoreRowModel().rows.length;
  const startItem = currentPage === 1 ? 1 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(startItem + pageSize - 1, totalItems);

  // For manual pagination specific handlers
  const handleNewPage = (pageIndex) => {
    setPageNumber(pageIndex);
    table.setPageIndex(pageIndex);
  };

  const handleNextGroup = () => {
    if ((pageGroup + 1) * itemsPerPage < table.getPageCount()) {
      setPageGroup(pageGroup + 1);
    }
  };

  const handlePreviousGroup = () => {
    if (pageGroup > 0) {
      setPageGroup(pageGroup - 1);
    }
  };

  const startPage = pageGroup * itemsPerPage;
  const endPage = Math.min(startPage + itemsPerPage, table.getPageCount());

  // Ensure endPage is always greater than or equal to startPage
  if (endPage <= startPage && manualPagination) {
    console.error("Invalid pagination range");
    return null;
  }
  // if(totalPages){
  //   return null
  // }
  // Render different pagination UIs based on manualPagination flag
  if (manualPagination) {
    return (
      <div className="d-flex flex-column flex-md-row align-items-center justify-content-between pb-5 gap-3">
        {/* Left Side: Page Size and Range Info */}
        <div className="d-flex flex-wrap align-items-center mb-2 mb-md-0">
          <span className="fs-6 me-2">
            {intl.formatMessage({ id: "ITEMS_PER_PAGE" })}
          </span>
          <select
            className="form-select form-select-sm fs-6"
            style={{ width: "70px" }}
            value={table.getState().pagination.pageSize}
            onChange={(e) => {
              table.setPageSize(Number(e.target.value));
            }}
          >
            {[10, 25, 50, 100].map((pageSize) => (
              <option key={pageSize} value={pageSize}>
                {pageSize}
              </option>
            ))}
          </select>
          <span className="fs-6 ms-2 ms-sm-3">
            {startItem}-{endItem} {intl.formatMessage({ id: "OF" })}{" "}
            {totalItems} {intl.formatMessage({ id: "ITEMS" })}
          </span>
        </div>

        {/* Right Side: Manual Pagination Controls */}
        <div className="d-flex flex-wrap align-items-center justify-content-center justify-content-md-end">
          <div className="d-flex align-items-center">
            <ul className="pagination m-0 flex-wrap justify-content-center">
              {/* First Page Button */}
              <li
                className={clsx("page-item", {
                  disabled: !table.getCanPreviousPage(),
                })}
              >
                <button
                  className="page-link fs-6"
                  onClick={() => {
                    table.setPageIndex(0);
                    setPageGroup(0);
                  }}
                  disabled={!table.getCanPreviousPage()}
                  aria-label="First page"
                >
                  <FaAngleDoubleLeft size={12} />
                </button>
              </li>

              {/* Previous Page Button */}
              <li
                className={clsx("page-item", {
                  disabled: !table.getCanPreviousPage(),
                })}
              >
                <button
                  className="page-link fs-6 d-flex align-items-center"
                  onClick={() => {
                    table.previousPage();
                    if (
                      table.getState().pagination.pageIndex ===
                      startPage - 1
                    ) {
                      handlePreviousGroup();
                    }
                  }}
                  disabled={!table.getCanPreviousPage()}
                  aria-label="Previous page"
                >
                  <FaAngleLeft size={12} className="me-1" />
                  <span className="d-none d-sm-inline">
                    {" "}
                    {intl.formatMessage({ id: "PREV" })}
                  </span>
                </button>
              </li>

              {/* Page Input - Same as default pagination */}
              <li className="page-item d-flex align-items-center px-2">
                <div className="d-flex align-items-center">
                  <input
                    type="text"
                    className="form-control form-control-sm fs-6"
                    style={{ width: "40px", textAlign: "center" }}
                    value={inputPage}
                    onChange={handlePageInputChange}
                    onKeyDown={handlePageInputKeyDown}
                    placeholder={currentPage.toString()}
                    aria-label="Go to page"
                  />
                  <span className="fs-6 ms-2 d-md-inline">
                    {intl.formatMessage({ id: "OF" })} {totalPages}
                  </span>
                </div>
              </li>

              {/* Next Page Button */}
              <li
                className={clsx("page-item", {
                  disabled: !table.getCanNextPage(),
                })}
              >
                <button
                  className="page-link fs-6 text-success d-flex align-items-center"
                  onClick={() => {
                    table.nextPage();
                    if (table.getState().pagination.pageIndex === endPage - 1) {
                      handleNextGroup();
                    }
                  }}
                  disabled={!table.getCanNextPage()}
                  aria-label="Next page"
                >
                  <span className="d-none d-sm-inline text-capitalize">
                    {intl.formatMessage({ id: "Next" })}
                  </span>
                  <FaAngleRight size={12} className="ms-1" />
                </button>
              </li>

              {/* Last Page Button */}
              <li
                className={clsx("page-item", {
                  disabled: !table.getCanNextPage(),
                })}
              >
                <button
                  className="page-link fs-6"
                  onClick={() => {
                    table.setPageIndex(totalPages - 1);
                    setPageGroup(
                      Math.floor((table.getPageCount() - 1) / itemsPerPage),
                    );
                  }}
                  disabled={!table.getCanNextPage()}
                  aria-label="Last page"
                >
                  <FaAngleDoubleRight size={12} />
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>
    );
  } else {
    // Default pagination UI
    return (
      <div className="d-flex flex-column flex-md-row align-items-center justify-content-between pb-5 gap-3">
        {/* Left Side: Items Per Page */}
        <div className="d-flex flex-wrap align-items-center mb-2 mb-md-0">
          <span className="fs-6 me-2">
            {intl.formatMessage({ id: "ITEMS_PER_PAGE" })}
          </span>
          <select
            className="form-select form-select-sm fs-6"
            style={{ width: "70px" }}
            value={table.getState().pagination.pageSize}
            onChange={(e) => {
              table.setPageSize(Number(e.target.value));
            }}
          >
            {[10, 25, 50, 100].map((pageSize) => (
              <option key={pageSize} value={pageSize}>
                {pageSize}
              </option>
            ))}
          </select>

          <span className="fs-6 ms-2 ms-sm-3">
            {startItem}-{endItem} {intl.formatMessage({ id: "OF" })}{" "}
            {totalItems} {intl.formatMessage({ id: "ITEMS" })}
          </span>
        </div>

        {/* Right Side: Pagination + Page Input */}
        <div className="d-flex flex-wrap align-items-center justify-content-center justify-content-md-end">
          <div className="d-flex align-items-center">
            <ul className="pagination m-0 flex-wrap justify-content-center">
              {/* First Page Button */}
              <li
                className={clsx("page-item", {
                  disabled: !table.getCanPreviousPage(),
                })}
              >
                <button
                  className="page-link fs-6"
                  onClick={() => table.setPageIndex(0)}
                  disabled={!table.getCanPreviousPage()}
                  aria-label="First page"
                >
                  <FaAngleDoubleLeft size={12} />
                </button>
              </li>

              {/* Previous Page Button */}
              <li
                className={clsx("page-item", {
                  disabled: !table.getCanPreviousPage(),
                })}
              >
                <button
                  className="page-link fs-6 d-flex align-items-center"
                  onClick={() => table.previousPage()}
                  disabled={!table.getCanPreviousPage()}
                  aria-label="Previous page"
                >
                  <FaAngleLeft size={12} className="me-1" />
                  <span className="d-none d-sm-inline">
                    {" "}
                    {intl.formatMessage({ id: "PREV" })}
                  </span>
                </button>
              </li>

              {/* Page Input */}
              <li className="page-item d-flex align-items-center px-2">
                <div className="d-flex align-items-center">
                  <input
                    type="text"
                    className="form-control form-control-sm fs-6"
                    style={{ width: "40px", textAlign: "center" }}
                    value={inputPage}
                    onChange={handlePageInputChange}
                    onKeyDown={handlePageInputKeyDown}
                    placeholder={currentPage.toString()}
                    aria-label="Go to page"
                  />
                  <span className="fs-6 ms-2 d-md-inline">
                    {" "}
                    {intl.formatMessage({ id: "OF" })} {totalPages}
                  </span>
                </div>
              </li>

              {/* Next Page Button */}
              <li
                className={clsx("page-item", {
                  disabled: !table.getCanNextPage(),
                })}
              >
                <button
                  className="page-link fs-6 text-success d-flex align-items-center"
                  onClick={() => table.nextPage()}
                  disabled={!table.getCanNextPage()}
                  aria-label="Next page"
                >
                  <span className="d-none d-sm-inline text-capitalize">
                    {" "}
                    {intl.formatMessage({ id: "Next" })}
                  </span>
                  <FaAngleRight size={12} className="ms-1" />
                </button>
              </li>

              {/* Last Page Button */}
              <li
                className={clsx("page-item", {
                  disabled: !table.getCanNextPage(),
                })}
              >
                <button
                  className="page-link fs-6"
                  onClick={() => table.setPageIndex(totalPages - 1)}
                  disabled={!table.getCanNextPage()}
                  aria-label="Last page"
                >
                  <FaAngleDoubleRight size={12} />
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>
    );
  }
}
