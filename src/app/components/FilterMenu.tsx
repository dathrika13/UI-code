import React, { CSSProperties, useEffect, useState, useRef } from "react";
import {
  Field,
  Form,
  Formik,
  FormikHelpers,
  FormikProvider,
  FormikValues,
  useFormik,
} from "formik";
import { FormikInput } from ".";
import { FormikSelect } from "./FormikSelect";
import { FaFilter } from "react-icons/fa";
import DashboardFilterIcon from "../../../assets/Filter.svg";
import dayjs from "dayjs";
import "react-datepicker/dist/react-datepicker.css";
import toast from "react-hot-toast";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { MdOutlineCalendarMonth } from "react-icons/md";
import { useAuth, UserModel } from "../modules/auth";
import { useContextService } from "../hooks/useContextService";
import {
  PostFilter,
  DeleteFilter,
  UpdateFilter,
} from "../modules/environment/api";
import { Button, Modal } from "react-bootstrap";
import { getcontextApiCall } from "../pages/notification/api";
import { useIntl } from "react-intl";
import { useField, useFormikContext } from "formik";

interface Preference {
  Type: string;
  Title: string | undefined;
  period: string;
  year: string;
  fromDate: string | null | number;
  toDate: string | null;
}

interface FilterData {
  Preferences: Preference[];
}

interface Payload {
  filterData: FilterData;
  userId: number;
}

interface FilterMenuProps<T extends FormikValues> {
  onSubmit: (values: T, helpers?: FormikHelpers<any>) => void;
  filterClass?: string;
  filterContainerStyle?: CSSProperties;
  disabledFields?: string[];
  monthFilter?: boolean;
  monthAllow?: boolean;
  CEO_PLEDGE?: boolean;
  monthlySelect?: boolean;
  allFilter?: any;
  allowYearOnly?: boolean;
  tittle?: string;
  setFilterData?: any;
}

interface CustomDateInputProps {
  label: string;
  placeholder: string;
  value: string;
  onChange: (date: string) => void;
}

const currentDate = new Date();
const dayJSFormat = dayjs(currentDate);

function isWithinThreeYears(fromEpoch, toEpoch) {
  const millisecondsPerYear = 1000 * 60 * 60 * 24 * 365.25;
  const differenceInYears = (toEpoch - fromEpoch) / millisecondsPerYear;
  return differenceInYears <= 3;
}

