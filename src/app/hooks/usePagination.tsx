import { Updater } from "@tanstack/react-table";
import clsx from "clsx";
import { useCallback, useState } from "react";

interface Props {
  previousPage: () => void;
  getCanPreviousPage: () => boolean;
  getPageOptions: () => number[];
  setPageIndex: (updater: Updater<number>) => void;
  getCanNextPage: () => boolean;
  nextPage: () => void;
}

export const usePagination = ({
  previousPage,
  getCanPreviousPage,
  getPageOptions,
  setPageIndex,
  getCanNextPage,
  nextPage,
}: Props) => {
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 5 });
  const onPaginationChange = useCallback(
    (newState: { pageIndex: number; pageSize: number }) => {
      setPagination(newState);
    },
    []
  );

  const paginationComponent = useCallback(() => {
    return (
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
    );
  }, [
    getCanNextPage,
    getCanPreviousPage,
    getPageOptions,
    nextPage,
    pagination.pageIndex,
    previousPage,
    setPageIndex,
  ]);

  return { pagination, onPaginationChange, paginationComponent };
};
