import { PageTitle } from "@/_metronic/layout/core";
import { FormikInput } from "@/app/components";
import { Form, Formik } from "formik";
import { Button } from "react-bootstrap";
import toast from "react-hot-toast";
import { useIntl } from "react-intl";
import { useNavigate } from "react-router-dom";
import { ZodError, z } from "zod";

const inviteValidation = z.object({
  customerName: z
    .string({ required_error: "Customer name is required" })
    .min(1, "Customer name is required"),
  customerEmail: z.string().email("Invalid Email"),
  customerContact: z
    .string({ required_error: "Customer Contact is required" })
    .min(1, "Customer Contact is required"),
});

export const InviteClient = () => {
  const intl = useIntl();
  const navigate = useNavigate();
  const onBack = () => {
    navigate("/my-clients");
  };

  const onSubmit = () => {
    toast.success(
      intl.formatMessage({
        id: "Thanks for the invite, we will contact them shortly",
      }),
    );
    onBack();
  };

  return (
    <>
      <PageTitle
        breadcrumbs={[
          {
            title: intl.formatMessage({ id: "My Customers" }),
            path: "/my-clients",
            isActive: false,
            isSeparator: false,
          },
        ]}
      >
        {intl.formatMessage({ id: "Invite a Customer" })}
      </PageTitle>
      <Formik
        validate={(values: any) => {
          try {
            inviteValidation.parse(values);
          } catch (e) {
            if (e instanceof ZodError) {
              return e.formErrors.fieldErrors;
            }
          }
        }}
        initialValues={{
          customerName: "",
          customerEmail: "",
          customerContact: "",
        }}
        onSubmit={onSubmit}
      >
        <Form>
          <div className="d-flex w-500px mx-auto flex-column align-items-start justify-content-center">
            <h1>{intl.formatMessage({ id: "Invite Customer" })}</h1>
            <p className="text-muted fs-4">
              {intl.formatMessage({
                id: "If you need more info, please check out",
              })}{" "}
              <span className="text-primary fw-bold fs-5">
                {intl.formatMessage({ id: "FAQ Page" })}
              </span>
            </p>
            <div className="mt-5 w-100">
              <FormikInput
                name="customerName"
                label="Customer Name"
                type="text"
                labelClassName="mt-3"
              />
              <FormikInput
                name="customerEmail"
                label="Email Id"
                type="email"
                labelClassName="mt-3"
              />
              <FormikInput
                name="customerContact"
                label="Contact Number"
                type="text"
                labelClassName="mt-3"
              />
              <div className="d-flex flex-row w-100">
                <div className="ms-auto">
                  <Button
                    onClick={onBack}
                    className="mt-4 me-4"
                    variant="secondary"
                  >
                    {intl.formatMessage({ id: "Back" })}
                  </Button>
                  <Button type="submit" className="mt-4">
                    {intl.formatMessage({ id: "Invite" })}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Form>
      </Formik>
    </>
  );
};
