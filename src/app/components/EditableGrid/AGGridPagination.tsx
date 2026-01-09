import clsx from "clsx";
import { useCallback, useEffect, useState } from "react";
import "./AgGridPagination.css";
import { GridApi } from "ag-grid-community";
import {
  FaAngleLeft,
  FaAngleRight,
  FaAngleDoubleLeft,
  FaAngleDoubleRight,
} from "react-icons/fa";
import { useIntl } from "react-intl";

interface AGGridPaginationProps {
  gridApi: GridApi | null;
  manualPagination: boolean;
  onPaginationChange?: (pageNumber: number, pageSize: number) => void;
  pageSize?: number;
  totalPage?: number;
  callAPInewPage?: (type: string) => void;
  isDisableNextButton: boolean;
  existingPage?: number;
}

export function AGGridPagination({
  gridApi,
  manualPagination,
  onPaginationChange,
  pageSize = 20,
  totalPage = 0,
  callAPInewPage,
  isDisableNextButton,
  existingPage,
}: AGGridPaginationProps) {
  const [nextApiCall, setNextApiCall] = useState(0);
  const [prevApiCall, setPrevApiCall] = useState(0);
  const [pageGroup, setPageGroup] = useState(0);
  const [inputPage, setInputPage] = useState("");
  const [currentPageSize, setCurrentPageSize] = useState(pageSize);
  const intl = useIntl();
  const itemsPerPage = 5; // Number of page buttons to show at once
  const totalPages = Math.ceil(totalPage / currentPageSize);
  const currentPage = gridApi ? gridApi.paginationGetCurrentPage() + 1 : 1;

  // Available page sizes
  const pageSizeOptions = [20, 30, 40, 50, 100];

  // Handle page size change
  const handlePageSizeChange = (newSize: number) => {
    if (gridApi && onPaginationChange) {
      gridApi.paginationSetPageSize(newSize);
      setCurrentPageSize(newSize);
      onPaginationChange(1, newSize); // Reset to first page with new size
      setPageGroup(0); // Reset page group
      setPrevApiCall(0);
      setNextApiCall(0);
    }
  };

  // Handle direct page input
  const handlePageInputChange = (e) => {
    setInputPage(e.target.value);
  };

  const handlePageInputKeyDown = (e) => {
    if (e.key === "Enter") {
      const pageNum = parseInt(inputPage, 10);
      if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= totalPages) {
        gridApi!.paginationGoToPage(pageNum - 1);
        setInputPage("");
      }
    }
  };

  // Calculate visible page range with ellipsis handling
  const calculatePageRange = () => {
    const maxVisiblePages = 5;
    let startPage = Math.max(
      0,
      currentPage - 1 - Math.floor(maxVisiblePages / 2),
    );
    let endPage = Math.min(totalPages, startPage + maxVisiblePages);

    // Adjust if we're near the end
    if (endPage >= totalPages) {
      startPage = Math.max(0, totalPages - maxVisiblePages);
      endPage = totalPages;
    }

    return { startPage, endPage };
  };

  const { startPage, endPage } = calculatePageRange();

  const handleNewPage = (pageIndex) => {
    gridApi!.paginationGoToPage(pageIndex);

    if (prevApiCall === 0 && gridApi!.paginationGetCurrentPage() === 0) {
      setPrevApiCall(1);
    }

    if (nextApiCall === 0 && gridApi!.paginationIsLastPageFound()) {
      setNextApiCall(1);
    }
  };

  const handlePreviousPage = () => {
    if (gridApi!.paginationGetCurrentPage() === startPage) {
      handlePreviousGroup();
    }

    if (prevApiCall === 0 && gridApi!.paginationGetCurrentPage() === 0) {
      setPrevApiCall(1);
    }

    if (
      prevApiCall === 1 &&
      callAPInewPage &&
      gridApi!.paginationGetCurrentPage() === 0
    ) {
      callAPInewPage("previous");
      gridApi!.paginationGoToFirstPage();
    }

    gridApi!.paginationGoToPreviousPage();
  };

  const handleNextPage = () => {
    const currentPageIndex = gridApi!.paginationGetCurrentPage();
    const totalPagesInGrid = gridApi!.paginationGetTotalPages();

    if (nextApiCall === 0 && totalPagesInGrid === currentPageIndex + 1) {
      setNextApiCall(1);
    }

    if (
      nextApiCall >= 1 &&
      callAPInewPage &&
      totalPagesInGrid === currentPageIndex + 1
    ) {
      callAPInewPage("next");
      setPrevApiCall(0);
    }

    gridApi!.paginationGoToNextPage();
  };

  const handleNextGroup = () => {
    const totalPagesInGrid = gridApi!.paginationGetTotalPages();
    const newPageGroup = pageGroup + 1;
    const nextPageStart = newPageGroup * itemsPerPage;

    if (nextPageStart < totalPagesInGrid) {
      setPageGroup(newPageGroup);
      gridApi!.paginationGoToPage(nextPageStart);
    }
  };

  const handlePreviousGroup = () => {
    if (pageGroup > 0) {
      setPageGroup(pageGroup - 1);
    }
  };

  const handleFirstPage = () => {
    gridApi!.paginationGoToFirstPage();
    setPageGroup(0);
  };

  const handleLastPage = () => {
    gridApi!.paginationGoToLastPage();
    setPageGroup(
      Math.floor((gridApi!.paginationGetTotalPages() - 1) / itemsPerPage),
    );
  };

  // Handle existing page from props
  useEffect(() => {
    if (existingPage && existingPage > 1 && gridApi) {
      gridApi.paginationGoToPage(existingPage - 1);
    }
  }, [existingPage, gridApi]);

  // Update page size from props if it changes
  useEffect(() => {
    if (pageSize !== currentPageSize) {
      setCurrentPageSize(pageSize);
    }
  }, [pageSize]);

  // Calculate total items and display range
  const totalItems = totalPage;
  const startItem =
    currentPage === 1 ? 1 : (currentPage - 1) * currentPageSize + 1;
  const endItem = Math.min(startItem + currentPageSize - 1, totalItems);
  if (totalPage === 0 || totalItems === 0) {
    return null;
  }
  // Render pagination UI with two different design options
  return (
    <>
      {manualPagination && (
        <div className="d-flex flex-column flex-md-row align-items-center justify-content-between pb-3 gap-3 pt-3 px-4">
          {/* Left Side: Items Per Page and Items Range */}
          <div className="d-flex flex-wrap align-items-center mb-2 mb-md-0">
            <span className="fs-6 me-2">
              {intl.formatMessage({ id: "ITEMS_PER_PAGE" })}
            </span>
            {/* <div className="dropdown">
              <button
                className="btn btn-secondary dropdown-toggle px-4 py-1 fs-7 selectPageSize"
                type="button"
                id="dropdownMenuButton1"
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                {`${currentPageSize}`}
              </button>
              <ul
                style={{ width: "100px" }}
                className="dropdown-menu"
                aria-labelledby="dropdownMenuButton1"
              >
                {pageSizeOptions.map((size) => (
                  <li
                    onClick={() => handlePageSizeChange(size)}
                    className=""
                    key={size}
                  >
                    <span className="dropdown-item fs-7 p-1 ps-3 cursor-pointer">
                      Show {size}
                    </span>
                  </li>
                ))}
              </ul>
            </div> */}
            <select
              className="form-select form-select-sm fs-6"
              style={{ width: "70px" }}
              value={currentPageSize}
              onChange={(e) => {
                handlePageSizeChange(Number(e.target.value));
              }}
            >
              {pageSizeOptions.map((pageSize) => (
                <option key={pageSize} value={pageSize}>
                  {pageSize}
                </option>
              ))}
            </select>
            <span className="fs-6 ms-2 ms-sm-3">
              {startItem}-{endItem} {intl.formatMessage({ id: "OF" })}{" "}
              {totalItems}
              {intl.formatMessage({ id: "ITEMS" })}
            </span>
          </div>

          {/* Right Side: Pagination + Page Input */}
          <div className="d-flex flex-wrap align-items-center justify-content-center justify-content-md-end">
            <div className="d-flex align-items-center">
              <ul className="pagination m-0 flex-wrap justify-content-center">
                {/* First Page Button */}
                <li
                  className={clsx("page-item", {
                    disabled: gridApi?.paginationGetCurrentPage() === 0,
                  })}
                >
                  <button
                    className="page-link fs-6"
                    onClick={handleFirstPage}
                    disabled={gridApi?.paginationGetCurrentPage() === 0}
                    aria-label="First page"
                  >
                    <FaAngleDoubleLeft size={12} />
                  </button>
                </li>

                {/* Previous Page Button */}
                <li
                  className={clsx("page-item", {
                    disabled: gridApi?.paginationGetCurrentPage() === 0,
                  })}
                >
                  <button
                    className="page-link fs-6 d-flex align-items-center"
                    onClick={handlePreviousPage}
                    disabled={gridApi?.paginationGetCurrentPage() === 0}
                    aria-label="Previous page"
                  >
                    <FaAngleLeft size={12} className="me-1" />
                    <span className="d-none d-sm-inline">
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
                      {intl.formatMessage({ id: "OF" })} {totalPages}
                    </span>
                  </div>
                </li>

                {/* Next Page Button */}
                <li
                  className={clsx("page-item", {
                    disabled: currentPage >= totalPages,
                  })}
                >
                  <button
                    className="page-link fs-6  text-success d-flex align-items-center"
                    onClick={handleNextPage}
                    disabled={currentPage >= totalPages}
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
                    disabled: currentPage >= totalPages,
                  })}
                >
                  <button
                    className="page-link fs-6"
                    onClick={handleLastPage}
                    disabled={currentPage >= totalPages}
                    aria-label="Last page"
                  >
                    <FaAngleDoubleRight size={12} />
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
