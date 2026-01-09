import clsx from "clsx";
import { Field, useFormikContext } from "formik";
import get from "lodash.get";
import { Link } from "react-router-dom";

interface Props {
  id: string;
  title: string;
  subTitle: string;
  tags: string[];

  isPreview?: boolean;
}

export const TemplateCard = ({
  id,
  tags,
  title,
  subTitle,
  isPreview,
}: Props) => {
  const { values, setFieldValue } = useFormikContext();

  const selectedSuppliers: string[] = get(values, "template", []);

  const isSelected = selectedSuppliers.includes(id ?? "");

  const onCardClick = () => {
    if (isSelected) {
      setFieldValue("template", []);
    } else {
      setFieldValue("template", [id]);
    }
  };

  return (
    <div
      onClick={!isPreview ? onCardClick : undefined}
      className={clsx("col-12 my-2 border rounded py-4 px-8 shadow-sm", {
        "border-primary": isSelected && !isPreview,
      })}
    >
      <div className="d-flex align-items-center justify-content-between w-100">
        <button className="btn btn-secondary fs-8" type="button">
          #{id}
        </button>
        {!isPreview && (
          <Field
            className="form-check-input"
            type="checkbox"
            name="template"
            value={id}
          />
        )}
      </div>
      <Link role="button" to={`/supplier/template/${id}`} target="_blank">
        <p className="fs-3 mb-1 fw-bold mt-3">{title}</p>
      </Link>
      <span className="text-gray-500">{subTitle}</span>
      <div className="border mt-4 border-dashed rounded mw-200px d-flex flex-wrap py-4 px-4">
        {tags.map((tag) => (
          <div key={tag} className="me-2 fs-8 text-gray-500 fw-bold">
            #{tag}
          </div>
        ))}
      </div>
    </div>
  );
};
