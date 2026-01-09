import clsx from "clsx";
import { KTIcon } from "../../../../../_metronic/helpers";
import Select from "react-select";
import {
  ErrorMessage,
  FieldHookConfig,
  FieldInputProps,
  useField,
  useFormikContext,
} from "formik";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import get from "lodash.get";
import { FormikSelect } from "../../../../components/FormikSelect";
import { FormattedMessage } from "react-intl";
import { useLocation } from "react-router-dom";

export const RenderTextInputComponent = ({
  label,
  name,
  error,
  type,
  ...rest
}: {
  label: string;
  name: string;
  error?: string;
} & Omit<
  React.DetailedHTMLProps<
    React.InputHTMLAttributes<HTMLInputElement>,
    HTMLInputElement
  >,
  "onChange" | "value"
>) => {
  const [input, meta, helpers] = useField({ name });
  const { errors } = useFormikContext();

  const fieldError = get(errors, name, "");

  return (
    <div className="form-group row">
      <div className="col-sm-1" />
      <label
        htmlFor={name}
        className="col-sm-4  fs-5 col-form-label col-form-label-sm"
      >
        {label}
      </label>
      <div className="col-sm-6">
        <input
          type={type}
          className="form-control form-control-sm"
          id="colFormLabelSm"
          placeholder={label}
          {...input}
          {...rest}
        />
        <div className={clsx("text-danger mt-2")}>
          {(error || fieldError) && meta.touched && (
            <p>{error || fieldError}</p>
          )}
        </div>
      </div>
      <div className="col-sm-1" />
    </div>
  );
};

export const Header = ({ item, handleCross }) => {
  const location = useLocation();
  const [pathLocation, setPathLocation] = useState<string>();

  useEffect(() => {
    setPathLocation(
      location.pathname.split("/")[location.pathname.split("/").length - 1],
    );
  }, [location]);
  return (
    <>
      <div className="modal-header pb-5">
        <h2 className="fw-bolder ">
          {item ? (
            <FormattedMessage
              id={`${pathLocation === "add-customer" ? "Edit CUSTOMER" : pathLocation === "my-organization" ? "My Organization" : "Edit SUPPLIER"}`}
            />
          ) : (
            <FormattedMessage
              id={`${pathLocation === "add-customer" ? "ADD CUSTOMER" : pathLocation === "my-organization" ? "My Organization" : "ADD SUPPLIER"}`}
            />
          )}
        </h2>
        {pathLocation !== "my-organization" && (
          <div
            className="btn btn-icon btn-sm btn-active-icon-primary"
            data-kt-users-modal-action="close"
            onClick={() => handleCross()}
            style={{ cursor: "pointer" }}
          >
            <KTIcon iconName="cross" className="fs-1" />
          </div>
        )}
      </div>
      <hr />
      <div className="pb-5" />
    </>
  );
};

interface TextArea {
  value: string;
  placeholder: string;
  label?: string;
  handleChange: any;
  name: string;
  error: string;
}

export const TextArea = ({
  label,
  placeholder,
  value,
  handleChange,
  name,
  error,
}: TextArea): JSX.Element => {
  const [input, meta, helpers] = useField({ name });
  const { errors } = useFormikContext();

  const fieldError = get(errors, name, "");
  return (
    <div className="form-group row">
      <div className="col-sm-1" />
      {label ? (
        <label
          htmlFor={label}
          className="col-sm-4 col-form-label col-form-label-sm"
        >
          {label}
        </label>
      ) : (
        <div className="col-sm-4 col-form-label col-form-label-sm" />
      )}
      <div className="col-sm-6">
        <textarea
          onChange={handleChange}
          placeholder={placeholder}
          value={value}
          className="form-control rounded-0"
          id="exampleFormControlTextarea2"
          rows={3}
          name={name}
        />
        <div className={clsx("text-danger mt-2")}>
          {/* <ErrorMessage name={name} /> */}
          {(error || fieldError) && meta.touched && (
            <p>{error || fieldError}</p>
          )}
        </div>
      </div>
      <div className="col-sm-1" />
    </div>
  );
};

export const SingleSelect = ({
  label,
  options,
  placeholder,
  name,
  error,
  labelclass,
  inpputClass,
}: {
  label: React.ReactNode;
  options: any;
  placeholder: string;
  name: string;
  error?: string;
  labelclass?: string;
  inpputClass?: string;
}): JSX.Element => {
  const { errors, getFieldMeta } = useFormikContext();
  const fieldError = get(errors, name, "");
  const meta = getFieldMeta(name);
  return (
    <div className="col-12 d-flex align-items-center flex-wrap">
      {!labelclass && <div className="col-sm-1 col-lg-1 " />}
      <label
        className={`col-sm-4 text-secondary-emphasis col-form-label col-form-label-sm fs-5  ${labelclass}`}
      >
        {label}
      </label>
      <div className={`col-sm-6 ${inpputClass} `}>
        <FormikSelect
          name={name}
          label={""}
          placeHolder={placeholder}
          options={options}
        />
        <div className={clsx("text-danger ")}>
          {/* {fieldError && meta.touched && <p>{fieldError || meta.error}</p>} */}
        </div>
      </div>
      {/* <div className="col-sm-1" /> */}
    </div>
  );
};
