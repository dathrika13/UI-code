import { Field, useFormikContext } from "formik";
import get from "lodash.get";
import clsx from "clsx";
import { StatusPill } from "../../../components/ProgressPill";
import { FormattedMessage } from "react-intl";

interface Props {
  data: {
    logo: string;
    title: string;
    subTitle: string;
    score?: number;
    dueDate: string;
    progress: string;
    key: string;
    color?: string;
    lastCompleted?: string;
  };
  isPreview?: boolean;
  view?: "list" | "grid";
}

export const SupplierCard = ({ data, isPreview, view }: Props) => {
  const formik = useFormikContext();

  const selectedSuppliers: string[] = get(formik, "values.supplier", []);

  const isSelected = selectedSuppliers.includes(data.key ?? "");

  const onCardClick = () => {
    if (isSelected) {
      const selectedItemIndex = selectedSuppliers.indexOf(data.key);
      selectedSuppliers.splice(selectedItemIndex, 1);
      formik.setFieldValue("supplier", selectedSuppliers);
    } else {
      const updatedValues = [...selectedSuppliers, data.key];
      formik.setFieldValue("supplier", updatedValues);
    }
  };

  return (
    <div
      className={clsx("col-md-4 col-12", { "col-md-12": view === "list" })}
      role="button"
      onClick={onCardClick}
    >
      <div
        className={clsx("py-4 px-6 my-2 min-h-300px border rounded shadow-sm", {
          "border-primary": isSelected,
        })}
      >
        <div className="d-flex align-items-center justify-content-between">
          <div
            style={{ width: 40, height: 40, backgroundColor: "#F5F8FA" }}
            className="d-flex align-items-center justify-content-center rounded border"
          >
            <div
              style={{
                width: 31,
                height: 31,
                borderRadius: 1,
                backgroundImage: `url(${data.logo})`,
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
                backgroundSize: "cover",
                position: "relative",
              }}
            />
          </div>
          <div className="d-flex flex-column">
            <StatusPill title={data.progress} variant={data.color} />
            {data.progress.toLowerCase() !== "completed" && (
              <button className="btn btn-link btn-color-primary p-0 mt-2 btn-sm">
                Start
              </button>
            )}
          </div>
        </div>
        <div className="mt-6">
          <p className="fs-3 mb-1 fw-bold">{data.title}</p>
          <span className="text-muted fw-semibold">{data.subTitle}</span>
        </div>
        <div className="d-flex mt-4 align-items-center">
          <div className="border min-w-50 rounded border-dashed px-3 py-3">
            <p className="fs-4 fw-bold">
              <FormattedMessage id="SCORE" />
            </p>
            <span>{data.score ?? "-"}</span>
          </div>
          <div className="border min-w-50 ms-1 rounded border-dashed px-3 py-3">
            <p className="fs-4 fw-bold text-truncate">{data.dueDate}</p>
            <span>
              <FormattedMessage id="Due Date" />
            </span>
          </div>
        </div>
        {data.lastCompleted && (
          <p className="mt-5">
            <FormattedMessage id="Last completed at" />: {data.lastCompleted}
          </p>
        )}
        {!isPreview && (
          <div className="d-flex justify-content-end mt-4">
            <Field
              className="form-check-input"
              type="checkbox"
              name="supplier"
              value={data.key}
            />
          </div>
        )}
      </div>
    </div>
  );
};
