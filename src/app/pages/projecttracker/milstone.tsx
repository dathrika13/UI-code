import React, { useEffect, useMemo, useState } from "react";
import "react-data-grid/lib/styles.css";
import DataGrid, {
  textEditor,
  Column,
  ColumnOrColumnGroup,
} from "react-data-grid";
import { Button } from "react-bootstrap";
import { useQuery } from "@tanstack/react-query";
import "react-datepicker/dist/react-datepicker.css";
import DatePicker from "react-datepicker";
import dayjs from "dayjs";
import toast from "react-hot-toast";
import { FormattedMessage } from "react-intl";

const PAGE_SIZE = 9;

const MilStone = () => {
  const columnsData = useMemo((): ColumnOrColumnGroup<any>[] => {
    return [
      {
        key: "Task",
        name: <FormattedMessage id="Task" />,
        renderEditCell: textEditor,
      },
      {
        key: "Owner",
        name: <FormattedMessage id="Owner" />,

        renderEditCell: textEditor,
      },
      {
        key: "Status",
        name: <FormattedMessage id="Status" />,

        renderEditCell: textEditor,
      },
      {
        key: "DueDate",
        name: <FormattedMessage id="Due Date" />,

        renderEditCell: (props) => {
          return (
            <select
              value={props.row[props.column.key]}
              onChange={(e) => {
                props.onRowChange({
                  ...props.row,
                  [props.column.key]: e.target.value,
                });
              }}
            >
              <option value="Light Duty Trucks">Light Duty Trucks</option>
              <option value="Light Duty Cars - Methanol">
                Light Duty Cars - Methanol
              </option>
              <option value="Light Duty Cars - Ethanol">
                Light Duty Cars - Ethanol
              </option>
              <option value="Light Duty Cars - CNG">
                Light Duty Cars - CNG
              </option>
              <option value="Light Duty Cars - LPG">
                Light Duty Cars - LPG
              </option>
            </select>
          );
        },
      },
      {
        key: "Priority",
        name: <FormattedMessage id="Priority" />,
        renderEditCell: textEditor,
      },
      {
        key: "Budget",
        name: <FormattedMessage id="Budget" />,
        renderEditCell: textEditor,
      },
      {
        key: "Files",
        name: <FormattedMessage id="Files" />,
        renderEditCell: textEditor,
      },
      {
        key: "id",
        name: <FormattedMessage id="ACTIONS" />,

        renderCell: function ({ column, row }) {
          return (
            <div className="d-flex justify-content-around align-items-center mt-4">
              <i
                className="bi bi-trash text-danger cursor-pointer"
                onClick={() => deleteRow(row?.id)}
              ></i>
            </div>
          );
        },
      },
    ];
  }, []);
  const [currentPage, setCurrentPage] = useState(0);
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [addButton, setAddButton] = useState(false);
  const [showModalDelete, setShowModalDelete] = useState(false);
  const [deleteSelectedRow, setDeleteSelectedRow] = useState(null);

  const [rows, setRows] = useState([
    {
      Task: "Fleet-012",
      Owner: "HQ Fleet",
      Status: "On Road",
      DueDate: "12-5-2024",
      Priority: "Light-Duty",
      Budget: 2019,
      Files: 10000,
    },
    {
      Task: "Fleet-012",
      Owner: "HQ Fleet",
      Status: "On Road",
      DueDate: "12-5-2024",
      Priority: "Light-Duty",
      Budget: 2019,
      Files: 10000,
    },
    {
      Task: "Fleet-012",
      Owner: "HQ Fleet",
      Status: "On Road",
      DueDate: "12-5-2024",
      Priority: "Light-Duty",
      Budget: 2019,
      Files: 10000,
    },
  ]);

  const offset = currentPage * PAGE_SIZE;

  const deleteRow = (id) => {
    setShowModalDelete(true);
    setDeleteSelectedRow(id);
  };

  const handlePageClick = (data) => {
    setCurrentPage(data.selected);
  };
  const params = {
    startDate: dayjs(startDate).format("YYYY-MM-DD"),
    toDate: dayjs(endDate).format("YYYY-MM-DD"),
    type: "MOBILE",
    tenantId: 23,
    period: "Monthly",
  };

  const reflectData = (mobileDate) => {
    if (mobileDate?.ghgEmissionsEntityList.length > 0) {
      setRows(mobileDate.ghgEmissionsEntityList);
    } else {
      toast.error(<FormattedMessage id="No data Available here" />);
    }
  };

  const currentRows = useMemo(
    () => rows.slice(offset, offset + PAGE_SIZE),
    [rows],
  );

  const handleCloseModal = () => {
    setShowModalDelete(false);
  };

  const createFunct = async () => {};

  return (
    <>
      <div className="d-flex flex-row-reverse align-items-end">
        <div>
          {!addButton ? (
            <>
              <Button
                className="m-2"
                variant="success"
                onClick={() => {
                  setRows((prev) => [
                    {
                      Task: "",
                      Owner: "",
                      Status: "",
                      DueDate: "",
                      Priority: "",
                      Budget: 0,
                      Files: 0,
                    },
                    ...prev,
                  ]);
                }}
              >
                <FormattedMessage id="Add Record" />
              </Button>
            </>
          ) : (
            <>
              <Button className="m-2" onClick={createFunct}>
                <FormattedMessage id="SAVE" />
              </Button>
            </>
          )}
        </div>
      </div>

      <DataGrid
        className="mt-5 h-750 fill-grid"
        columns={columnsData}
        rows={rows}
        onSelectedCellChange={(...args) => {}}
        onRowsChange={setRows}
        onSelectedRowsChange={(...data) => {}}
        rowHeight={45}
      />
    </>
  );
};

export default MilStone;