function formatDateToYYYYMMDD(date) {
  const year = date?.getFullYear();
  const month = String(date?.getMonth() + 1)?.padStart(2, "0");
  const day = String(date?.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Helper function to detect if device supports touch
const isTouchDevice = () => {
  return "ontouchstart" in window || navigator.maxTouchPoints > 0;
};

export const FilterMenu = <T extends FormikValues>({
  onSubmit,
  filterClass,
  filterContainerStyle = {},
  disabledFields,
  monthFilter,
  monthAllow,
  monthlySelect,
  CEO_PLEDGE,
  allFilter,
  allowYearOnly,
  tittle,
  setFilterData,
}: FilterMenuProps<any>) => {
  const intl = useIntl();
  const [hoverdata, setHoveredData] = useState(false);
  const [fDate, setFDate] = useState<number | undefined>();
  const [tDate, setTDate] = useState<number | undefined>();
  const [disableButton, setDisableButton] = useState(false);
  const [isDefaultChecked, setIsDefaultChecked] = useState(false);
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const [pendingUpdateData, setPendingUpdateData] = useState<any>(null);
  const [isTouchMode, setIsTouchMode] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { currentUser, setIsloader }: any = useAuth();
  const { data: prefarence, isLoading: contextLoading } = useContextService(
    currentUser?.userName,
  );
  const [filterContest, setFilterContest] = useState<any>();
  const [StatePrefrance, setStatePrefrance] = useState<any>();
  const mutationPost = PostFilter();
  const mutationDeleteFilter = DeleteFilter();
  const updateFilterMutation = UpdateFilter();

  const initialValues: any = {
    period: "Y",
    month: "",
    quarter: "",
    year: (dayJSFormat.year() - 1).toString(),
    yearselection: "L3",
    fromDate: null,
    toDate: null,
  };

  // Check if device is touch-enabled on mount
  useEffect(() => {
    setIsTouchMode(isTouchDevice());
  }, []);

  const handleUpdate = async (data) => {
    if (
      filterContest.period !== data.period ||
      filterContest.year !== data.year
      //  || filterContest.fromDate !== data.fromdate ||
      // filterContest.toDate !== data.toDate
    ) {
      // Store the data and show confirmation modal
      setPendingUpdateData(data);
      setShowConfirmationModal(true);
    } else {
      // No changes requiring confirmation, proceed with update
      // await performUpdate(data);
    }
  };

  const ContestCall = async () => {
    try {
      const response = await getcontextApiCall({
        currentUserName: currentUser.userName,
      });
      // setUpdateContext(response);

      if (response) {
        const preferenceItem = response?.preferences.find((ele) => {
          return ele?.type === "Dashboard Filter" && ele.entityName === tittle;
        });
        // console.log(preferenceItem, "preferenceItem.......");

        if (preferenceItem) {
          setStatePrefrance(preferenceItem);
          const valueData = JSON.parse(preferenceItem.value);
          setFilterContest(valueData);
          if (valueData.period) {
            setIsDefaultChecked(true);
          }

          formik.setFieldValue("period", valueData.period);
          formik.setFieldValue("year", valueData.year);
        }
      }

      // Do something with the response
    } catch (error) {
      console.error("API call failed:", error);
    }
  };

  const performUpdate = async (data) => {
    try {
      const payload = {
        userId: currentUser.userId,
        filterData: {
          Preferences: data?.fromDate
            ? [
                {
                  Type: "Dashboard Filter",
                  Title: tittle,
                  period: data?.period,
                  year: data?.year,
                  fromDate: data?.fromDate,
                  toDate: data?.toDate,
                },
              ]
            : [
                {
                  Type: "Dashboard Filter",
                  Title: tittle,
                  period: data?.period,
                  year: data?.year,
                },
              ],
        },
        id: StatePrefrance.id,
      };

      const response = await updateFilterMutation.mutateAsync(payload);
      if (response) {
        ContestCall();
        setShowConfirmationModal(false);
      }
      toast.success(intl.formatMessage({ id: "Filter updated successfully" }));
    } catch (error) {
      toast.error(intl.formatMessage({ id: "Failed to update filter" }));
    }
  };

  const handleConfirmUpdate = async () => {
    if (pendingUpdateData) {
      await performUpdate(pendingUpdateData);
    }
    {
    }
    // setShowConfirmationModal(false);
    // setPendingUpdateData(null);
  };

  const handleCancelUpdate = () => {
    setShowConfirmationModal(false);
    setPendingUpdateData(null);
  };

  // Handler for touch/click events
  const handleFilterToggle = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setHoveredData(!hoverdata);
  };

  // Handler for mouse events (desktop only)
  const handleMouseEnter = () => {
    if (!isTouchMode) {
      setHoveredData(true);
    }
  };

  const handleMouseLeave = () => {
    if (!isTouchMode) {
      setHoveredData(false);
    }
  };

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: initialValues,
    onSubmit: (values, helpers) => {
      if (isDefaultChecked) {
        handleUpdate(values);
      }
      const payload: any = { ...values };
      if (values.period === "Q") {
        payload.month = "";
        payload.period = "Y";
        payload.yearselection = "Q";
      } else if (values.period === "M") {
        payload.period = "Y";
        payload.yearselection = "M";
        payload.quarter = "";
      } else if (values.period === "Y") {
        payload.month = "";
        payload.quarter = "";
        payload.yearselection = "L3";
      }
      if (values.period === "C") {
        onSubmit(payload, helpers);
      } else {
        const { fromDate, toDate, ...filteredValues } = payload;
        onSubmit(filteredValues, helpers);
      }
      setHoveredData(false);
    },
  });

  useEffect(() => {
    let payload: any = {
      period: "",
      month: "",
      quarter: "",
      year: "",
      yearselection: "",
    };
    let valueData: any;
    const preferenceItem =
      prefarence?.preferences &&
      prefarence?.preferences?.find((ele) => {
        return ele?.type === "Dashboard Filter" && ele.entityName === tittle;
      });
    if (preferenceItem) {
      setStatePrefrance(preferenceItem);
      valueData = JSON.parse(preferenceItem.value);
      setFilterContest(valueData);
      if (valueData.period) {
        setIsDefaultChecked(true);
      }
      formik.setFieldValue("period", valueData.period);
      formik.setFieldValue("year", valueData.year);
      if (valueData?.fromDate) {
        formik.setFieldValue("fromDate", valueData?.fromDate);
      }
      if (valueData?.toDate) {
        formik.setFieldValue("toDate", valueData?.toDate);
      }

      if (valueData?.period) {
        if (valueData?.period === "Q") {
          payload.month = "";
          payload.period = "Y";
          payload.yearselection = "Q";
          payload.year = valueData.year;
        } else if (valueData?.period === "M") {
          payload.period = "Y";
          payload.yearselection = "M";
          payload.quarter = "";
          payload.year = valueData.year;
        } else if (valueData?.period === "Y") {
          payload.period = "Y";
          payload.month = "";
          payload.quarter = "";
          payload.yearselection = "L3";
          payload.year = valueData.year;
        } else if (valueData?.period === "C") {
          payload.period = "C";
          payload.month = "";
          payload.quarter = "";
          payload.yearselection = "L3";
          payload.year = valueData.year;
          payload.fromDate = valueData.fromDate ? valueData.fromDate : "";
          payload.toDate = valueData.toDate ? valueData.toDate : "";
        }
        console.log(payload);
        onSubmit(payload);
      }
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setHoveredData(false);
      }
    };

    // Add both mouse and touch event listeners
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, []);

  const epochValue = (date: Date, type: string) => {
    const firstDayOfMonth = date.getTime();
    const utcDate = new Date(
      Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()),
    );
    const utcEpoch = utcDate.getTime();

    if (type === "fromDate") {
      setFDate(utcEpoch);
      if (tDate && utcEpoch > tDate) {
        setDisableButton(true);
        toast.error(
          intl.formatMessage({
            id: "From date cannot be greater than To date",
          }),
        );
        return;
      } else {
        setDisableButton(false);
      }

      if (utcEpoch && tDate) {
        if (isWithinThreeYears(utcEpoch, tDate)) {
          setDisableButton(false);
        } else {
          toast.error(intl.formatMessage({ id: "Date range exceeds 3 years" }));
          setDisableButton(true);
        }
      }
      return firstDayOfMonth;
    }

    if (type === "toDate") {
      setTDate(utcEpoch);
      const lastMillisecondOfMonth = new Date(
        Date.UTC(date.getFullYear(), date.getMonth() + 1, 1) - 1,
      ).getTime();

      if (fDate && utcEpoch < fDate) {
        setDisableButton(true);
        toast.error(
          intl.formatMessage({ id: "To date cannot be less than From date" }),
        );
        return;
      } else {
        setDisableButton(false);
      }

      if (fDate && utcEpoch) {
        if (isWithinThreeYears(fDate, utcEpoch)) {
          setDisableButton(false);
        } else {
          toast.error(intl.formatMessage({ id: "Date range exceeds 3 years" }));
          setDisableButton(true);
        }
      }
      return lastMillisecondOfMonth;
    }
  };

  const handleDefaultCheckboxChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    setIsDefaultChecked(e.target.checked);
    if (!filterContest?.period && e?.target?.checked == true) {
      try {
        const payload: Payload = {
          filterData: {
            Preferences: [
              {
                Type: "Dashboard Filter",
                Title: tittle,
                period: formik.values.period,
                year: formik.values.year,
                fromDate: formik.values.fromDate
                  ? formik.values.fromDate
                  : null,
                toDate: formik.values.toDate ? formik.values.toDate : null,
              },
            ],
          },
          userId: currentUser.userId,
        };

        const response: any = await mutationPost.mutateAsync(payload);
        if (response) {
          const preferenceItem = response?.data.find((ele) => {
            return ele.entityName === tittle;
          });

          if (preferenceItem) {
            setStatePrefrance(preferenceItem);
            const valueData = JSON.parse(preferenceItem.value);
            setFilterContest(valueData);
            if (valueData.period) {
              setIsDefaultChecked(true);
            }

            formik.setFieldValue("period", valueData.period);
            formik.setFieldValue("year", valueData.year);
          }
        }
      } catch (error) {
        console.error("Failed to filter Save:", error);
      }
    } else if (e?.target?.checked == false) {
      try {
        const payload: { userId: number; id: number } = {
          userId: currentUser.userId,
          id: StatePrefrance.id,
        };

        await mutationDeleteFilter.mutateAsync(payload);
        setFilterContest({});
        setStatePrefrance({});
        toast.success(
          intl.formatMessage({
            id: "Default filter setting removed",
          }),
        );
      } catch (error) {
        console.error("Failed to delete filter:", error);
      }
    }
  };

  return (
    <div className="position-relative" ref={menuRef}>
      {/* Confirmation Modal */}
      <Modal show={showConfirmationModal} onHide={handleCancelUpdate} centered>
        <Modal.Header closeButton>
          <Modal.Title>
            {intl.formatMessage({
              id: "Confirm Filter Update",
            })}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {intl.formatMessage({
            id: "You're about to update your default filter settings. Do you want to proceed?",
          })}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCancelUpdate}>
            {intl.formatMessage({
              id: "Cancel",
            })}
          </Button>
          <Button variant="primary" onClick={handleConfirmUpdate}>
            {intl.formatMessage({
              id: "Update",
            })}
          </Button>
        </Modal.Footer>
      </Modal>

      <div
        className="px-2 ps-4 cursor-pointer"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={handleFilterToggle}
        onTouchStart={handleFilterToggle}
        style={{
          // Add some touch-friendly styling
          WebkitTapHighlightColor: "transparent",
          userSelect: "none",
        }}
      >
        <div
          className="rounded"
          // style={{
          //   background: "#F0F6FF",
          // }}
        >
          {/* <FaFilter style={{ opacity: 1, color: "#A1A5B7" }} size={14} /> */}
          <img src={DashboardFilterIcon} alt="" className="" height={32} />
        </div>

        {hoverdata && (
          <FormikProvider value={formik}>
            <Form onClick={(e) => e.stopPropagation()}>
              <div
                className={`menu menu-sub menu-sub-dropdown w-250px w-md-300px shadow-sm ${filterClass || ""}`}
                style={{
                  position: "absolute",
                  top: "calc(100% + 1px)",
                  right: 0,
                  zIndex: 9999,
                  background: "#fff",
                  borderRadius: "8px",
                  border: "1px solid #e4e6ef",
                  display: "block",
                  ...filterContainerStyle,
                }}
              >
                <div className="px-7 py-5">
                  <div className="fs-4 text-dark fw-bold">
                    {intl.formatMessage({ id: "Filter Options" })}
                  </div>
                </div>
                <div className="separator border-gray-200"></div>
                <div className="px-7 py-5">
                  <div>
                    <div className="mb-6 w-100">
                      <FormikSelect
                        name="period"
                        label=""
                        options={
                          !monthAllow && monthlySelect
                            ? [
                                {
                                  title: intl.formatMessage({ id: "Monthly" }),
                                  value: "M",
                                },
                              ]
                            : CEO_PLEDGE
                              ? [
                                  {
                                    title: intl.formatMessage({ id: "Yearly" }),
                                    value: "Y",
                                  },
                                ]
                              : [
                                  {
                                    title: intl.formatMessage({
                                      id: "Monthly",
                                    }),
                                    value: "M",
                                  },
                                  {
                                    title: intl.formatMessage({
                                      id: "Quarterly",
                                    }),
                                    value: "Q",
                                  },
                                  {
                                    title: intl.formatMessage({ id: "Yearly" }),
                                    value: "Y",
                                  },
                                  {
                                    title: intl.formatMessage({ id: "Custom" }),
                                    value: "C",
                                  },
                                ]
                        }
                        className="h-40px"
                        disabled={
                          disabledFields?.includes("period") || allowYearOnly
                        }
                      />
                    </div>

                    {formik.values.period === "C" && (
                      <>
                        <div className="text-muted small mb-6">
                          {intl.formatMessage({
                            id: "Monthly data will be displayed for the selected date range",
                          })}
                        </div>
                        <div className="mb-4 filter-container">
                          <Field
                            onChange={(date: any) => {
                              const [year, month, day] = date
                                .split("-")
                                .map(Number);
                              const utcDate = new Date(
                                Date.UTC(year, month - 1, 1),
                              );
                              formik.setFieldValue(
                                "fromDate",
                                epochValue(utcDate, "fromDate"),
                              );
                            }}
                            label=""
                            type="date"
                            id="fromDate"
                            name="fromDate"
                            className="form-control p-2 rounded my-1 bg-light1 border-0"
                            as={CustomDateInput}
                          />
                        </div>
                        <div className="mb-6">
                          <Field
                            onChange={(date) => {
                              if (date) {
                                const utcDate = new Date(date);
                                formik.setFieldValue(
                                  "toDate",
                                  epochValue(utcDate, "toDate"),
                                );
                              } else {
                                formik.setFieldValue("toDate", "");
                              }
                            }}
                            label=""
                            id="toDate"
                            name="toDate"
                            className="form-control p-2 rounded my-1 bg-light1 border-0"
                            as={CustomDateInput}
                          />
                        </div>
                      </>
                    )}

                    {formik.values.period !== "C" && (
                      <div className="mb-6">
                        <FormikYearPicker
                          name="year"
                          disabled={
                            disabledFields?.includes("year") || monthAllow
                          }
                        />
                      </div>
                    )}
                  </div>

                  <div className="mb-6 mx-1 d-flex  justify-content-start gap-2">
                    <input
                      type="checkbox"
                      id="defaultCheckbox"
                      checked={isDefaultChecked}
                      onChange={handleDefaultCheckboxChange}
                      className="  rounded  form-check form-switch form-check-custom form-check-solid"
                      style={{
                        width: "18px",
                        height: "18px",
                        cursor: "pointer",
                      }}
                    />
                    <div
                      style={{
                        color: "#99A1B7",
                        fontWeight: 550,
                        fontSize: "15px",
                        fontFamily: "Inter, Helvetica, sans-serif",
                        margin: "0px 3.25px",
                        cursor: "pointer",
                        userSelect: "none",
                      }}
                    >
                      {intl.formatMessage({ id: "Set As Default" })}
                    </div>
                  </div>

                  <div className="d-flex justify-content-end">
                    <button
                      type="reset"
                      className="btn btn-sm btn-light btn-active-light-primary me-2"
                      onClick={() => {
                        formik.resetForm();
                        setHoveredData(false);
                      }}
                    >
                      {intl.formatMessage({ id: "Reset" })}
                    </button>
                    <button
                      type="submit"
                      className="btn btn-sm btn-primary"
                      disabled={
                        formik.values.period == "C" &&
                        (!formik.values.fromDate || !formik.values.toDate)
                      }
                    >
                      {intl.formatMessage({ id: "Apply" })}
                    </button>
                  </div>
                </div>
              </div>
            </Form>
          </FormikProvider>
        )}
      </div>
    </div>
  );
};

