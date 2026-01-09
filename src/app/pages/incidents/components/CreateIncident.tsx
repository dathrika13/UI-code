import { ErrorMessage, Form, Formik } from "formik";
import { useCallback } from "react";
import { FormikInput } from "../../../components";
import { FormikRadio } from "../../../components/FormikRadio";
import get from "lodash.get";
import { FormikSelect } from "../../../components/FormikSelect";
import * as yup from "yup";
import { FlatPicker } from "@/app/components/FlatPicker";
import { useIntl } from "react-intl";

const createIncidentSchema = yup.object({
  dueDate: yup.date().min(new Date(), "Due date should be future"),
  location: yup.string().required("Please enter location"),
  description: yup.string().required("Please enter title for incident"),
  severity: yup
    .string()
    .oneOf(["low", "moderate", "severe"])
    .required("Please select the severity level"),
  type: yup.string().required("Please select incident type"),
});

export const CreateIncident = () => {
  const onSubmit = useCallback((values, actions) => {}, []);
  const intl = useIntl();

  return (
    <div className="card shadow-md rounded p-6 pt-20 pe-20">
      <Formik
        initialValues={{}}
        onSubmit={onSubmit}
        validationSchema={createIncidentSchema}
      >
        {({ setFieldValue, values }) => {
          const dueDate = get(values, "dueDate") as unknown as Date;
          return (
            <Form>
              <div className="row">
                <div className="col-6">
                  <FormikInput
                    name="location"
                    placeHolder="Location"
                    label="Incident Location"
                    type="text"
                    required
                  />
                </div>
                <div className="col-6">
                  <FormikInput
                    name="description"
                    placeHolder="Incident Description"
                    label="Incident Description"
                    type="text"
                    as={"textarea"}
                  />
                </div>
              </div>
              <div className="row mt-6">
                <FormikRadio
                  options={[
                    { title: "Low", value: "low" },
                    { title: "Moderate", value: "moderate" },
                    { title: "Severe", value: "severe" },
                  ]}
                  label="Incident Severity"
                  name="severity"
                  required
                />
              </div>
              <div className="row mt-6">
                <div className="col-6">
                  <FormikSelect
                    options={[
                      { title: "Environmental", value: "environmental" },
                      { title: "Health", value: "health" },
                      { title: "Fatal", value: "fatal" },
                      { title: "Human Mistake", value: "human" },
                    ]}
                    label="Incident Type"
                    name="type"
                    required
                  />
                </div>
              </div>
              <div className="row mt-6">
                <div className="col-4">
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
                    placeholder={intl.formatMessage({ id: "Due Date" })}
                  />
                  <div className="text-danger mt-2">
                    <ErrorMessage name="dueDate" />
                  </div>
                </div>
              </div>
              <div className="w-100">
                <button
                  type="submit"
                  className="btn btn-lg btn-primary float-end mt-4"
                >
                  {intl.formatMessage({ id: "Submit" })}
                </button>
              </div>
            </Form>
          );
        }}
      </Formik>
    </div>
  );
};
