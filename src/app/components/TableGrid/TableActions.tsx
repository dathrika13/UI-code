import clsx from "clsx";
import { FormattedMessage } from "react-intl";

export const TableActions = ({
  options,
  hideOption,
  action,
}: {
  options: { title: string; onClick?: () => void; disabled?: boolean }[];
  hideOption: boolean;
  action?: string;
}) => {
  return (
    <div className="dropdown">
      <button
        className="btn btn-light-primary btn-active-light btn-sm dropdown-toggle fs-6 "
        type="button"
        data-bs-toggle="dropdown"
        aria-expanded="false"
        disabled={hideOption}
      >
        {action === "recommend" ? (
          <FormattedMessage id="Take Action" />
        ) : (
          <FormattedMessage id="OPTIONS" />
        )}
      </button>
      <ul
        className="dropdown-menu menu menu-sub menu-sub-dropdown dropdown-menu-end"
        style={{
          position: "absolute",
          top: "100%", // Position below the button
          left: 0,
          zIndex: 1000, // Ensure it appears above the table
        }}
      >
        {options.map((option, index) => {
          return (
            <li
              key={index}
              onClick={option.onClick}
              className="menu-item fs-6 my-0 py-0"
              role="button"
            >
              <span
                className={clsx(
                  "dropdown-item px-3 menu-link text-hover-primary py-2 ",
                  {
                    "text-hover-secondary": option.disabled,
                  },
                )}
              >
                {option.title}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
