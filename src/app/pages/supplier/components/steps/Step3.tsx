import { ErrorMessage, Field, useFormikContext } from "formik";
import get from "lodash.get";
import { useMemo } from "react";
import { FormikInput } from "../../../../components";
import { FormikRadio } from "../../../../components/FormikRadio";
import { FormikSelect } from "../../../../components/FormikSelect";
import { FlatPicker } from "@/app/components/FlatPicker";

export const Step3 = () => {
  const { setFieldValue, values } = useFormikContext();

  const dueDate = useMemo(() => get(values, "dueDate", new Date()), [values]);

  return (
    <div className="w-100 mt-n20">
      <p className="fs-2 fw-bold mb-1">Assessment Settings</p>
      <div className="text-muted fs-5">
        {/* eslint-disable-next-line jsx-a11y/anchor-is-valid */}
        <a href="#" className="link-primary fw-bolder">
          {" "}
          FAQ Page
        </a>
      </div>
      <div className="mt-6">
        <div className="row">
          <div className="col-6">
            <FormikInput
              type="text"
              name="firstName"
              label="First Name"
              placeHolder="William"
              required={true}
            />
          </div>
          <div className="col-6">
            <FormikInput
              label="Last Name"
              type="text"
              placeHolder="Benjamin"
              name="lastName"
              required={true}
            />
          </div>
        </div>
        <div className="row mt-4">
          <div className="col-6">
            <FormikInput
              label="Primary Email"
              name="primaryEmail"
              placeHolder="example@example.com"
              type="email"
              required={true}
            />
          </div>
          <div className="col-6">
            <FormikInput
              label="Secondary Email"
              name="secondaryEmail"
              placeHolder="example@example.com"
              type="email"
            />
          </div>
        </div>
        <div className="row mt-4">
          <div className="col-6">
            <FormikInput
              required={true}
              type="tel"
              name="phoneNumber"
              label="Phone Number"
            />
          </div>
        </div>
        <div className="row mt-4">
          <div className="col-6">
            <label className="form-label">
              Communication
              <span className="ms-1 text-danger">*</span>
            </label>
            <div className="form-check form-check-custom form-check-solid">
              <Field
                className="form-check-input"
                type="checkbox"
                value="phone"
                name="communication"
              />
              <label
                className="form-check-label me-4"
                htmlFor="flexCheckDefault"
              >
                Phone
              </label>
              <Field
                className="form-check-input"
                type="checkbox"
                value="email"
                name="communication"
              />
              <label
                className="form-check-label me-4"
                htmlFor="flexCheckDefault"
              >
                Email
              </label>
              <Field
                className="form-check-input"
                type="checkbox"
                value="text"
                name="communication"
              />
              <label className="form-check-label" htmlFor="flexCheckDefault">
                Text
              </label>
            </div>
            <div className="text-danger mt-2">
              <ErrorMessage name="communication" />
            </div>
          </div>
        </div>
        <div className="row mt-4">
          <div className="col-6">
            <label className="form-label">
              Due Date
              <span className="ms-1 text-danger">*</span>
            </label>
            <FlatPicker
              value={dueDate}
              onChange={([date]) => {
                setFieldValue("dueDate", date);
              }}
              name="dueDate"
              className="form-control"
              placeholder="Due Date"
            />
            <div className="text-danger mt-2">
              <ErrorMessage name="dueDate" />
            </div>
          </div>
        </div>
        <div className="row mt-4">
          <div className="col-6">
            <FormikRadio
              name="scheduleTime"
              label="Select Time"
              required={true}
              options={[
                { title: "Send Now", value: "now" },
                { title: "Send Later", value: "later" },
              ]}
            />
          </div>
          <div className="col-6">
            <FormikRadio
              name="surveyType"
              label="Schedule Type"
              required={true}
              options={[
                { title: "One time", value: "once" },
                { title: "Recurring", value: "recurring" },
              ]}
            />
          </div>
        </div>
        <div className="row mt-4">
          <div className="col-6">
            <FormikInput
              name="fromEmail"
              label="From Email"
              type="text"
              required
              placeHolder="example@example.com"
            />
          </div>
          <div className="col-6">
            <FormikInput
              name="ccEmails"
              label="CC Emails"
              type="text"
              as="textarea"
              required
              helpText="separate by using comma (,)"
              placeHolder="example@example.com"
            />
          </div>
        </div>
        <div className="row mt-4">
          <div className="col-4">
            <FormikInput
              name="emailSubject"
              label="Subject"
              type="text"
              required
              placeHolder="Ex: Attempt this survey"
            />
          </div>
          <div className="col-4">
            <FormikSelect
              name="reminderOptions"
              label="Reminder Options"
              required
              placeHolder="Every Week"
              options={[
                { title: "Daily", value: "daily" },
                { title: "Weekly", value: "week" },
                { title: "Monthly", value: "month" },
                { title: "Quarterly", value: "quarterly" },
                { title: "Yearly", value: "year" },
              ]}
            />
          </div>
          <div className="col-4">
            <FormikInput
              name="reminderEmail"
              label="Reminder Email Template"
              type="text"
              required
              placeHolder="BMWEmailTemplate"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
