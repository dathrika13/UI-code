import { Button, OverlayTrigger, Tooltip } from "react-bootstrap";
import { FormattedMessage, useIntl } from "react-intl";
import { ImportComponent } from "../GHGTabsComponnet/GHGSubTabs/ImportComponent";
import DatePicker from "react-datepicker";
import { FlatPicker } from "@/app/components/FlatPicker";
import PeriodDropDown from "../GHGTabsComponnet/GHGSubTabs/PeriodDropDown";
import { MouseEvent, useCallback, useMemo, useState } from "react";
import dayjs from "dayjs";
import quarterPlugin from "dayjs/plugin/quarterOfYear";
import CreateIconsWhite from "../../../../../public/Add icon.svg";
import CalculatoreIcon from "/calculator-svgrepo-com.svg";
import SaveIcon from "/save-svgrepo-com.svg";
import deleteIcon from "/Delete.svg";
import { ExportComponent } from "../GHGTabsComponnet/GHGSubTabs/ExportComponent";
import { useLocation } from "react-router-dom";
import { StylesConfig } from "react-select";
import { MdAdd } from "react-icons/md";

//-------------------------
dayjs.extend(quarterPlugin);
interface IGHGHeaderProps {
  rows: any[];
  draftRows: any[];
  onSave: (e: MouseEvent<HTMLButtonElement>) => void | Promise<void>;
  startDate: Date;
  endDate: Date;
  dateDisabled?: boolean;
  esgYear: Date;
  onStartDateChange: (date: Date) => void;
  onEndDateChange: (date: Date) => void;
  onESGYearChange: (date: Date) => void;
  handleIntervalChange: (period: string) => void;
  onAddNewRow: () => void;
  onCalculate: () => void;
  title: string;
  isPending?: boolean;
  showDelete?: boolean;
  onDelete?: () => void;
  sampleFun?: () => void;
  sampleFunxlsx?: () => void;
  calservice;
  calId;
  testButton: boolean;
  selectedRows?: any[] | undefined;
  categoryNameService?: string;
  exportService?: string;
  category?: string;
  generic?: string;
  genericScope?: string;
  socialGen?: string;
  updateDashboard?: any;
}

