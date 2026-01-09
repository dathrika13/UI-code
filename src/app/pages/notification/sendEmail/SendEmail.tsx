import React, { useCallback, useEffect, useRef, useState } from "react";
import { Form, Button, FormLabel } from "react-bootstrap";
import { Formik, Form as FormikForm, FormikProvider, useFormik } from "formik";
import { FormikInput } from "../../../components/FormikInput";
import { Editor } from "../Editor";
import { FormikSelect } from "../../../components/FormikSelect";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useCreateEmailTemplate } from "../api";
import toast from "react-hot-toast";
import { useLocation, useNavigate } from "react-router-dom";
import Fileupload from "../FilesUpload/Fileupload";
import z, { array } from "zod";
import { AxiosError } from "axios";
import { UploadEmailCSVFile } from "./uploadEmailInCSV";
import { useSendEmail } from "../api/resend";
import { FormattedMessage, useIntl } from "react-intl";

const validationSchema = z.object({
  emailFrom: z
    .string({ required_error: "From is Required" })
    .email("Enter valid email"),
  // recipients: z
  //   .string( { required_error: "To email is required" })
  //   .email("Enter valid email"),
  recipients: z
    .string()
    .refine((value) => value === "" || /\S+@\S+\.\S+/.test(value), {
      message: "Enter a valid email",
    }),
  cc: z.array(
    // { required_error: "email is required" }
    z.string().email("Invalid email").nullable(),
  ),
  bcc: z.array(
    // { required_error: "email is required" }
    z.string().email("Invalid email").nullable(),
  ),
  subject: z
    .string({ required_error: "Subject is Required" })
    .min(1, "subject is required"),
});

const SendEmail: React.FC = () => {
  const intl = useIntl();
  const location = useLocation();
  const [activeModel, setActiveModel] = useState(false);
  const { updatedRowData: updatedRowDataOld } = (location?.state ?? {
    updatedRowData: {},
  }) as { updatedRowData: Record<string, unknown> };
  const { mutateAsync } = useSendEmail();
  const importRef = useRef<HTMLInputElement | null>(null);
  const [readCsvData, setCSVData] = useState<any[]>([]);

  const formik = useFormik({
    initialValues: {
      recipients: (updatedRowDataOld?.recipients as string) || "",
      subject: (updatedRowDataOld?.subject as string) || "",
      cc: (updatedRowDataOld?.cc as string) || "",
      bcc: (updatedRowDataOld?.bcc as string) || "",
      content: (updatedRowDataOld?.content as string) || "",
      emailFrom: (updatedRowDataOld?.emailFrom as string) || "",
    },
    validate: (values: Record<string, any>) => {
      const ccs = values.cc ? values.cc.split(",") : [];
      const bccs = values.bcc ? values.bcc.split(",") : [];
      try {
        validationSchema.parse({
          ...values,
          cc: ccs,
          bcc: bccs,
        });
      } catch (e) {
        if (e instanceof z.ZodError) {
          return e.formErrors.fieldErrors;
        }
      }
    },
    onSubmit: async (values, helper) => {
      if (!readCsvData.length) {
        toast.error(<FormattedMessage id="Please imports emails csv file" />);
        return;
      }
      for (const record of readCsvData) {
        try {
          const payload = {
            from: values.emailFrom,
            to: values.recipients,
            sub: values.subject,
            bcc: [record["email"]],
            cc: values.cc.split(","),
            body: values.content,
            name: record.name,
          };
          await mutateAsync({
            ...payload,
          });
          helper.resetForm();
          toast.success(<FormattedMessage id="Email sent" />);
        } catch (error) {
          if (error instanceof AxiosError) {
            toast.error(error?.response?.data);
          }
        }
      }
    },
  });

  useEffect(() => {
    //updating bcc from imported email
    if (readCsvData.length > 0) {
      const email = readCsvData.map((item) => item.email).join(",");
      formik.setFieldValue("bcc", email);
    }
    return () => {
      window.history.replaceState(null, "");
    };
  }, [readCsvData]);
  return (
    <FormikProvider value={formik}>
      <>
        <div>
          <div className="d-flex flex-row-reverse">
            <Button
              className="my-3"
              onClick={() => setActiveModel(!activeModel)}
            >
              <i className="bi bi-download"></i>
              <FormattedMessage id="Imports Email" />
            </Button>
          </div>
          {/* <div>This csv file should contan </div> */}
        </div>
        <FormikForm autoComplete="off">
          <div className="col-12 col-lg-5">
            <FormikInput
              name="emailFrom"
              placeHolder={intl.formatMessage({ id: "From" })}
              label={intl.formatMessage({ id: "From" })}
              type="email"
              labelClassName="me-2 my-4"
              required
            />
          </div>

          <div className="col-12 col-lg-5">
            <FormikInput
              name="recipients"
              type="email"
              labelClassName="me-2"
              required
              placeHolder={intl.formatMessage({ id: "To" })}
              label={intl.formatMessage({ id: "To" })}
            />
          </div>

          <div className="col-12 col-lg-5">
            <FormikInput
              name="cc"
              type="text"
              labelClassName="me-2"
              placeHolder={intl.formatMessage({ id: "Cc" })}
              label={intl.formatMessage({ id: "Cc" })}
            />
          </div>

          <div className="col-12 col-lg-5">
            <FormikInput
              name="bcc"
              type="text"
              labelClassName="me-2"
              placeHolder={intl.formatMessage({ id: "Bcc" })}
              label={intl.formatMessage({ id: "Bcc" })}
            />
          </div>

          <div className="col-12 col-lg-5">
            <FormikInput
              name="subject"
              type="text"
              labelClassName="me-2"
              required
              placeHolder={intl.formatMessage({ id: "Subject" })}
              label={intl.formatMessage({ id: "Subject" })}
            />
          </div>

          <div className="mt-10 mb-10" style={{ height: 200 }}>
            <Editor name="content" />
          </div>

          <Button style={{ marginTop: 60 }} variant="primary" type="submit">
            <FormattedMessage id="SEND" />
          </Button>
        </FormikForm>

        {activeModel && (
          <UploadEmailCSVFile
            setCSVData={setCSVData}
            setActiveModel={setActiveModel}
          />
        )}
      </>
    </FormikProvider>
  );
};

export default SendEmail;
