import EmptyStateContent from "@/assets/empty-state.svg";
import clsx from "clsx";
import Broken from "./SVGs/Broke";
import { FormattedMessage } from "react-intl";

export const EmptyState = ({
  textClass,
  isError,
  cloudColor = "black",
}: {
  textClass?: string;
  isError?: boolean;
  cloudColor?: string;
}) => {
  return (
    <div className="d-flex flex-row flex-wrap h-100 text-white align-items-center justify-content-center">
      {isError ? (
        <img src={EmptyStateContent} alt="Empty Data" style={{ height: 100 }} />
      ) : (
        <Broken style={{ height: 150 }} cloudColor={cloudColor} />
      )}
      <h1
        className={clsx(textClass ? textClass : "text-dark", "ms-4 text-muted")}
      >
        {isError ? (
          <FormattedMessage id="Error-in-loading-data" />
        ) : (
          <FormattedMessage id="No-data-available" />
        )}
      </h1>
    </div>
  );
};