export const GHGHeader = ({
  socialGen,
  genericScope,
  generic,
  rows,
  selectedRows,
  draftRows,
  onSave,
  startDate,
  endDate,
  esgYear,
  onESGYearChange,
  onEndDateChange,
  onStartDateChange,
  onAddNewRow,
  onCalculate,
  title,
  isPending,
  showDelete,
  onDelete,
  sampleFun,
  calservice,
  calId,
  testButton,
  sampleFunxlsx,
  categoryNameService,
  exportService,
  category,
  updateDashboard,
}: IGHGHeaderProps) => {
  const showSaveButton = useMemo(
    () => draftRows.length > 0 && !showDelete,

    [draftRows, showDelete],
  );
  const intl = useIntl();
  const [selectedInterval, setSelectedInterval] = useState("Custom");
  console.log(socialGen);

  const onChangePeriod = useCallback(
    (value: string, startDate?: Date) => {
      console.log(value);
      let currentDate: Date = new Date();
      currentDate.setFullYear(esgYear.getFullYear());

      if (startDate) {
        currentDate = startDate;
      }
      setSelectedInterval(value);
      switch (value) {
        case "Custom": {
          onStartDateChange(currentDate);
          onEndDateChange(currentDate);
          return;
        }
        case "Daily": {
          onStartDateChange(currentDate);
          onEndDateChange(currentDate);
          return;
        }

        case "Monthly": {
          // const currentDate = new Date();
          const startOfMonth = dayjs(currentDate).startOf("month");
          const endOfMonth = dayjs(currentDate).endOf("month");
          onStartDateChange(startOfMonth.toDate());
          onEndDateChange(endOfMonth.toDate());
          return;
        }

        case "Weekly": {
          // const currentDate = new Date();
          const startOfWeek = dayjs(currentDate).startOf("week");
          const endOfWeek = dayjs(currentDate).endOf("week");
          onStartDateChange(startOfWeek.toDate());
          onEndDateChange(endOfWeek.toDate());
          return;
        }

        case "Quarterly": {
          // const currentDate = new Date();
          const startOfQuarter = dayjs(currentDate).startOf("quarter");
          const endOfQuarter = dayjs(currentDate).endOf("quarter");
          onStartDateChange(startOfQuarter.toDate());
          onEndDateChange(endOfQuarter.toDate());
          return;
        }
        case "Yearly": {
          // const currentDate = new Date();
          const startOfYear = dayjs(currentDate).startOf("year");
          const endOfYear = dayjs(currentDate).endOf("year");
          onStartDateChange(startOfYear.toDate());
          onEndDateChange(endOfYear.toDate());
          return;
        }
      }
    },
    [esgYear, onEndDateChange, onStartDateChange],
  );

  const onYearChange = useCallback(
    (value: Date) => {
      onESGYearChange(value);
      onChangePeriod(selectedInterval, value);
    },
    [onChangePeriod, onESGYearChange, selectedInterval],
  );

  const minDate = useMemo(() => {
    return dayjs(dayjs("1980-12-31")).startOf("year");
  }, [esgYear]);
  const maxDate = useMemo(() => {
    return dayjs(dayjs("2100-12-31")).endOf("year");
  }, [esgYear]);

  const onChange = useCallback(
    (dates: Date[]) => {
      if (selectedInterval === "Custom") {
        onStartDateChange(dates[0]);
        onEndDateChange(dates[1]);
        return;
      }
      onChangePeriod(selectedInterval, dates[0]);
    },
    [onChangePeriod, onEndDateChange, onStartDateChange, selectedInterval],
  );

  return (
    <div className="col-9">
      {/* <div className="d-flex flex-wrap align-items-end justify-content-start flex-row-reverse flex-md-row-reverse"> */}
      <div className="d-flex flex-wrap align-items-end justify-content-start flex-row-reverse flex-md-row-reverse">
        <div className="d-flex align-items-center ">
          <>
            <OverlayTrigger
              placement="bottom"
              overlay={
                <Tooltip id="GHGHeaderTooltip">
                  {" "}
                  {intl.formatMessage({ id: "Add New Row" })}
                </Tooltip>
              }
            >
              <>
                {socialGen === "Health & Safety" ||
                socialGen === "Gender Equality" ? (
                  <></>
                ) : (
                  <>
                    <Button
                      variant="primary"
                      className="d-flex mx-1 px-1 mb-2"
                      size="lg"
                      onClick={onAddNewRow}
                    >
                      {/* <img
                        src={CreateIconsWhite}
                        alt="Create Icon"
                        className="mx-2"
                        height={24}
                      /> */}
                      <h5 className="m-0 text-capitalize text-white mx-2">
                        <MdAdd className="gap-1 text-white fs-1 m-0 p-0" />
                        {intl.formatMessage({ id: "New Record" })}
                      </h5>
                    </Button>
                  </>
                )}
              </>
            </OverlayTrigger>
            <>
              {!testButton && (
                <>
                  {rows?.length > 0 && calservice !== "generic" && (
                    <OverlayTrigger
                      placement="bottom"
                      overlay={
                        <Tooltip id="GHGHeaderCalculateTooltip">
                          {intl.formatMessage({ id: "Calculate" })}
                        </Tooltip>
                      }
                    >
                      <Button
                        onClick={onCalculate}
                        size="lg"
                        className="mx-1 px-0 py-3"
                        variant="primary"
                      >
                        {/* <img src={CalculatoreIcon} alt="Create Icon" className="mx-2" /> */}
                        <img
                          src={CalculatoreIcon}
                          alt="Create Icon"
                          className="mx-2"
                        />

                        {/* {isPending ? "Calculating..." : "Calculate"} */}
                      </Button>
                    </OverlayTrigger>
                  )}
                </>
              )}
            </>
          </>

          {rows.length > 0 && calservice !== "generic" && (
            <OverlayTrigger
              placement="bottom"
              overlay={
                <Tooltip id="GHGHeaderSaveTooltip">
                  {intl.formatMessage({ id: "SAVE" })}
                </Tooltip>
              }
            >
              <Button
                size="lg"
                variant="success"
                className="mx-1 px-0 py-3"
                onClick={onSave}
              >
                <img src={SaveIcon} alt="Create Icon" className="mx-2" />
                {/* <FormattedMessage id="SAVE" /> */}
              </Button>
            </OverlayTrigger>
          )}
          {showDelete && (
            <Button
              size="lg"
              variant="danger"
              className="mx-1 p-4 px-2"
              onClick={onDelete}
            >
              <img src={deleteIcon} alt="Create Icon" className="mx-0 p-0" />
              {/* <FormattedMessage id="DELETE" /> */}
            </Button>
          )}
        </div>

        <ImportComponent
          sampleFunxlsx={sampleFunxlsx}
          sampleFun={sampleFun}
          calId={calId}
          calservice={calservice}
          categotyName={categoryNameService}
          genericScope={genericScope}
        />

        <ExportComponent
          calservice={calservice}
          selectedRows={selectedRows}
          rows={rows}
          exportService={exportService}
          startDate={startDate}
          endDate={endDate}
          selectedInterval={selectedInterval}
          category={category}
          genericScope={genericScope}
        />
        {/* <div className="mb-1 mx-4">
          {socialGen !== "Health & Safety" &&
            socialGen !== "Gender Equality" &&
            socialGen !== "Governance" && (
              <button
                className="btn btn-light-success btn-md"
                onClick={updateDashboard}
              >
                Update Dashboard
              </button>
            )}
        </div> */}
        {generic !== "genScope1" && (
          <div className="mx-1" style={{ marginBottom: "2px" }}>
            <FlatPicker
              options={{
                mode: "range",
                minDate: minDate.toDate(),
                maxDate: maxDate.toDate(),
              }}
              value={[startDate, endDate]}
              className="form-control px-4 py-3 mb-1 border border-dark"
              placeholder={intl.formatMessage({ id: "Date Range" })}
              disabled={false}
              onChange={onChange as any}
            />
          </div>
        )}

        {/* <div className="d-flex">
            <div>
              <label>
                <FormattedMessage id="START DATE" />
              </label>
              <div
                className="d-flex align-items-center px-2 mx-3 rounded"
                style={{ backgroundColor: "#F0F6FF" }}
              >
                <i className="bi bi-calendar-check fs-1"></i>{" "}
                <DatePicker
                  value={startDate}
                  onChange={(dates) => onStartDateChange(dates[0])}
                  options={{minDate: startDate,}}
                  startDate={startDate}
                  endDate={endDate}
                  dateFormat={"dd-MM-yyyy"}
                  // showYearPicker
                  className="datePickerStyle"
                  disabled={dateDisabled}
                  showMonthYearDropdown
                />
              </div>
            </div>
            <div>
              <label>
                <FormattedMessage id="END DATE" />
              </label>
              <div
                className="d-flex align-items-center px-2 rounded"
                style={{ backgroundColor: "#F0F6FF" }}
              >
                <i className="bi bi-calendar-check fs-1"></i>
                <DatePicker
                  minDate={startDate}
                  selected={endDate}
                  onChange={onEndDateChange}
                  selectsEnd
                  startDate={startDate}
                  endDate={endDate}
                  dateFormat={"dd-MM-yyyy"}
                  // showYearPicker
                  className="datePickerStyle"
                  disabled={dateDisabled}
                  showMonthYearDropdown
                />
              </div>
            </div>
          </div> */}
        {generic !== "genScope1" && (
          <PeriodDropDown
            selectedInterval={selectedInterval}
            onChange={onChangePeriod}
          />
        )}
        {/* <div
          className="d-flex align-items-center pr-1 p-0 rounded"
          style={{ backgroundColor: "#F0F6FF" }}
        >
          <i className="bi bi-calendar-check fs-1 px-2 "></i>
          <DatePicker
            selected={esgYear}
            onChange={onYearChange}
            showYearPicker
            dateFormat="yyyy"
            className="datePickerStyle w-10 p-0"
          />
        </div> */}
      </div>
    </div>
  );
};
