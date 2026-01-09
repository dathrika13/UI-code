import { useIntl } from "react-intl";
import { Stepper } from "../../modules/wizards/components/Stepper";
import { Step1 } from "./components/steps/Step1";
import { Step2 } from "./components/steps/Step2";
import { Step3 } from "./components/steps/Step3";
import { Step4 } from "./components/steps/Step4";
import * as yup from "yup";

export const SendAssessment = () => {
  const intl = useIntl();
  return (
    <div className="">
      <Stepper
        isLoading={false}
        selectedIndex={0}
        titles={[
          {
            title: intl.formatMessage({ id: "assessmentTemplate" }),
            subTitle: intl.formatMessage({ id: "addImportTemplate" }),
          },
          {
            title: intl.formatMessage({ id: "supplier" }),
            subTitle: intl.formatMessage({ id: "selectSupplier" }),
          },
          {
            title: intl.formatMessage({ id: "assessmentSettings" }),
            subTitle: intl.formatMessage({ id: "configuration" }),
          },
          {
            title: intl.formatMessage({ id: "review" }),
            subTitle: intl.formatMessage({ id: "finalizeAndSend" }),
          },
        ]}
        content={[<Step1 />, <Step2 />, <Step3 />, <Step4 />]}
        schema={[
          yup.object({
            template: yup
              .array(yup.string())
              .min(1, intl.formatMessage({ id: "validation.template.min" }))
              .max(1)
              .required(
                intl.formatMessage({ id: "validation.template.required" }),
              ),
          }),
          yup.object({
            supplier: yup
              .array()
              .required(
                intl.formatMessage({ id: "validation.supplier.required" }),
              )
              .min(1, intl.formatMessage({ id: "validation.supplier.min" }))
              .nullable(),
          }),
          yup.object({
            supplierPrimaryEmail: yup
              .string()
              .email(intl.formatMessage({ id: "validation.email.invalid" })),
            supplierSecondaryEmail: yup
              .string()
              .email(intl.formatMessage({ id: "validation.email.invalid" }))
              .nullable(),
            supplierPhoneNumber: yup.string().nullable(),
          }),
          yup.object({
            firstName: yup
              .string()
              .required(
                intl.formatMessage({ id: "validation.firstName.required" }),
              ),
            lastName: yup
              .string()
              .required(
                intl.formatMessage({ id: "validation.lastName.required" }),
              ),
            primaryEmail: yup
              .string()
              .email(intl.formatMessage({ id: "validation.email.invalid" }))
              .required(
                intl.formatMessage({ id: "validation.primaryEmail.required" }),
              ),
            secondaryEmail: yup
              .string()
              .email(intl.formatMessage({ id: "validation.email.invalid" }))
              .nullable(),
            phoneNumber: yup.string(),
            communication: yup
              .array(yup.string())
              .min(
                1,
                intl.formatMessage({ id: "validation.communication.min" }),
              ),
            dueDate: yup
              .date()
              .required(
                intl.formatMessage({ id: "validation.dueDate.required" }),
              )
              .min(
                new Date(),
                intl.formatMessage({ id: "validation.dueDate.min" }),
              ),
          }),
        ]}
        onSubmit={(values, stepper) => {
          stepper?.goFirst();
        }}
      />
    </div>
  );
};
