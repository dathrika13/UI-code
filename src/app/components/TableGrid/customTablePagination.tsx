import {
  FaAngleDoubleLeft,
  FaAngleLeft,
  FaAngleRight,
  FaAngleDoubleRight,
} from "react-icons/fa";
import clsx from "clsx";
import { useIntl } from "react-intl";

interface PaginationProps {
  currentPage: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange?: (itemsPerPage: number) => void;
  className?: string;
}

export const CustomTablePagination = ({
  currentPage,
  totalItems,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  className = "",
}: PaginationProps) => {
  const intl = useIntl();

  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  const handlePageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const page = Number(e.target.value);
    if (page >= 1 && page <= totalPages) {
      onPageChange(page);
    }
  };

  const handlePageInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      const page = Number(e.currentTarget.value);
      if (page >= 1 && page <= totalPages) {
        onPageChange(page);
      }
    }
  };
  if (totalItems === 0 || !totalItems) {
    return null;
  }
  return (
    <div
      className={`d-flex flex-column flex-md-row align-items-center justify-content-between pb-5 gap-3 ${className}`}
    >
      {/* Left Side: Items Per Page */}
      <div className="d-flex flex-wrap align-items-center mb-2 mb-md-0">
        <span className="fs-6 me-2">
          {intl.formatMessage({ id: "Items Per Page" })}
        </span>
        <select
          className="form-select form-select-sm fs-6"
          style={{ width: "75px" }}
          value={itemsPerPage}
          onChange={(e) => onItemsPerPageChange?.(Number(e.target.value))}
          disabled={!onItemsPerPageChange}
        >
          {[10, 25, 50, 100].map((pageSize) => (
            <option key={pageSize} value={pageSize}>
              {pageSize}
            </option>
          ))}
        </select>

        <span className="fs-6 ms-2 ms-sm-3">
          {startItem}-{endItem}
          {intl.formatMessage({ id: "OF" })} {totalItems}
          {intl.formatMessage({ id: "items" })}
        </span>
      </div>

      {/* Right Side: Pagination + Page Input */}
      <div className="d-flex flex-wrap align-items-center justify-content-center justify-content-md-end">
        <ul className="pagination m-0 flex-wrap">
          <li className={clsx("page-item", { disabled: currentPage === 1 })}>
            <button
              className="page-link fs-6"
              onClick={() => onPageChange(1)}
              disabled={currentPage === 1}
              aria-label="First page"
            >
              <FaAngleDoubleLeft size={12} />
            </button>
          </li>
          <li className={clsx("page-item", { disabled: currentPage === 1 })}>
            <button
              className="page-link fs-6 d-flex align-items-center"
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage === 1}
              aria-label="Previous page"
            >
              <FaAngleLeft size={12} className="me-1" />
              <span className="d-none d-sm-inline">
                {intl.formatMessage({ id: "Prev" })}
              </span>
            </button>
          </li>

          <li className="page-item d-flex align-items-center px-2">
            <div className="d-flex align-items-center">
              <input
                type="text"
                className="form-control form-control-sm fs-6"
                style={{ width: "40px", textAlign: "center" }}
                value={currentPage}
                onChange={handlePageInputChange}
                onKeyDown={handlePageInputKeyDown}
                aria-label="Go to page"
              />
              <span className="fs-6 ms-2 d-none d-md-inline">
                {intl.formatMessage({ id: "OF" })} {totalPages}
              </span>
            </div>
          </li>

          <li
            className={clsx("page-item", {
              disabled: currentPage === totalPages,
            })}
          >
            <button
              className="page-link fs-6 text-success d-flex align-items-center"
              onClick={() => onPageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              aria-label="Next page"
            >
              <span className="d-none d-sm-inline text-capitalize">
                {intl.formatMessage({ id: "Next" })}
              </span>
              <FaAngleRight size={12} className="ms-1" />
            </button>
          </li>

          <li
            className={clsx("page-item", {
              disabled: currentPage === totalPages,
            })}
          >
            <button
              className="page-link fs-6"
              onClick={() => onPageChange(totalPages)}
              disabled={currentPage === totalPages}
              aria-label="Last page"
            >
              <FaAngleDoubleRight size={12} />
            </button>
          </li>
        </ul>

        <span className="fs-6 ms-2 d-inline d-md-none">
          {intl.formatMessage({ id: "OF" })} {totalPages}
        </span>
      </div>
    </div>
  );
};
