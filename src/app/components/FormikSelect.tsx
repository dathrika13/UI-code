import clsx from "clsx";
import { Field, useFormikContext } from "formik";
import get from "lodash.get";
interface Props {
  label: string;
  required?: boolean;
  options: { title: string; value: string | number; label?: string }[];
  name: string;
  placeHolder?: string;
  className?: string;
  formProps?: Record<string, string>;
  disabled?: boolean;
  isFormik?: boolean;
  onChange?: (value: any) => void;
  value?: any;
  labelClassName?: string;
  containerClassName?: string;
  inputContainer?: string;
}

export const FormikSelect = ({
  label,
  name,
  required,
  options,
  placeHolder,
  className,
  formProps,
  disabled,
  isFormik = true,
  value,
  labelClassName,
  containerClassName,
  inputContainer,
  onChange,
}: Props) => {
  const { errors, getFieldMeta } = useFormikContext();

  if (!isFormik) {
    return (
      <select
        className="form-select  form-select-solid"
        id={name}
        name={name}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
      >
        <option value={""}>{placeHolder ?? "Please select"}</option>
        {(options || []).map((option) => {
          return (
            <option key={option.value} value={option.value}>
              {option.title ?? option.label}
            </option>
          );
        })}
      </select>
    );
  }

  const fieldError = get(errors, name, "");
  const meta = getFieldMeta(name);
  return (
    <div className={containerClassName}>
      {label && (
        <label className={clsx("form-label", labelClassName)}>
          {label}
          {required && <span className="ms-1 text-danger">*</span>}
        </label>
      )}

      <div className={clsx(inputContainer)}>
        <Field
          className={clsx("form-select", className)}
          id={name}
          disabled={disabled}
          name={name}
          as="select"
          {...formProps}
        >
          <option value={""}>{placeHolder ?? "Please select"}</option>
          {(options || []).map((option) => {
            return (
              <option key={option.value} value={option.value}>
                {option.title ?? option.label}
              </option>
            );
          })}
        </Field>
        <div className="text-danger mt-2">
          {fieldError && meta.touched && <p>{fieldError || meta.error}</p>}
        </div>
      </div>
    </div>
  );
};
