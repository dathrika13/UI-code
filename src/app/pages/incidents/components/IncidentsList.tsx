/* eslint-disable jsx-a11y/anchor-is-valid */
import {
  Row,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  useReactTable,
} from "@tanstack/react-table";
import clsx from "clsx";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Checkbox } from "../../../components/TableCheckbox";
import { Search } from "../../../components";
import "./incidents.css";
import { AiFillAlert } from "react-icons/ai";
import { FaThermometerThreeQuarters } from "react-icons/fa";
import logo1 from "../../../../assets/logo/detective-search.svg";
import logo2 from "../../../../assets/logo/Skull.svg";
import logo3 from "../../../../assets/logo/Icon_Line_2.svg";
import logo4 from "../../../../assets/logo/Line_icon_1.png";
import logo5 from "../../../../assets/logo/Vector.svg";
import logo6 from "../../../../assets/logo/Layer 2.svg";
import { KTIcon } from "@/_metronic/helpers";
import { BsSliders } from "react-icons/bs";
import { BsPlayCircleFill } from "react-icons/bs";
import { MdLocationPin } from "react-icons/md";
import { useIntl } from "react-intl";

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

const DATA_LIST_INCIDENTS = [
  { count: 20, title: "Fatal Incidents", icons: "" },
];

export const IncidentsList = ({ data }: { data: Data[] }) => {
  const baseOptions = useMemo(() => {
    return [
      { title: "Edit", onClick: undefined },
      { title: "Delete", onClick: undefined },
      { title: "Send Back", onClick: undefined },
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
        accessorKey: "description",
        header: "Incident",
        cell: (item) => {
          return (
            <>
              {/* to={`/incidents/${item.row.original.id}`} */}
              <div className=" d-flex justify-content-start">
                <p className="w-lg-300px w-sm-200px text-truncate pt-2">
                  {item.renderValue()}
                </p>
                <span className="fs-1 btn btn-light text-primary p-1 cursor-pointer mx-2">
                  <MdLocationPin />
                </span>
                <span className="fs-2 btn btn-light p-1 text-success cursor-pointer">
                  <BsPlayCircleFill />
                </span>
              </div>
            </>
          );
        },
      },
      {
        accessorKey: "reportedby",
        header: "Reported By",
      },
      {
        accessorKey: "type",
        header: "Incident Type",
      },
      {
        accessorKey: "location",
        header: "Location",
      },
      {
        accessorKey: "severity",
        header: "Severity",
      },
      // {
      //   accessorKey: "status",
      //   header: "Status",
      // },
      {
        accessorKey: "happenedDate",
        header: "Last Happened On",
      },
      {
        accessorKey: "dueDate",
        header: "Due Date",
      },
      {
        header: "Actions",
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
  const intl = useIntl();

  return (
    <div className="card rounded p-4" style={{ marginTop: "-48px" }}>
      <div className="row">
        <div
          className=" col-12 d-flex justify-content-between align-items-center  flex-wrap"
          id="header"
        >
          <div className="d-flex gap-10 pt-5 pb-5">
            <span className="d-flex align-items-center fs-1 text-secondary fw-bold">
              <i className="bi bi-grid p-2 fs-1"></i> Dashboard
            </span>
            <span className="d-flex align-items-center fs-1 fw-bold">
              <i className="bi bi-list-ul p-2 fs-1 text-dark"></i> Incidents
            </span>
          </div>

          <div className="  d-flex align-items-center">
            <div className="d-flex gap-5 pt-5 pb-5">
              {" "}
              <p
                className="alert-success border-radius rounded-pill text-center p-2 m-0 px-5 fs-lg-5 fs-md-6 fs-sm-7"
                role="alert"
              >
                In Case of Emergency Don't Panic
              </p>
              <button
                type="button"
                className="btn btn-light-danger btn-outline py-1 rounded-pill"
              >
                <span className="px-1 fs-3">
                  <AiFillAlert />
                </span>{" "}
                SOS
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="row shadow-sm bg-body d-flex justify-content-around  my-7 pb-5">
        <div className="col d-flex justify-content-center gap-2 p-2 border-end border-secondary">
          <div className="bg-light text-primary d-flex align-items-center justify-content-center rounded p-2">
            <img style={{ height: "30px", width: "30px" }} src={logo2}></img>
          </div>
          <div className="text-left fs-lg-5 fs-md-6 fs-sm-7">
            <b>20</b>
            <br />
            <span>Fatal Incidents</span>
          </div>
        </div>
        <div className="col d-flex justify-content-center gap-2 p-2 border-end border-secondary">
          <div className="bg-light text-primary d-flex align-items-center justify-content-center rounded p-2">
            <img style={{ height: "30px", width: "30px" }} src={logo3}></img>
          </div>
          <div className="text-left fs-lg-5 fs-md-6 fs-sm-7">
            <b>20</b>
            <br />
            <span>Environmental Incidents</span>
          </div>
        </div>
        <div className="col d-flex justify-content-center gap-2 p-2 border-end border-secondary">
          <div
            className="bg-light text-primary d-flex align-items-center justify-content-center rounded p-2"
            style={{ fontSize: "30px", height: "50px", width: "50px" }}
          >
            <FaThermometerThreeQuarters />
          </div>
          <div className="text-left fs-lg-5 fs-md-6 fs-sm-7">
            <b>20</b>
            <br />
            <span>Illness Incidents</span>
          </div>
        </div>
        <div className="col d-flex justify-content-center gap-2 p-2 border-end border-secondary">
          <div
            className="bg-light text-primary d-flex align-items-center justify-content-center rounded p-1"
            style={{ height: "50px", width: "50px" }}
          >
            <img style={{ height: "30px", width: "10px" }} src={logo4}></img>
          </div>{" "}
          <div className="text-left fs-lg-5 fs-md-6 fs-sm-7">
            <b>20</b>
            <br />
            <span>Other Incidents</span>
          </div>
        </div>
        <div className="col d-flex justify-content-center gap-2 p-2">
          <div className="bg-light text-primary d-flex align-items-center justify-content-center rounded p-2">
            <img style={{ height: "30px", width: "30px" }} src={logo1}></img>
          </div>
          <div className="text-left fs-lg-5 fs-md-6 fs-sm-7">
            <b>80</b>
            <br />
            <span>Total Incidents</span>
          </div>
        </div>
      </div>

      <div className="row">
        <div className="col-md-1 col-sm-12 col-lg-1 d-flex  mt-0">
          <p className="fs-4 fw-bold mt-4">Details</p>
        </div>

        <div className="col-md-11 col-sm-12 col-lg-11 d-flex  justify-content-end flex-wrap gap-4 flex-end align-items-center">
          <div className="gap-3  d-flex  align-items-center">
            <i className="bi bi-sliders" style={{ fontSize: "1.5rem" }}>
              {" "}
            </i>
            <p className="fs-6 fw-bold mt-5 ">Filter by :</p>
          </div>
          <div className="dropdown btngroup  ">
            <select className="form-select fs-7 " id="salutation">
              <option value="">Severity</option>
              <option> Medium</option>
              <option>Low</option>
              <option>High</option>
            </select>
          </div>
          <div className="dropdown w-auto ">
            <select className="form-select fs-7  " id="salutation">
              <option value="">Incident Type</option>
              <option>Fatal</option>
              <option>Environmental</option>
              <option>Loss Time</option>
              <option>Minor</option>
              <option>First Aid</option>
              <option>Dangerous Occurence</option>
              <option>Fire & Explosion</option>
              <option>Near Miss</option>
              <option>Traffic</option>
            </select>
          </div>
          <div className="dropdown ">
            <select className="form-select fs-7 " id="salutation">
              <option value=""> Location</option>
              <option> India</option>
              <option>Usa</option>
            </select>
          </div>
          <div className="dropdown ">
            <select className="form-select fs-7" id="salutation">
              <option value="">Data Range</option>
              <option>Yearly</option>
              <option>Half Yearly</option>
              <option> Quartarly </option>
              <option>Monthaly</option>
              <option>weakly</option>
            </select>
          </div>
          <div
            className="d-flex align-items-center position-relative my-1"
            style={{ width: "9vw" }}
          >
            <KTIcon
              iconName="magnifier"
              className="fs-1 position-absolute ms-3"
            />
            <input
              type="text"
              className="form-control  pt-3 ps-10  "
              placeholder={intl.formatMessage({ id: "Search" })}
            />
          </div>
          <div className="dropdown border  ">
            <button
              className="btn btn-outline py-3  btn-md dropdown-toggle border-primary supplierbtn"
              type="button"
              data-bs-toggle="dropdown"
              aria-expanded="false"
            >
              {" "}
              Report Incident
            </button>

            <ul className="dropdown-menu menu menu-sub menu-sub-dropdown dropdown-menu-end">
              <li className="menu-item px-5" role="button">
                <Link
                  to={"flash-incident-report"}
                  className="dropdown-item px-3 menu-link"
                >
                  <img
                    src={logo6}
                    style={{ width: "30px", height: "20px" }}
                  ></img>{" "}
                  Flash Incident Report
                </Link>
              </li>
              <li className="menu-item p-5" role="button">
                <Link
                  to={"details-incident-report"}
                  className="dropdown-item px-3 menu-link  "
                >
                  <img
                    src={logo5}
                    style={{ width: "30px", height: "18px" }}
                  ></img>{" "}
                  Details Incident Report
                </Link>
              </li>
            </ul>

            <ul className="dropdown-menu menu menu-sub menu-sub-dropdown dropdown-menu-end">
              <li className="menu-item" role="button">
                <Link to={"create"} className="dropdown-item px-3 menu-link">
                  New Incident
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
          <div className="dropdown border  ">
            <button
              className="btn btn-outline py-3  btn-md dropdown-toggle border-primary"
              type="button"
              data-bs-toggle="dropdown"
              aria-expanded="false"
            ></button>

            <ul className="dropdown-menu menu menu-sub menu-sub-dropdown dropdown-menu-end">
              <li className="menu-item" role="button">
                <Link to={"create"} className="dropdown-item px-3 menu-link">
                  Export as PDF
                </Link>
              </li>
              <li className="menu-item" role="button">
                <a className="dropdown-item px-3 menu-link">Export as Excel</a>
              </li>
              <li className="menu-item" role="button">
                <a className="dropdown-item px-3 menu-link">Export as DOC</a>
              </li>
              <li className="menu-item" role="button">
                <a className="dropdown-item px-3 menu-link text-secondary">
                  Delete
                </a>
              </li>
              <li className="menu-item" role="button">
                <a className="dropdown-item px-3 menu-link">+ Add Column</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-5 mx-2 table-responsive">
          <table className="table align-middle fs-6 gy-4 gx-4 dataTable no-footer">
            <thead>
              {getHeaderGroups().map((group) => {
                return (
                  <tr
                    key={group.id}
                    className="fw-bold fs-8 text-gray-800 border-bottom text-uppercase border-gray-200"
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
