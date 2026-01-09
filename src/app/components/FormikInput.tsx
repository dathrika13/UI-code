import clsx from "clsx";
import {
  ErrorMessage,
  Field,
  FieldConfig,
  useField,
  useFormikContext,
} from "formik";
import get from "lodash.get";

interface Props {
  addesslebel?: string | undefined | null;
  type: React.HTMLInputTypeAttribute;
  className?: string;
  placeHolder?: string;
  name: string;
  errorClassName?: string;
  label: React.ReactNode;
  required?: boolean;
  as?: FieldConfig["as"];
  helpText?: string;
  containerClassName?: string;
  labelClassName?: string;
  error?: string;
  disabled?: boolean;
  inputContainer?: string;
  onWheel?: ((e: any) => void) | undefined;
}

export const FormikInput = ({
  addesslebel,
  type,
  className,
  placeHolder,
  errorClassName,
  name,
  label,
  required,
  as,
  helpText,
  containerClassName,
  labelClassName,
  error,
  inputContainer,
  disabled,
  onWheel,
}: Props) => {
  const [field] = useField(name);
  const { errors, getFieldMeta } = useFormikContext();
  const fieldError = get(errors, name, "");
  const meta = getFieldMeta(name);

  return (
    <div className={containerClassName}>
      {label && (
        <>
          {addesslebel && <div className="col-lg-1 col-md-1 col-md-1"></div>}
          <label className={clsx("form-label", labelClassName)} htmlFor={name}>
            {label}
            {required && <span className="ms-1 text-danger">*</span>}
            {helpText && (
              <span className="fs-8 text-muted d-block">{helpText}</span>
            )}
          </label>
        </>
      )}
      <div className={inputContainer}>
        <Field
          type={type}
          className={clsx("form-control ", className)}
          placeholder={placeHolder}
          as={as}
          disabled={disabled}
          {...field}
          onWheel={onWheel}
        />
        <div className={clsx("text-danger mt-2", errorClassName)}>
          {fieldError && meta.touched && <p>{fieldError || meta.error}</p>}
        </div>
      </div>
    </div>
  );
};
