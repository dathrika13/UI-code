// NewProject.tsx
import React, { useState } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import { object, string, date, number } from "zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { addProject } from "./api";
import toast from "react-hot-toast";
import { FormattedMessage, useIntl } from "react-intl";
import { useLocation } from "react-router-dom";
import MilStone from "./milstone";

// Define validation schema using Zod

interface FormData {
  projectName: string;
  Priority: string;
  Owner: string;
  StartDate: string;
  EndDate: string;
  Status: string;
  EstimatedBudget: number;
  // Attachments: string;
  Notes: string;
  Location: string;
}

const priorities = ["High", "Medium", "Low"]; // Dropdown options for Priority
const owners = ["John", "Jane", "Doe"]; // Dropdown options for Owner
const statuses = ["Open", "Closed", "In Progress"]; // Dropdown options for Status

const NewProject: React.FC = () => {
  const intl = useIntl();
  const [formData, setFormData] = useState<FormData | null>(null);
  const queryClient = useQueryClient();
  const { state } = useLocation();

  const rowSchema = z.object({
    projectName: z
      .string({
        required_error: " least 1 character(s)",
      })
      .min(1),
    Priority: z.string({ required_error: " least 1 character(s)" }).min(1),
    Owner: z
      .string({
        required_error: " least 1 character(s)",
      })
      .min(1),
    StartDate: z.coerce.date(),
    EndDate: z.coerce.date(),
    Status: z.string().min(1),
    EstimatedBudget: z
      .number({
        required_error: " least 1 character(s)",
      })
      .min(1),

    Notes: z
      .string({
        required_error: "least 1 character(s)",
      })
      .min(1),
  });

  const validation = (values: Record<string, any>) => {
    try {
      rowSchema.parse(values);
    } catch (e) {
      if (e instanceof z.ZodError) {
        console.log(e.formErrors.fieldErrors, ":errr");
        return e.formErrors.fieldErrors;
      }
    }
  };

  const addProjectMutation = useMutation({
    mutationKey: ["add-project-list"],
    mutationFn: addProject,

    onSuccess: (data) => {
      if (data) {
        toast.success(`${data}`);
      }

      queryClient.invalidateQueries({
        queryKey: ["set-up-project-list"],
      });
    },

    onError: (error) => {
      if (error instanceof AxiosError && error.response?.status === 409) {
        toast.error(
          <FormattedMessage id="Supplier with the same already exists" />,
        );
        return;
      }
      toast.error(
        error.message ?? <FormattedMessage id="Failed to create a supplier" />,
      );
    },
  });

  return (
    <div className="container">
      <h1 className="mt-4">{state ? "Edit Project" : "Create Project"}</h1>
      <Formik
        initialValues={{
          projectName: "",
          Priority: "",
          Owner: "",
          StartDate: "",
          EndDate: "",
          Status: "",
          EstimatedBudget: 0,
          // Attachments: "",
          Notes: "",
          Location: "",
        }}
        validate={validation}
        // validationScvalidationema={schema}
        onSubmit={async (values: FormData) => {
          // const newValue = {
          //   ...values
          // }

          const payload: createProject = {
            projectDTO: {
              attachment: [],
              notes: values.Notes,
              cost_estimated: values.EstimatedBudget,
              criticality: values.Priority,
              description: "",
              validFrom: new Date(values.StartDate).getTime(),
              status: values.Status,
              cost_actual: values.EstimatedBudget,
              validTo: new Date(values.EndDate).getTime(),
              title: values.projectName,
              location: values.Location,
            },
          };

          //   values.Attachments = attachmentBase64;
          setFormData(values);

          await addProjectMutation.mutateAsync(payload);
        }}
      >
        {({ errors, touched }) => (
          <div className="container">
            <div className="row mt-10 ">
              <Form>
                <div className="col-12 d-flex gap-10 flex-wrap">
                  <div className="col-sm-12 col-md-5 col-lg-5">
                    <div className="form-group">
                      <label htmlFor="projectName" className="fs-4">
                        Project Name
                      </label>
                      <Field
                        type="text"
                        name="projectName"
                        placeholder="Project Name"
                        className={`form-control ${
                          errors.projectName && touched.projectName
                            ? "is-invalid"
                            : ""
                        }`}
                      />
                      <ErrorMessage
                        name="projectName"
                        component="div"
                        className="invalid-feedback"
                      />
                    </div>
                  </div>
                  <div className="col-sm-12 col-md-5 col-lg-5">
                    <div className="form-group">
                      <label htmlFor="Priority" className="fs-4">
                        Priority
                      </label>
                      <Field
                        as="select"
                        name="Priority"
                        className={`form-control ${
                          errors.Priority && touched.Priority
                            ? "is-invalid"
                            : ""
                        }`}
                      >
                        <option value="">Select Priority</option>
                        {priorities.map((priority) => (
                          <option key={priority} value={priority}>
                            {priority}
                          </option>
                        ))}
                      </Field>
                      <ErrorMessage
                        name="Priority"
                        component="div"
                        className="invalid-feedback"
                      />
                    </div>
                  </div>
                </div>

                <div className="col-12 d-flex gap-10 flex-wrap">
                  <div className="col-sm-12 col-md-5 col-lg-5">
                    <div className="form-group">
                      <label htmlFor="Owner" className="fs-4 mt-10">
                        Owner
                      </label>
                      <Field
                        as="select"
                        name="Owner"
                        className={`form-control ${
                          errors.Owner && touched.Owner ? "is-invalid" : ""
                        }`}
                      >
                        <option value="">Select Owner</option>
                        {owners.map((owner) => (
                          <option key={owner} value={owner}>
                            {owner}
                          </option>
                        ))}
                      </Field>
                      <ErrorMessage
                        name="Owner"
                        component="div"
                        className="invalid-feedback"
                      />
                    </div>
                  </div>
                  <div className="col-sm-12 col-md-5 col-lg-5">
                    <div className="form-group">
                      <label htmlFor="StartDate" className="fs-4 mt-10">
                        Start Date
                      </label>
                      <Field
                        type="date"
                        name="StartDate"
                        className={`form-control ${
                          errors.StartDate && touched.StartDate
                            ? "is-invalid"
                            : ""
                        }`}
                      />
                      <ErrorMessage
                        name="StartDate"
                        component="div"
                        className="invalid-feedback"
                      />
                    </div>
                  </div>
                </div>

                <div className="col-12 d-flex gap-10 flex-wrap">
                  <div className="col-sm-12 col-md-5 col-lg-5">
                    <div className="form-group">
                      <label htmlFor="EndDate" className="fs-4 mt-10">
                        End Date
                      </label>
                      <Field
                        type="date"
                        name="EndDate"
                        className={`form-control ${
                          errors.EndDate && touched.EndDate ? "is-invalid" : ""
                        }`}
                      />
                      <ErrorMessage
                        name="EndDate"
                        component="div"
                        className="invalid-feedback"
                      />
                    </div>
                  </div>
                  <div className="col-sm-12 col-md-5 col-lg-5">
                    <div className="form-group">
                      <label htmlFor="Status" className="fs-4 mt-10">
                        {intl.formatMessage({ id: "Status" })}
                      </label>
                      <Field
                        as="select"
                        name="Status"
                        className={`form-control ${
                          errors.Status && touched.Status ? "is-invalid" : ""
                        }`}
                      >
                        <option value="">Select Status</option>
                        {statuses.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </Field>
                      <ErrorMessage
                        name="Status"
                        component="div"
                        className="invalid-feedback"
                      />
                    </div>
                  </div>
                </div>
                <div className="col-12 d-flex gap-10 flex-wrap">
                  <div className="col-sm-12 col-md-5 col-lg-5">
                    <div className="form-group">
                      <label htmlFor="EstimatedBudget" className="fs-4 mt-10">
                        {intl.formatMessage({ id: "Estimated Budget" })}
                      </label>
                      <Field
                        placeholder={intl.formatMessage({
                          id: "Estimated Budget",
                        })}
                        type="number"
                        name="EstimatedBudget"
                        className={`form-control ${
                          errors.EstimatedBudget && touched.EstimatedBudget
                            ? "is-invalid"
                            : ""
                        }`}
                      />
                      <ErrorMessage
                        name="EstimatedBudget"
                        component="div"
                        className="invalid-feedback"
                      />
                    </div>
                  </div>
                  <div className="col-sm-12 col-md-5 col-lg-5">
                    <div className="form-group">
                      <label htmlFor="Notes" className="fs-4 mt-10">
                        Notes
                      </label>
                      <Field
                        as="textarea"
                        name="Notes"
                        className={`form-control ${
                          errors.Notes && touched.Notes ? "is-invalid" : ""
                        }`}
                        rows={3}
                      />
                      <ErrorMessage
                        name="Notes"
                        component="div"
                        className="invalid-feedback"
                      />
                    </div>
                  </div>
                </div>

                {/* <div className="form-group col-5 mt-10">
                  <label htmlFor="Attachments" className="fs-4 ">
                    Attachments
                  </label>
                  <input
                    type="file"
                    name="Attachments"
                    className={`form-control ${
                      errors.Attachments && touched.Attachments
                        ? "is-invalid"
                        : ""
                    }`}
                    onChange={handleAttachmentChange}
                  />
                
                  {errors.Attachments && touched.Attachments && (
                    <div className="invalid-feedback">
                      Please select an attachment.
                    </div>
                  )}
                </div> */}
                <div className="d-flex justify-content-end">
                  <button type="submit" className="btn btn-primary mt-5">
                    Submit
                  </button>
                </div>
              </Form>
            </div>
          </div>
        )}
      </Formik>

      {/* <MilStone/> */}
    </div>
  );
};

export default NewProject;
