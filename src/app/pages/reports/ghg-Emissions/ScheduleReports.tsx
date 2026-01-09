import toast from "react-hot-toast";
import { Button, Modal, OverlayTrigger, Tooltip } from "react-bootstrap";
import {
  ErrorMessage,
  Field,
  Form as FormikForm,
  FormikProvider,
  useFormik,
} from "formik";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { setHours, setMinutes } from "date-fns";
import "./index.css";
import { useMemo, useState } from "react";
import { useAuth } from "@/app/modules/auth";
import { IoMdTime } from "react-icons/io";
import { LuCalendarClock } from "react-icons/lu";
import { FaPlus, FaMinus } from "react-icons/fa";
import Loaders from "@/app/components/loader/Loaders";
import * as z from "zod";
import { KTCard } from "@/_metronic/helpers";
import { PageTitle } from "@/_metronic/layout/core";
import { useLocation } from "react-router-dom";
import { useGetAllUsers } from "@/app/api/user-management/api";
import { useAddScheduleReport } from "../api/boldReportApi";
import { useIntl } from "react-intl";
const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri"];

const MONTHS = [
  "January",
  "Feburary",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const breadcrumbs = [
  {
    title: "Reports List",
    path: "/reports",
    isSeparator: false,
    isActive: false,
  },
];
const ScheduleReports = (props) => {
  const intl = useIntl();
  const { showModal, handleCloseModal, boldReportList } = props;
  const [ScheduleType, setSelectType] = useState<string>("Hourly");
  const [startDate, setStartDate] = useState<Date | null>(
    setHours(setMinutes(new Date(), 30), 16),
  );
  const [selectedCategoryReport, setSelectedCatReport] =
    useState<ReportData[]>();
  const [startRecurs, setRecurs] = useState<Date | null>(new Date());
  const [endDate, setEndDate] = useState<Date | null>(
    setHours(setMinutes(new Date(), 30), 16),
  );
  const { currentUser, setIsloader } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { state } = useLocation();
  const {
    data: users,
    isLoading,
    isError,
  } = useGetAllUsers(currentUser?.tenantId);
  const { mutateAsync: scheduleReports } = useAddScheduleReport();
  const CategoryList = useMemo(() => {
    if (!boldReportList) {
      return [];
    }
    const uniqueCategories = new Set();
    const cat = boldReportList.filter((el: ReportData) => {
      const isDuplicate = uniqueCategories.has(el.CategoryName);
      uniqueCategories.add(el.CategoryName);
      return !isDuplicate;
    });
    return cat;
  }, [boldReportList]);
  const validationSchema = z.object({
    UserList: z.string().min(1, { message: "User is required" }),
    Name: z.string().min(1, "Name is required"),
    ItemId: z.string().min(1, "Select reports"),
    ExportType: z.string().min(1, "Select export type"),
    ScheduleType: z.string().min(1, "Select schedule type"),
  });

  const formik = useFormik<Schedule>({
    initialValues: {
      ends: "never",
      CategoryName: state && (state as any).CategoryName,
      Name: "",
      Description: "",
      ItemType: "Reports",
      ItemId: state && (state as any).Id,
      ExportType: "",
      StartTime: startRecurs,
      NeverEnd: true,
      EndAfterOccurrence: 1,
      EndDate: "",
      UserList: "",
      GroupList: "",
      ExternalRecipientsList: "",
      ScheduleType: "Hourly",
      HourlySchedule: {
        ScheduleInterval: "",
      },
      DailySchedule: {
        RecurrenceType: "EveryNdays",
        EveryNdays: 1,
        EveryWeekday: true,
      },
      WeeklySchedule: {
        RecurrenceWeeks: 1,
        RecurrenceDays: ["Monday"],
      },
      MonthlySchedule: {
        RecurrenceType: "DayRecurrence",
        DayRecurrence: {
          DayInterval: 1,
          MonthInterval: 1,
        },
        CustomRecurrence: {
          WeekOfMonth: "first",
          DayOfWeek: "Sunday",
          MonthInterval: 1,
        },
      },
      YearlySchedule: {
        YearInterval: 1,
        RecurrenceType: "MonthRecurrence",
        MonthRecurrence: {
          MonthOfYear: "January",
          DayOfMonth: 1,
        },
        CustomRecurrence: {
          WeekOfMonth: "first",
          DayOfWeek: "Sunday",
          MonthOfYear: "January",
        },
      },
      Enabled: true,
      ReportParameter: [
        {
          Name: "",
          Values: [],
        },
      ],
    },
    validate: async (values: Record<string, any>) => {
      try {
        validationSchema.parse({
          ...values,
        });
      } catch (e) {
        if (e instanceof z.ZodError) {
          return e.formErrors.fieldErrors;
        }
      }
    },
    onSubmit: async (values, formikHelpers) => {
      let payload;
      payload = {
        Name: values.Name,
        Description: values.Description,
        ItemType: values.ItemType,
        ItemId: values.ItemId,
        ExportType: values.ExportType,
        StartTime: values.StartTime,
        NeverEnd: values.NeverEnd,
        EndAfterOccurrence: values.EndAfterOccurrence,
        EndDate: values.EndDate,
        ExternalRecipientsList: [
          values.ExternalRecipientsList,
          values.UserList,
        ],
        ScheduleType: values.ScheduleType,
        // GroupList:[+values.GroupList],
        // UserList: [values.UserList],
        Enabled: values.Enabled,
      };
      if (values.ScheduleType === "Hourly") {
        let date;
        if (!+values.HourlySchedule.ScheduleInterval) {
          date = new Date();
        } else {
          date = new Date(values.HourlySchedule.ScheduleInterval);
        }
        // console.log(
        //   "date",
        //   date,
        //   `${date.getHours()}:${date.getMinutes().toString().padStart(2, '0')}`
        // );
        values.HourlySchedule.ScheduleInterval = `${date.getHours()}:${date.getMinutes().toString().padStart(2, "0")}`;
        payload.HourlySchedule = values.HourlySchedule;
      } else if (values.ScheduleType === "Daily") {
        payload.DailySchedule = values.DailySchedule;
      } else if (values.ScheduleType === "Weekly") {
        payload.WeeklySchedule = values.WeeklySchedule;
      } else if (values.ScheduleType === "Monthly") {
        if (values.MonthlySchedule.RecurrenceType === "DayRecurrence") {
          payload.MonthlySchedule = { ...values.MonthlySchedule };
          delete payload.MonthlySchedule.CustomRecurrence;
        } else if (
          values.MonthlySchedule.RecurrenceType === "CustomRecurrence"
        ) {
          payload.MonthlySchedule = { ...values.MonthlySchedule };
          delete payload.MonthlySchedule.DayRecurrence;
        }
      } else if (values.ScheduleType === "Yearly") {
        payload.YearlySchedule = values.YearlySchedule;
      }
      try {
        setIsSubmitting(true);
        setIsloader(true);
        const res = await scheduleReports(payload);
        console.log(res);
        toast.success(
          intl.formatMessage({ id: "Reports scheduled successfully" }),
        );
        formik.resetForm();
        setIsSubmitting(false);
      } catch (error) {
        console.log(error);
        setIsSubmitting(false);
      }
      setIsloader(false);
    },
  });

  const handleCheckboxChange = (day: string) => {
    const newRecurrenceDays =
      formik.values.WeeklySchedule.RecurrenceDays.includes(day)
        ? formik.values.WeeklySchedule.RecurrenceDays.filter((d) => d !== day)
        : [...formik.values.WeeklySchedule.RecurrenceDays, day];

    formik.setFieldValue("WeeklySchedule.RecurrenceDays", newRecurrenceDays);
  };
  const handleIncrement = (
    event: React.MouseEvent<HTMLButtonElement>,
    name: string,
    value: number,
  ) => {
    event.preventDefault();
    formik.setFieldValue(name, value + 1);
  };

  const handleDecrement = (
    event: React.MouseEvent<HTMLButtonElement>,
    name: string,
    value: any,
  ) => {
    event.preventDefault();
    formik.setFieldValue(name, Math.max(value - 1, 1));
  };
  const handleEndsChange = (value: string) => {
    formik.setFieldValue("ends", value);
    if (value === "never") {
      formik.setFieldValue("NeverEnd", true);
      formik.setFieldValue("EndAfterOccurrence", 0);
      formik.setFieldValue("EndDate", "");
    } else if (value === "after") {
      formik.setFieldValue("NeverEnd", false);
      formik.setFieldValue("EndDate", "");
    } else if (value === "on") {
      formik.setFieldValue("NeverEnd", false);
      formik.setFieldValue("EndAfterOccurrence", 0);
    }
  };
  const selectCategory = (event) => {
    const report = boldReportList.filter(
      (el: ReportData) => el.CategoryName === event.target.value,
    );
    setSelectedCatReport(report);
  };
  const handleScheduleType = (event) => {
    setSelectType(event.target.value);
  };
  return (
    <>
      <KTCard className=" p-10">
        <PageTitle breadcrumbs={breadcrumbs}>
          {intl.formatMessage({ id: "Create Schedule" })}
        </PageTitle>
        <FormikProvider value={formik}>
          <FormikForm autoComplete="off">
            <div className="container">
              <div className="row">
                {/*---------------------- First Column -----------------------------*/}

                <div className="col-lg-6 col-12">
                  <div className="form-group d-flex align-items-center mt-1">
                    <div className="label-col">
                      <label htmlFor="Category">
                        {intl.formatMessage({ id: "Category" })}
                        <span className="text-danger">*</span>
                      </label>
                    </div>
                    <div className=" input-col">
                      <Field
                        name="Category"
                        as="select"
                        className="form-control custom-select p-2 border rounded border-secondary w-100 solid-input"
                        value={state && (state as any)?.CategoryName}
                      >
                        <option value={state && (state as any)?.CategoryName}>
                          {state && (state as any)?.CategoryName}
                        </option>
                      </Field>
                      <div className="text-danger flex-end">
                        <ErrorMessage name="Category" />
                      </div>
                    </div>
                  </div>
                  <div className="form-group d-flex align-items-center mt-5">
                    <div className="label-col">
                      <label htmlFor="ItemId">
                        {intl.formatMessage({ id: "Report" })}
                        <span className="text-danger">*</span>
                      </label>
                    </div>
                    <div className="input-col">
                      <Field
                        name="ItemId"
                        as="select"
                        className="form-control custom-select p-2 border rounded border-secondary w-100 solid-input"
                      >
                        <option value={(state as any)?.Id}>
                          {(state as any)?.Name}
                        </option>
                        {/* {selectedCategoryReport &&
                          selectedCategoryReport.map((el: ReportData) => (
                            <option value={el.Id}>{el.Name}</option>
                          ))} */}
                      </Field>
                      <div className="text-danger flex-end">
                        <ErrorMessage name="ItemId" />
                      </div>
                    </div>
                  </div>
                  <div className="form-group d-flex align-items-center mt-5">
                    <div className="label-col">
                      <label htmlFor="Name">
                        {intl.formatMessage({ id: "Schedule Name" })}
                        <span className="text-danger">*</span>
                      </label>
                    </div>
                    <div className="input-col">
                      <Field
                        name="Name"
                        type="text"
                        className="form-control custom-select p-2 border rounded border-secondary w-100 solid-input"
                      ></Field>
                      <div className="text-danger flex-end">
                        <ErrorMessage name="Name" />
                      </div>
                    </div>
                  </div>
                  <div className="form-group d-flex align-items-center mt-5">
                    <div className="label-col">
                      <label htmlFor="ExportType">
                        {intl.formatMessage({ id: "Export Type" })}
                        <span className="text-danger">*</span>
                      </label>
                    </div>
                    <div className="input-col">
                      <Field
                        name="ExportType"
                        as="select"
                        className="form-control custom-select p-2 border rounded border-secondary w-100 solid-input"
                      >
                        <option value="">Select Export Type</option>
                        <option value="Excel">Excel </option>
                        <option value="Html">Html</option>
                        <option value="Pdf">Pdf</option>
                        <option value="Word">Word</option>
                        <option value="PPT">PPT</option>
                        <option value="CSV">CSV</option>
                        <option value="XML">XML</option>
                      </Field>
                      <div className="text-danger flex-end">
                        <ErrorMessage name="ExportType" />
                      </div>
                    </div>
                  </div>
                  <div className="form-group d-flex align-items-center mt-5">
                    <div className="label-col">
                      <label htmlFor="ScheduleType">
                        {intl.formatMessage({ id: "Type" })}
                        <span className="text-danger">*</span>
                      </label>
                    </div>
                    <div className="input-col">
                      <Field
                        name="ScheduleType"
                        as="select"
                        className="form-control custom-select p-2 border rounded border-secondary w-100 solid-input"
                        onChange={(event) => {
                          handleScheduleType(event);
                          formik.setFieldValue(
                            "ScheduleType",
                            event.target.value,
                          );
                        }}
                      >
                        <option value="Hourly">Hourly </option>
                        <option value="Daily">Daily</option>
                        <option value="Weekly">Weekly</option>
                        <option value="Monthly">Monthly</option>
                        <option value="Yearly">Yearly</option>
                      </Field>
                      <div className="text-danger flex-end">
                        <ErrorMessage name="ScheduleType" />
                      </div>
                    </div>
                  </div>
                  <div className="form-group d-flex align-items-start mt-5">
                    <div className="label-col mt-5">
                      <label htmlFor="StartTime">
                        {intl.formatMessage({ id: "Recurs" })}
                      </label>
                    </div>
                    <div className="input-col">
                      {ScheduleType === "Hourly" && (
                        <div className="d-flex">
                          <DatePicker
                            selected={startRecurs}
                            onChange={(date) => {
                              formik.setFieldValue(
                                "HourlySchedule.ScheduleInterval",
                                date,
                              );
                            }}
                            // showTimeSelect
                            showTimeSelectOnly
                            timeIntervals={15}
                            timeCaption="Time"
                            dateFormat="h:mm"
                            className="form-control custom-select p-2 border rounded-0 border-secondary w-100 solid-input"
                          />
                          <div className="input-group-append">
                            <span className="input-group-text bg-alert border-left-0 rounded-0 bg-primary text-white">
                              <IoMdTime />
                            </span>
                          </div>
                        </div>
                      )}
                      {ScheduleType === "Daily" && (
                        <div>
                          <div className="d-flex align-items-center justify-content-between py-2 w-100">
                            <div className="d-flex align-items-center">
                              <Field
                                name="DailySchedule.RecurrenceType"
                                type="radio"
                                value="EveryNdays"
                                className=""
                                onChange={(event) => {
                                  formik.setFieldValue(
                                    "DailySchedule.RecurrenceType",
                                    event.target.value,
                                  );
                                  formik.setFieldValue(
                                    "DailySchedule.EveryWeekday",
                                    false,
                                  );
                                }}
                              ></Field>
                              <div className="ps-2">
                                {intl.formatMessage({ id: "Every" })}
                              </div>
                            </div>
                            <div className="d-flex align-items-center">
                              <Field
                                name="DailySchedule.RecurrenceType"
                                type="radio"
                                className=""
                                value="EveryWeekday"
                                onChange={(event) => {
                                  formik.setFieldValue(
                                    "DailySchedule.RecurrenceType",
                                    event.target.value,
                                  );
                                  formik.setFieldValue(
                                    "DailySchedule.EveryWeekday",
                                    true,
                                  );
                                }}
                              ></Field>
                              <p className="mb-0 ps-2 w-100">
                                {intl.formatMessage({ id: "All Weekdays" })}
                              </p>
                            </div>
                          </div>
                          {formik.values.DailySchedule.RecurrenceType ===
                            "EveryNdays" && (
                            <div className="d-flex align-items-center py-2">
                              <div className="input-group">
                                <Field
                                  name="DailySchedule.EveryNdays"
                                  type="number"
                                  className="form-control custom-number border-right-0 rounded py-2 solid-input"
                                ></Field>
                                <div className="input-group-append">
                                  <button
                                    className="btn btn-primary border-left-0 rounded-0 btn-gap p-2"
                                    onClick={(event) =>
                                      handleDecrement(
                                        event,
                                        "DailySchedule.EveryNdays",
                                        formik.values.DailySchedule.EveryNdays,
                                      )
                                    }
                                    type="button"
                                  >
                                    <FaMinus />
                                  </button>
                                  <button
                                    className="btn btn-primary border-right-0 rounded-0 btn-gap p-2"
                                    onClick={(event) =>
                                      handleIncrement(
                                        event,
                                        "DailySchedule.EveryNdays",
                                        formik.values.DailySchedule.EveryNdays,
                                      )
                                    }
                                    type="button"
                                  >
                                    <FaPlus />
                                  </button>
                                </div>
                              </div>
                              <span className="m-1">Day(s)</span>
                            </div>
                          )}
                          {formik.values.DailySchedule.RecurrenceType ===
                            "EveryWeekday" && (
                            <div className="">
                              <div className="d-flex flex-wrap ">
                                {weekdays.map((day) => (
                                  <div key={day} className="form-check  m-2">
                                    <input
                                      type="checkbox"
                                      id={`checkbox-${day}`}
                                      className="form-check-input small-checkbox"
                                      checked
                                      disabled
                                      width={3}
                                      height={3}
                                    />
                                    <label
                                      className="form-check-label"
                                      htmlFor={`checkbox-${day}`}
                                    >
                                      {day}
                                    </label>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                      {ScheduleType === "Weekly" && (
                        <div>
                          <div className="d-flex align-items-center py-2">
                            <span className="m-1">
                              {intl.formatMessage({ id: "Every" })}
                            </span>
                            <div className="input-group">
                              <Field
                                name="WeeklySchedule.RecurrenceWeeks"
                                type="number"
                                className="form-control custom-number border-right-0 rounded py-2 solid-input"
                              ></Field>
                              <div className="input-group-append">
                                <button
                                  className="btn btn-primary border-left-0 rounded-0 btn-gap p-2"
                                  onClick={(event) =>
                                    handleDecrement(
                                      event,
                                      "WeeklySchedule.RecurrenceWeeks",
                                      formik.values.WeeklySchedule
                                        .RecurrenceWeeks,
                                    )
                                  }
                                  type="button"
                                >
                                  <FaMinus />
                                </button>
                                <button
                                  className="btn btn-primary border-right-0 rounded-0 btn-gap p-2"
                                  onClick={(event) =>
                                    handleIncrement(
                                      event,
                                      "WeeklySchedule.RecurrenceWeeks",
                                      formik.values.WeeklySchedule
                                        .RecurrenceWeeks,
                                    )
                                  }
                                  type="button"
                                >
                                  <FaPlus />
                                </button>
                              </div>
                            </div>
                            <span className="m-1">
                              {intl.formatMessage({ id: "Weeks" })}
                            </span>
                          </div>
                          <div className="d-flex gap-2 flex-wrap">
                            {[
                              "Sunday",
                              "Monday",
                              "Tuesday",
                              "Wednesday",
                              "Thursday",
                              "Friday",
                              "Saturday",
                            ].map((day) => (
                              <div
                                key={day}
                                className="d-flex align-item-center"
                              >
                                <input
                                  type="checkbox"
                                  name={day}
                                  checked={formik.values.WeeklySchedule.RecurrenceDays.includes(
                                    day,
                                  )}
                                  onChange={() => handleCheckboxChange(day)}
                                  className=""
                                />
                                <label className="p-2" htmlFor={day}>
                                  {day.slice(0, 3)}
                                </label>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      {ScheduleType === "Monthly" && (
                        <div>
                          <div className="d-flex align-items-center justify-content-between py-2 w-100">
                            <div className="d-flex align-items-center justify-content-around">
                              <Field
                                name="MonthlySchedule.RecurrenceType"
                                type="radio"
                                className=""
                                value="DayRecurrence"
                                onChange={(event) => {
                                  formik.setFieldValue(
                                    "MonthlySchedule.RecurrenceType",
                                    event.target.value,
                                  );
                                  formik.setFieldValue(
                                    "MonthlySchedule.EveryWeekday",
                                    false,
                                  );
                                }}
                              ></Field>
                              <p className="ps-2 fs-8 mb-0">
                                {intl.formatMessage({ id: "Day of Month" })}
                              </p>
                            </div>
                            <div className="d-flex align-items-center">
                              <Field
                                name="MonthlySchedule.RecurrenceType"
                                type="radio"
                                className=""
                                value="CustomRecurrence"
                                onChange={(event) => {
                                  formik.setFieldValue(
                                    "MonthlySchedule.RecurrenceType",
                                    event.target.value,
                                  );
                                  formik.setFieldValue(
                                    "MonthlySchedule.EveryWeekday",
                                    false,
                                  );
                                }}
                              ></Field>

                              <p className="ps-2 fs-8 mb-0">
                                {intl.formatMessage({
                                  id: "Weekdays of Month",
                                })}
                              </p>
                            </div>
                          </div>
                          {formik.values.MonthlySchedule.RecurrenceType ===
                            "DayRecurrence" && (
                            <div>
                              <div className="d-flex align-items-center py-2">
                                <div className="input-group">
                                  <Field
                                    name="MonthlySchedule.DayRecurrence.DayInterval"
                                    type="number"
                                    className="form-control custom-number border-right-0 rounded py-2 solid-input"
                                  ></Field>
                                  <div className="input-group-append">
                                    <button
                                      className="btn btn-primary border-left-0 rounded-0 btn-gap p-2"
                                      onClick={(event) =>
                                        handleDecrement(
                                          event,
                                          "MonthlySchedule.DayRecurrence.DayInterval",
                                          formik.values.MonthlySchedule
                                            .DayRecurrence.DayInterval,
                                        )
                                      }
                                      type="button"
                                    >
                                      <FaMinus />
                                    </button>
                                    <button
                                      className="btn btn-primary border-right-0 rounded-0 btn-gap p-2"
                                      onClick={(event) =>
                                        handleIncrement(
                                          event,
                                          "MonthlySchedule.DayRecurrence.DayInterval",
                                          formik.values.MonthlySchedule
                                            .DayRecurrence.DayInterval,
                                        )
                                      }
                                      type="button"
                                    >
                                      <FaPlus />
                                    </button>
                                  </div>
                                </div>
                                <span className="m-1">Day(s)</span>
                              </div>
                              <span className="m-1">
                                {intl.formatMessage({ id: "of every" })}
                              </span>
                              <div className="d-flex align-items-center py-2">
                                <div className="input-group">
                                  <Field
                                    name="MonthlySchedule.DayRecurrence.MonthInterval"
                                    type="number"
                                    className="form-control custom-number border-right-0 rounded py-2 solid-input"
                                  ></Field>
                                  <div className="input-group-append">
                                    <button
                                      className="btn btn-primary border-left-0 rounded-0 btn-gap p-2"
                                      onClick={(event) =>
                                        handleDecrement(
                                          event,
                                          "MonthlySchedule.DayRecurrence.MonthInterval",
                                          formik.values.MonthlySchedule
                                            .DayRecurrence.MonthInterval,
                                        )
                                      }
                                      type="button"
                                    >
                                      <FaMinus />
                                    </button>
                                    <button
                                      className="btn btn-primary border-right-0 rounded-0 btn-gap p-2"
                                      onClick={(event) =>
                                        handleIncrement(
                                          event,
                                          "MonthlySchedule.DayRecurrence.MonthInterval",
                                          formik.values.MonthlySchedule
                                            .DayRecurrence.MonthInterval,
                                        )
                                      }
                                      type="button"
                                    >
                                      <FaPlus />
                                    </button>
                                  </div>
                                </div>
                                <span className="m-1">
                                  {intl.formatMessage({ id: "Month(s)" })}
                                </span>
                              </div>
                            </div>
                          )}

                          {formik.values.MonthlySchedule.RecurrenceType ===
                            "CustomRecurrence" && (
                            <div>
                              <div>
                                <span className="m-1">
                                  {intl.formatMessage({ id: "On Every" })}
                                </span>
                              </div>
                              <div className="d-flex align-items-center py-2 gap-2">
                                <Field
                                  name="MonthlySchedule.CustomRecurrence.WeekOfMonth"
                                  as="select"
                                  className="form-control custom-select py-2 border rounded border-secondary w-100 solid-input"
                                >
                                  <option value="">Select Week </option>
                                  <option value="first">First </option>
                                  <option value="second">Second</option>
                                  <option value="third">Third</option>
                                  <option value="fourth">Fourth</option>
                                  <option value="last">Last</option>
                                </Field>
                                <Field
                                  name="MonthlySchedule.CustomRecurrence.DayOfWeek"
                                  as="select"
                                  className="form-control custom-select py-2 border rounded border-secondary w-100 solid-input"
                                >
                                  {" "}
                                  <option value="">Select Day </option>
                                  <option value="day">Day </option>
                                  <option value="weekday">Weekday</option>
                                  <option value="weekendday">Weekendday</option>
                                  <option value="Sunday">Sunday</option>
                                  <option value="Tuesday">Tuesday</option>
                                  <option value="Wednesday">Wednesday</option>
                                  <option value="Thursday">Thursday</option>
                                  <option value="Friday">Friday</option>
                                  <option value="Saturday">Saturday</option>
                                </Field>
                              </div>
                              <span className="m-1">
                                {intl.formatMessage({ id: "Of Every" })}
                              </span>
                              <div className="d-flex align-items-center py-2">
                                <div className="input-group">
                                  <Field
                                    name="MonthlySchedule.CustomRecurrence.MonthInterval"
                                    type="number"
                                    className="form-control custom-number border-right-0 rounded py-2 solid-input"
                                  ></Field>
                                  <div className="input-group-append">
                                    <button
                                      className="btn btn-primary border-left-0 rounded-0 btn-gap p-2"
                                      onClick={(event) =>
                                        handleDecrement(
                                          event,
                                          "MonthlySchedule.CustomRecurrence.MonthInterval",
                                          formik.values.MonthlySchedule
                                            .CustomRecurrence.MonthInterval,
                                        )
                                      }
                                      type="button"
                                    >
                                      <FaMinus />
                                    </button>
                                    <button
                                      className="btn btn-primary border-right-0 rounded-0 btn-gap p-2"
                                      onClick={(event) =>
                                        handleIncrement(
                                          event,
                                          "MonthlySchedule.CustomRecurrence.MonthInterval",
                                          formik.values.MonthlySchedule
                                            .CustomRecurrence.MonthInterval,
                                        )
                                      }
                                      type="button"
                                    >
                                      <FaPlus />
                                    </button>
                                  </div>
                                </div>
                                <span className="m-1">Month(s)</span>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                      {ScheduleType === "Yearly" && (
                        <div>
                          <div className="d-flex align-items-center py-2">
                            <span className="m-1">
                              {intl.formatMessage({ id: "Every" })}
                            </span>
                            <div className="input-group">
                              <Field
                                name="YearlySchedule.YearInterval"
                                type="number"
                                className="form-control custom-number border-right-0 rounded py-2 solid-input"
                              ></Field>
                              <div className="input-group-append">
                                <button
                                  className="btn btn-primary border-left-0 rounded-0 btn-gap p-2"
                                  onClick={(event) =>
                                    handleDecrement(
                                      event,
                                      "YearlySchedule.YearInterval",
                                      formik.values.YearlySchedule.YearInterval,
                                    )
                                  }
                                  type="button"
                                >
                                  <FaMinus />
                                </button>
                                <button
                                  className="btn btn-primary border-right-0 rounded-0 btn-gap p-2"
                                  onClick={(event) =>
                                    handleIncrement(
                                      event,
                                      "YearlySchedule.YearInterval",
                                      formik.values.YearlySchedule.YearInterval,
                                    )
                                  }
                                  type="button"
                                >
                                  <FaPlus />
                                </button>
                              </div>
                            </div>
                            <span className="m-1">Year(s)</span>
                          </div>
                          <div className="d-flex align-items-center justify-content-between py-2 w-100">
                            <div className="d-flex align-items-center justify-content-between">
                              <Field
                                name="YearlySchedule.RecurrenceType"
                                type="radio"
                                className=""
                                value="MonthRecurrence"
                                onChange={(event) => {
                                  formik.setFieldValue(
                                    "YearlySchedule.RecurrenceType",
                                    event.target.value,
                                  );
                                  formik.setFieldValue(
                                    "YearlySchedule.CustomRecurrence",
                                    {
                                      WeekOfMonth: "",
                                      DayOfWeek: "",
                                      MonthOfYear: "",
                                    },
                                  );
                                }}
                              ></Field>
                              <p className="ps-2 fs-9 mb-0">
                                {intl.formatMessage({ id: "For the Month of" })}
                              </p>
                            </div>
                            <div className="d-flex align-items-center">
                              <Field
                                name="YearlySchedule.RecurrenceType"
                                type="radio"
                                className=""
                                value="CustomRecurrence"
                                onChange={(event) => {
                                  formik.setFieldValue(
                                    "YearlySchedule.RecurrenceType",
                                    event.target.value,
                                  );
                                  formik.setFieldValue(
                                    "YearlySchedule.MonthRecurrence",
                                    {
                                      MonthOfYear: "",
                                      DayOfMonth: 0,
                                    },
                                  );
                                }}
                              ></Field>
                              <p className="ps-2 fs-8 mb-0">
                                {intl.formatMessage({
                                  id: "For the Weekday of",
                                })}
                              </p>
                            </div>
                          </div>
                          {formik.values.YearlySchedule.RecurrenceType ===
                            "MonthRecurrence" && (
                            <div>
                              <div className="d-flex align-items-center py-2 gap-1">
                                <Field
                                  name="YearlySchedule.MonthRecurrence.MonthOfYear"
                                  as="select"
                                  className="form-control custom-select p-2 border rounded border-secondary w-100 solid-input"
                                >
                                  <option value="">
                                    {intl.formatMessage({ id: "Select Month" })}
                                  </option>
                                  {MONTHS.map((mon) => (
                                    <option value={mon}>{mon}</option>
                                  ))}
                                </Field>
                                <div className="input-group">
                                  <Field
                                    name="MonthlySchedule.DayRecurrence.DayInterval"
                                    type="number"
                                    className="form-control custom-number border-right-0 rounded py-2 solid-input"
                                  ></Field>
                                  <div className="input-group-append">
                                    <button
                                      className="btn btn-primary border-left-0 rounded-0 btn-gap p-2"
                                      onClick={(event) =>
                                        handleDecrement(
                                          event,
                                          "MonthlySchedule.DayRecurrence.DayInterval",
                                          formik.values.MonthlySchedule
                                            .DayRecurrence.DayInterval,
                                        )
                                      }
                                      type="button"
                                    >
                                      <FaMinus />
                                    </button>
                                    <button
                                      className="btn btn-primary border-right-0 rounded-0 btn-gap p-2"
                                      onClick={(event) =>
                                        handleIncrement(
                                          event,
                                          "MonthlySchedule.DayRecurrence.DayInterval",
                                          formik.values.MonthlySchedule
                                            .DayRecurrence.DayInterval,
                                        )
                                      }
                                      type="button"
                                    >
                                      <FaPlus />
                                    </button>
                                  </div>
                                </div>
                                <span className="m-1">Day(s)</span>
                              </div>
                              {/* <span className="m-1">of every</span>
                                <div className="d-flex align-items-center py-2">
                                  <div className="input-group">
                                    <Field
                                      name="MonthlySchedule.DayRecurrence.MonthInterval"
                                      type="number"
                                      className="form-control border-right-0 rounded py-2"
                                    ></Field>
                                    <div className="input-group-append">
                                      <button
                                        className="btn btn-primary border-left-0 rounded-0 btn-gap p-2"
                                        onClick={(event) =>
                                          handleDecrement(
                                            event,
                                            "MonthlySchedule.DayRecurrence.MonthInterval",
                                            formik.values.MonthlySchedule
                                              .DayRecurrence.MonthInterval
                                          )
                                        }
                                        type="button"
                                      >
                                        <FaMinus />
                                      </button>
                                      <button
                                        className="btn btn-primary border-right-0 rounded-0 btn-gap p-2"
                                        onClick={(event) =>
                                          handleIncrement(
                                            event,
                                            "MonthlySchedule.DayRecurrence.MonthInterval",
                                            formik.values.MonthlySchedule
                                              .DayRecurrence.MonthInterval
                                          )
                                        }
                                        type="button"
                                      >
                                        <FaPlus />
                                      </button>
                                    </div>
                                  </div>
                                  <span className="m-1">Month(s)</span>
                                </div> */}
                            </div>
                          )}
                          {formik.values.YearlySchedule.RecurrenceType ===
                            "CustomRecurrence" && (
                            <div>
                              <div className="d-flex align-items-center py-2">
                                <div className="input-group gap-2">
                                  <Field
                                    name="YearlySchedule.CustomRecurrence.WeekOfMonth"
                                    as="select"
                                    className="form-control custom-select p-2 px-5 border rounded border-secondary solid-input"
                                  >
                                    <option value="">Select Week </option>
                                    <option value="first">First </option>
                                    <option value="second">Second</option>
                                    <option value="third">Third</option>
                                    <option value="fourth">Fourth</option>
                                    <option value="last">Last</option>
                                  </Field>
                                  <Field
                                    name="YearlySchedule.CustomRecurrence.DayOfWeek"
                                    as="select"
                                    className="form-control custom-select p-2 px-5 border rounded border-secondary solid-input"
                                  >
                                    {" "}
                                    <option value="">Select Day </option>
                                    <option value="day">Day </option>
                                    <option value="weekday">Weekday</option>
                                    <option value="weekendday">
                                      Weekendday
                                    </option>
                                    <option value="Sunday">Sunday</option>
                                    <option value="Tuesday">Tuesday</option>
                                    <option value="Wednesday">Wednesday</option>
                                    <option value="Thursday">Thursday</option>
                                    <option value="Friday">Friday</option>
                                    <option value="Saturday">Saturday</option>
                                  </Field>
                                </div>
                              </div>

                              <div className="d-flex align-items-center py-2">
                                <div className="input-group">
                                  <Field
                                    name="YearlySchedule.CustomRecurrence.MonthOfYear"
                                    as="select"
                                    className="form-control custom-select p-2 border rounded border-secondary w-100 solid-input"
                                  >
                                    {MONTHS.map((month) => (
                                      <option value={month}>{month} </option>
                                    ))}
                                  </Field>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="form-group d-flex align-items-center mt-5">
                    <div className="label-col">
                      <label htmlFor="StartTime">
                        {intl.formatMessage({ id: "Starts on" })}
                      </label>
                    </div>
                    <div className="input-col">
                      <div className="d-flex">
                        <DatePicker
                          selected={startDate}
                          onChange={(date) => {
                            setStartDate(date);
                            formik.setFieldValue("StartTime", date);
                          }}
                          showTimeSelect
                          // excludeTimes={[
                          //   setHours(setMinutes(new Date(), 0), 17),
                          //   setHours(setMinutes(new Date(), 30), 18),
                          //   setHours(setMinutes(new Date(), 30), 19),
                          //   setHours(setMinutes(new Date(), 30), 17),
                          // ]}
                          className="form-control custom-select p-2 border rounded-0 border-secondary w-100 solid-input"
                          dateFormat="MM/d/yyyy   h:mm aa"
                          name="StartTime"
                        />
                        <div className="input-group-append">
                          <span className="input-group-text bg-alert bg-primary text-white rounded-0">
                            <LuCalendarClock />
                          </span>
                        </div>
                      </div>

                      <div className="text-danger flex-end">
                        <ErrorMessage name="StartTime" />
                      </div>
                    </div>
                  </div>
                  <div className="form-group d-flex align-items-start mt-5">
                    <div className="label-col mt-5">
                      <label htmlFor="ends" className="col-lg-4 col-sm-12">
                        {intl.formatMessage({ id: "Ends" })}
                        <span className="text-danger">*</span>
                      </label>
                    </div>
                    <div className="input-col">
                      <div className="d-flex">
                        <Field
                          name="ends"
                          type="radio"
                          value="never"
                          checked={formik.values.ends === "never"}
                          onChange={() => handleEndsChange("never")}
                          className=""
                        ></Field>
                        <span className="m-2">
                          {intl.formatMessage({ id: "Never" })}
                        </span>
                        <Field
                          name="ends"
                          type="radio"
                          value="after"
                          checked={formik.values.ends === "after"}
                          onChange={() => handleEndsChange("after")}
                          className=""
                        ></Field>
                        <span className="m-2">
                          {intl.formatMessage({ id: "After" })}
                        </span>
                        <Field
                          name="ends"
                          type="radio"
                          value="on"
                          checked={formik.values.ends === "on"}
                          onChange={() => handleEndsChange("on")}
                          className=""
                        ></Field>
                        <span className="m-2">
                          {intl.formatMessage({ id: "Ends On" })}
                        </span>
                      </div>
                      {formik.values.ends === "after" && (
                        <div className="d-flex align-items-center py-2">
                          <div className="input-group">
                            <Field
                              name="EndAfterOccurrence"
                              type="number"
                              className="form-control custom-number border-right-0 rounded py-2 solid-input"
                            ></Field>
                            <div className="input-group-append">
                              <button
                                className="btn btn-primary border-left-0 rounded-0 btn-gap p-2 "
                                onClick={(event) =>
                                  handleDecrement(
                                    event,
                                    "EndAfterOccurrence",
                                    formik.values.EndAfterOccurrence,
                                  )
                                }
                                type="button"
                              >
                                <FaMinus />
                              </button>
                              <button
                                className="btn btn-primary border-right-0 rounded-0 btn-gap p-2"
                                onClick={(event) =>
                                  handleIncrement(
                                    event,
                                    "EndAfterOccurrence",
                                    formik.values.EndAfterOccurrence,
                                  )
                                }
                                type="button"
                              >
                                <FaPlus />
                              </button>
                            </div>
                          </div>
                          <span className="m-1">Day(s)</span>
                        </div>
                      )}
                      {formik.values.ends === "on" && (
                        <div className="d-flex align-items-center py-2">
                          <div
                            className="d-flex"
                            style={{ borderEndEndRadius: "2px" }}
                          >
                            <DatePicker
                              selected={endDate}
                              showTimeSelect
                              className="form-control custom-select p-2 border rounded-0 border-secondary w-100 solid-input"
                              dateFormat="MM/d/yyyy  h:mm aa"
                              name="EndDate"
                              onChange={(date) => {
                                setEndDate(date);
                                formik.setFieldValue("EndDate", date);
                              }}
                            />
                            <div className="input-group-append">
                              <span className="input-group-text border-left-0 rounded-0 bg-primary text-white">
                                <LuCalendarClock />
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/*---------------------- Second Column -----------------------------*/}
                <div className="col-lg-6 col-12">
                  <div className="form-group d-flex align-items-center mt-1">
                    <div className="label-col">
                      <label htmlFor="UserList">
                        {intl.formatMessage({ id: "Select Users" })}
                        <span className="text-danger">*</span>
                      </label>
                    </div>
                    <div className="input-col">
                      <Field
                        name="UserList"
                        as="select"
                        className="form-control custom-select p-2 border rounded border-secondary w-100 solid-input"
                      >
                        <option value="">
                          {intl.formatMessage({ id: "Select Users" })}
                        </option>
                        {users &&
                          users?.data?.map((user) => (
                            <option key={user.email} value={user.email}>
                              {user.firstName + " " + user.lastName}
                            </option>
                          ))}{" "}
                      </Field>
                      <div className="text-danger flex-end">
                        <ErrorMessage name="UserList" />
                      </div>
                    </div>
                  </div>
                  <div className="form-group d-flex align-items-center mt-5">
                    <div className="label-col">
                      <label htmlFor="ExternalRecipientsList">
                        {intl.formatMessage({ id: "External Recipents" })}
                      </label>
                    </div>
                    <div className="input-col">
                      <Field
                        name="ExternalRecipientsList"
                        type="email"
                        placeholder="abc@gmail.com"
                        className=" form-control custom-select p-2 border rounded border-secondary w-100 solid-input"
                      ></Field>

                      <div className="text-danger flex-end">
                        <ErrorMessage name="ExternalRecipientsList" />
                      </div>
                    </div>
                  </div>
                  <div className="form-group d-flex align-items-start mt-5">
                    <div className="label-col mt-5">
                      <label htmlFor="Description">
                        {intl.formatMessage({ id: "Description" })}
                      </label>
                    </div>
                    <div className="input-col">
                      <Field
                        name="Description"
                        type="text"
                        as="textarea"
                        placeholder="Type message"
                        className=" form-control custom-select p-2 border rounded border-secondary w-100 solid-input h-100px"
                      ></Field>

                      <div className="text-danger flex-end">
                        <ErrorMessage name="ExternalRecipientsList" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <Modal.Footer className="p-1 gap-3">
                <Button variant="secondary" onClick={handleCloseModal}>
                  {intl.formatMessage({ id: "CLOSE" })}
                </Button>
                <Button variant="primary" type="submit">
                  {isSubmitting ? "Saving" : "Save"}
                </Button>
                {isSubmitting && <Loaders />}
              </Modal.Footer>
            </div>
          </FormikForm>
        </FormikProvider>
      </KTCard>
    </>
  );
};

export default ScheduleReports;
