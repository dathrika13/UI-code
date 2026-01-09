/* eslint-disable jsx-a11y/anchor-is-valid */
import {
  Row,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import clsx from "clsx";
import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Search } from "../../../components";
import { Checkbox } from "../../../components/TableCheckbox";
import {
  SiSap,
  SiSalesforce,
  SiOracle,
  SiMicrosoft,
  SiSnowflake,
} from "react-icons/si";
import { TbApi, TbBrandPowershell } from "react-icons/tb";
import { useIntl } from "react-intl";

const data = [
  {
    standards: "SAP",
    owner: "Evan You",
    frequency: "Annually",
    status: "Yet to Start",
    dueDate: "20/1/2025",
    icon: <SiSap />,
  },
  {
    standards: "Workday",
    owner: "Julain Mann",
    frequency: "Monthly",
    status: "Yet to Start",
    dueDate: "20/1/2025",
  },
  {
    standards: "Salesforce",
    owner: "Randdol Rank",
    frequency: "Annually",
    status: "Yet to Start",
    dueDate: "20/1/2025",
    icon: <SiSalesforce />,
  },
  {
    standards: "Oracle",
    owner: "Sudheer Babu",
    frequency: "Every 5 Years",
    status: "Yet to Start",
    dueDate: "20/1/2025",
    icon: <SiOracle />,
  },
  {
    standards: "Microsoft Dynamics",
    owner: "Evan You",
    frequency: "Annually",
    status: "Yet to Start",
    dueDate: "20/1/2025",
    icon: <SiMicrosoft />,
  },
  {
    standards: "Snowflake",
    owner: "Chris Papad",
    frequency: "Annually",
    status: "Yet to Start",
    dueDate: "20/1/2025",
    icon: <SiSnowflake />,
  },
  {
    standards: "Secure FTP",
    owner: "Evan You",
    frequency: "Monthly",
    status: "Yet to Start",
    dueDate: "20/1/2025",
    icon: <TbBrandPowershell />,
  },
  {
    standards: "Rest API",
    owner: "Pritham Chingoo",
    frequency: "Every 2 Years",
    status: "Yet to Start",
    dueDate: "20/1/2025",
    icon: <TbApi />,
  },
];

export const ConnectorsList = () => {
  const intl = useIntl();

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
        header: intl.formatMessage({ id: "Standards" }),
        cell: ({ row }) => {
          return (
            <div>
              <i className="me-2">{row.original.icon && row.original.icon}</i>
              <span>{row.original.standards}</span>
            </div>
          );
        },
      },
      {
        accessorKey: "owner",
        header: intl.formatMessage({ id: "Owner" }),
      },
      {
        accessorKey: "frequency",
        header: intl.formatMessage({ id: "Frequency" }),
      },
      {
        accessorKey: "status",
        header: intl.formatMessage({ id: "Status" }),
        cell: ({ renderValue }) => {
          return <span className="badge badge-light">{renderValue()}</span>;
        },
      },
      {
        accessorKey: "dueDate",
        header: intl.formatMessage({ id: "Due Date" }),
      },
      {
        header: intl.formatMessage({ id: "Results" }),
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
    ],
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="card rounded p-4">
      <div
        className="d-flex justify-content-between align-items-center"
        id="header"
      >
        <Search
          value=""
          placeholder={intl.formatMessage({ id: "Search by company name" })}
        />
        <div className="w-100 justify-content-end d-flex">
          <div className="dropdown">
            <button
              className="btn btn-light btn-active-light-primary btn-sm dropdown-toggle"
              type="button"
              data-bs-toggle="dropdown"
              aria-expanded="false"
            >
              {intl.formatMessage({ id: "ACTIONS" })}
            </button>
            <ul className="dropdown-menu menu menu-sub menu-sub-dropdown dropdown-menu-end">
              <li className="menu-item" role="button">
                <Link
                  to={"/setup/connectors/new"}
                  className="dropdown-item px-3 menu-link"
                >
                  {intl.formatMessage({ id: "New Integration" })}
                </Link>
              </li>
              <li className="menu-item" role="button">
                <a className="dropdown-item px-3 menu-link">
                  {" "}
                  {intl.formatMessage({ id: "IMPORT" })}
                </a>
              </li>
              <li className="menu-item" role="button">
                <a className="dropdown-item px-3 menu-link">
                  {intl.formatMessage({ id: "EXPORT" })}
                </a>
              </li>
              <li className="menu-item" role="button">
                <a className="dropdown-item px-3 menu-link">
                  {" "}
                  {intl.formatMessage({ id: "Activate" })}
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
                    return (
                      <th key={header.id} className="text-left">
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
                    {intl.formatMessage({ id: " No matching records found" })}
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