export const CustomDateInput = ({ label, value, onChange, ...props }) => {
  let fromDate = props.name == "toDate" ? value && value - 270720999 : value;

  const [dateValue, setDateValue] = useState(fromDate);
  const datePickerRef: any = useRef(null);

  const handleDateChange = (date) => {
    setDateValue(date);
    onChange(date ? formatDateToYYYYMMDD(date) : "");
  };

  const handleCalendarIconClick = () => {
    if (datePickerRef.current) {
      datePickerRef.current.setOpen(true);
    }
  };
  return (
    <div className="position-relative col-12 mb-3">
      <div className="d-flex align-items-center position-relative border rounded">
        {label && (
          <div
            className="position-absolute top-50 start-0 translate-middle-y ps-1 text-muted text-dark"
            style={{
              pointerEvents: "none",
              zIndex: 1,
              fontFamily: "Arial, sans-serif",
              fontSize: "14px",
              color: "#6c757d",
            }}
          >
            {label}
          </div>
        )}
        <DatePicker
          ref={datePickerRef}
          selected={dateValue || null}
          onChange={handleDateChange}
          dateFormat="MMM/yyyy"
          showMonthYearPicker
          showPopperArrow={false}
          placeholderText={`${props.id == "fromDate" ? "     From" : "To"}: MM/YYYY`}
          className="h-40px text-center ps-12 fs-2 redborder"
          maxDate={new Date("12/31/2100")}
          minDate={new Date("01/01/1970")}
          onKeyDown={(e) => e.preventDefault()}
          {...props}
        />
        <div
          className="position-absolute end-0 top-50 translate-middle-y pe-2"
          style={{ cursor: "pointer" }}
          onClick={handleCalendarIconClick}
        >
          <MdOutlineCalendarMonth className="fs-1 text-black-50" />
        </div>
      </div>
    </div>
  );
};

const FormikYearPicker = ({
  name,
  disabled,
}: {
  name: string;
  disabled?: boolean;
}) => {
  const { setFieldValue } = useFormikContext<any>();
  const [field] = useField(name);

  // Create a date in UTC to avoid timezone issues
  const selectedYear = field.value
    ? new Date(Date.UTC(field.value, 11, 1))
    : null;
  return (
    <DatePicker
      selected={selectedYear}
      onChange={(date: Date) => {
        if (date) {
          // Get the year from the UTC date to avoid timezone issues
          const year = date.getUTCFullYear();
          setFieldValue(name, year);
        }
      }}
      showYearPicker
      dateFormat="yyyy"
      className="form-control w-250px"
      placeholderText="Enter Year"
      disabled={disabled}
      // Ensure the year is parsed correctly when typing
    />
  );
};
