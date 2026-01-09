import { useFormContext } from "../formContext";
import { FormikProvider, useFormik } from "formik";
import { contactschema } from "../validation";
import { FormikInput } from "@/app/components";
import { ZodError, z } from "zod";
import { useEffect } from "react";
import toast from "react-hot-toast";
import { useIntl } from "react-intl";

const ContactDetails = () => {
  const {
    contactDetails,
    setContactDetails,
    activeTab,
    setActiveTab,
    setCheckItem,
    checkItem,
    settingData,
  } = useFormContext();

  // const initialContect = {
  //   tenantContacts: [
  //     {
  //       firstName: settingData?.displayName ? settingData?.displayName : "",
  //       lastName: settingData?.pcLastName ? settingData?.pcLastName : "",
  //       email: settingData?.pcEmail ? settingData?.pcEmail : "",
  //       mobile: settingData?.pcBusinessPhoneNumber ? Number(settingData?.pcBusinessPhoneNumber) : "",
  //       workPhone: settingData?.pcMobilePhoneNumber ? Number(settingData?.pcMobilePhoneNumber) : "",
  //     },
  //   ],
  // }
  const intl = useIntl();
  const formik = useFormik({
    initialValues: { ...contactDetails },
    validate: (values) => {
      try {
        contactschema.parse(values);
      } catch (e) {
        if (e instanceof z.ZodError) {
          const formattedErrors = {};
          e.errors.forEach((error) => {
            const _path = error.path.join(".");
            formattedErrors[_path] = error.message;
          });

          return formattedErrors;
        }
      }
    },

    onSubmit: async (values: any, formikHelpers) => {
      setContactDetails(values);
      setActiveTab(activeTab + 1);
    },
  });

  useEffect(() => {
    let formik2 = formik.values.tenantContacts[0];
    let contact = contactDetails.tenantContacts[0];
    if (
      formik2.firstName &&
      formik2.lastName &&
      formik2.email &&
      formik2.mobile &&
      formik2.workPhone &&
      formik2.firstName === contact.firstName &&
      formik2.lastName === contact.lastName &&
      formik2.email === contact.email &&
      formik2.mobile === contact.mobile &&
      formik2.workPhone === contact.workPhone
    ) {
      setCheckItem((prevState) => ({
        ...prevState,
        "2": true,
      }));
    } else {
      setCheckItem((prevState) => ({
        ...prevState,
        "2": false,
      }));
    }
  }, [activeTab, formik.values.tenantContacts]);

  return (
    <>
      <FormikProvider value={formik}>
        <form onSubmit={formik.handleSubmit}>
          <div className="form-group mx-20">
            <div className=" col-12 mt-5">
              <FormikInput
                type="text"
                name={`tenantContacts.${[0]}.firstName`}
                label={
                  <div className="  fs-5 text-secondary-emphasis">
                    {intl.formatMessage({ id: "SIGNUP.FIRST_NAME" })}{" "}
                  </div>
                }
                labelClassName=" col-sm-12 col-lg-3 col-md-3"
                containerClassName={"row d-flex align-items-center flex-wrap"}
                inputContainer={"col-12 col-md-6 col-lg-6"}
              />
            </div>
            <div className=" col-12 mt-5">
              <FormikInput
                type="text"
                name={`tenantContacts.${[0]}.lastName`}
                label={
                  <div className="  fs-5 text-secondary-emphasis">
                    {intl.formatMessage({ id: "LAST NAME" })}{" "}
                  </div>
                }
                labelClassName=" col-sm-12 col-lg-3 col-md-3"
                containerClassName={"row d-flex align-items-center flex-wrap"}
                inputContainer={"col-12 col-md-6 col-lg-6"}
              />
            </div>
            <div className=" col-12 mt-5">
              <FormikInput
                type="text"
                name={`tenantContacts.${[0]}.email`}
                label={
                  <div className="  fs-5 text-secondary-emphasis">
                    {intl.formatMessage({ id: "AUTH.INPUT.EMAIL" })}{" "}
                  </div>
                }
                labelClassName=" col-sm-12 col-lg-3 col-md-3"
                containerClassName={"row d-flex align-items-center flex-wrap"}
                inputContainer={"col-12 col-md-6 col-lg-6"}
              />
            </div>
            <div className=" col-12 mt-5">
              <FormikInput
                type="number"
                name={`tenantContacts.${[0]}.workPhone`}
                label={
                  <div className="  fs-5 text-secondary-emphasis">
                    {intl.formatMessage({ id: "WORK_PHONE" })}{" "}
                  </div>
                }
                labelClassName=" col-sm-12 col-lg-3 col-md-3"
                containerClassName={"row d-flex align-items-center flex-wrap"}
                inputContainer={"col-12 col-md-6 col-lg-6"}
                onWheel={(e) => e.target.blur()}
              />
            </div>
            <div className=" col-12 mt-5">
              <FormikInput
                type="number"
                name={`tenantContacts.${[0]}.mobile`}
                label={
                  <div className="  fs-5 text-secondary-emphasis">
                    {intl.formatMessage({ id: "MOBILE" })}{" "}
                  </div>
                }
                labelClassName=" col-sm-12 col-lg-3 col-md-3"
                containerClassName={"row d-flex align-items-center flex-wrap"}
                inputContainer={"col-12 col-md-6 col-lg-6"}
                onWheel={(e) => e.target.blur()}
              />
            </div>
            <div className=" d-flex  justify-content-end   gap-20 p-15 m-10">
              <button
                type="button"
                className="btn btn-primary btn-lg px-10"
                onClick={() => setActiveTab(activeTab - 1)}
              >
                {intl.formatMessage({ id: "AUTH.GENERAL.BACK_BUTTON" })}{" "}
              </button>
              <button
                type="submit"
                className="btn btn-primary text-capitalize btn-lg px-10 "
              >
                {intl.formatMessage({ id: "Next" })}{" "}
              </button>
            </div>
          </div>
        </form>
      </FormikProvider>
    </>
  );
};

export default ContactDetails;
