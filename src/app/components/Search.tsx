import { KTIcon } from "../../_metronic/helpers";
import { FormattedMessage, useIntl } from "react-intl";

export const Search = ({
  placeholder,
  onUpdate,
  value,
  onKeyDown,
  showText,
}: {
  placeholder: string;
  onUpdate?: (value: string) => void;
  value: string;
  onKeyDown?: React.KeyboardEventHandler<HTMLInputElement>;
  showText?: boolean;
}) => {
  const intl = useIntl();
  return (
    <div className="d-flex align-items-center w-100">
      {showText != false || undefined ? (
        <p className="mb-0 me-4 fs:4 fw-bold">
          {intl.formatMessage({ id: "Search By" })}:{" "}
        </p>
      ) : null}
      <div className="d-flex align-items-center position-relative my-1">
        <KTIcon iconName="magnifier" className="fs-1 position-absolute ms-3" />
        <input
          type="text"
          data-kt-user-table-filter="search"
          className="form-control w-250px ps-12"
          placeholder={placeholder}
          value={value}
          onKeyDown={onKeyDown}
          onChange={(e) => onUpdate?.(e.target.value)}
        />
      </div>
    </div>
  );
};
