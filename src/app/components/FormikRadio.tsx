import { ErrorMessage, Field } from "formik";

interface Props {
  label: string;
  required?: boolean;
  options: { title: string; value: string }[];
  name: string;
}

export const FormikRadio = ({ label, name, required, options }: Props) => {
  return (
    <>
      <label className="form-label">
        {label}
        {required && <span className="ms-1 text-danger">*</span>}
      </label>
      <div className="d-flex">
        {options.map((option) => {
          return (
            <div
              key={option.value}
              className="form-check me-4 form-check-custom form-check-solid"
            >
              <Field
                className="form-check-input"
                type="radio"
                value={option.value}
                id={name}
                name={name}
              />
              <label className="form-check-label" htmlFor={name}>
                {option.title}
              </label>
            </div>
          );
        })}
      </div>
      <div className="text-danger mt-2">
        <ErrorMessage name={name} />
      </div>
    </>
  );
};
