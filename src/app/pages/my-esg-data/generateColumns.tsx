/* eslint-disable jsx-a11y/anchor-is-valid */
import { useCallback, useMemo } from "react";
import { Checkbox } from "../../components/TableCheckbox";
import { ColumnDef } from "@tanstack/react-table";
import { useIntl } from "react-intl";

type ESGRow = {
  title: string;
  data: {
    label: string;
    value: number;
  }[];
  status: string;
  nextDue: string;
};
type ESGColumns = ColumnDef<ESGRow, any>[];

export const useGenerateESGColumns = (row: ESGRow): ESGColumns => {
  const intl = useIntl();

  const baseOptions = useMemo(() => {
    return [
      { title: "Share", onClick: undefined },
      { title: "Resend", onClick: undefined },
      { title: "Approve", onClick: undefined },
      { title: "Reject", onClick: undefined },
    ];
  }, []);
  const generatedColumns = useCallback((): ESGColumns => {
    if (!row.data) return [];
    const dynamicColumns: ESGColumns = [];

    row.data.forEach((item, index) => {
      dynamicColumns.push({
        accessorKey: `data.${index}`,
        header: item.label,
        cell: (props) => item.value,
        meta: { editable: true },
      });
    });
    return dynamicColumns;
  }, [row]);

  return [
    {
      id: "selection",
      cell: ({ table, row }) => (
        <Checkbox table={table} row={row} isHeader={false} />
      ),
      header: ({ table }) => <Checkbox table={table} isHeader={true} />,
    },
    {
      accessorKey: "title",
      header: "Title",
    },
    ...(row && row?.data ? generatedColumns() : []),
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ renderValue }) => {
        return <span className="badge badge-light">{renderValue()}</span>;
      },
    },
    {
      accessorKey: "nextDue",
      header: "Next Due Date",
      meta: { className: "w-175px" },
    },
    {
      header: "Results",
      accessorKey: "actions",
      meta: { className: "w-150px" },

      cell: () => {
        return (
          <div className="dropdown">
            <button
              className="btn btn-light btn-active-light-primary btn-sm dropdown-toggle"
              type="button"
              data-bs-toggle="dropdown"
              aria-expanded="false"
            >
              {intl.formatMessage({ id: "Options" })}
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
  ];
};
