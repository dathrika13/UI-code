import React, { FC } from "react";
import { Field, ErrorMessage } from "formik";
import { useIntl } from "react-intl";

const Step3: FC = () => {
  const intl = useIntl();
  return (
    <div className="w-100">
      <div className="pb-10 pb-lg-12">
        <h2 className="fw-bolder text-dark">
          {intl.formatMessage({ id: "Business Details" })}
        </h2>

        <div className="text-gray-400 fw-bold fs-6">
          {intl.formatMessage({
            id: "If you need more info, please check out",
          })}
          <a href="/dashboard" className="link-primary fw-bolder">
            {" "}
            {intl.formatMessage({ id: "Help Page" })}
          </a>
          .
        </div>
      </div>

      <div className="fv-row mb-10">
        <label className="form-label required">
          {intl.formatMessage({ id: "Business Name" })}
        </label>

        <Field
          name="businessName"
          className="form-control form-control-lg form-control-solid"
        />
        <div className="text-danger mt-2">
          <ErrorMessage name="businessName" />
        </div>
      </div>

      <div className="fv-row mb-10">
        <label className="d-flex align-items-center form-label">
          <span className="required">
            {intl.formatMessage({ id: "Shortened Descriptor" })}
          </span>
        </label>

        <Field
          name="businessDescriptor"
          className="form-control form-control-lg form-control-solid"
        />
        <div className="text-danger mt-2">
          <ErrorMessage name="businessDescriptor" />
        </div>

        <div className="form-text">
          {intl.formatMessage({
            id: "Customers will see this shortened version of your statement descriptor",
          })}
        </div>
      </div>

      <div className="fv-row mb-10">
        <label className="form-label required">
          {intl.formatMessage({ id: "Corporation Type" })}
        </label>

        <Field
          as="select"
          name="businessType"
          className="form-select form-select-lg form-select-solid"
        >
          <option></option>
          <option value="0">B Corporation</option>
          <option value="1">S Corporation</option>
          <option value="2">C Corporation</option>
          <option value="3">Sole Proprietorship</option>
          <option value="4">Non-profit</option>
          <option value="5">Limited Liability</option>
          <option value="56">General Partnership</option>
        </Field>
        <div className="text-danger mt-2">
          <ErrorMessage name="businessType" />
        </div>
      </div>

      <div className="fv-row mb-10">
        <label className="form-label required">
          {intl.formatMessage({ id: "Region" })}
        </label>

        <Field
          as="select"
          name="region"
          className="form-select form-select-lg form-select-solid"
        >
          <option></option>
          <option value="0">United States of America</option>
          <option value="1">Europe</option>
          <option value="2">Middle East</option>
          <option value="3">APAC</option>
        </Field>
        <div className="text-danger mt-2">
          <ErrorMessage name="region" />
        </div>
      </div>

      <div className="fv-row mb-10">
        <label className="form-label">
          {intl.formatMessage({ id: "Business Description" })}
        </label>

        <Field
          as="textarea"
          name="businessDescription"
          className="form-control form-control-lg form-control-solid"
          rows={3}
        ></Field>
      </div>

      <div className="fv-row mb-0">
        <label className="fs-6 fw-bold form-label required">
          {intl.formatMessage({ id: "Contact Email" })}
        </label>

        <Field
          name="businessEmail"
          className="form-control form-control-lg form-control-solid"
        />
        <div className="text-danger mt-2">
          <ErrorMessage name="businessEmail" />
        </div>
      </div>
    </div>
  );
};

export { Step3 };
