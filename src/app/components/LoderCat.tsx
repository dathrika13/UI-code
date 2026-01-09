import { CSSProperties } from "react";
import Lottie from "lottie-react";
import CatJSONData from "@/assets/dancing-cat.json";
import clsx from "clsx";
import { FormattedMessage } from "react-intl";

export const LoaderCat = ({
  height,
  icon,
  textClass,
}: {
  height?: CSSProperties["height"];
  icon?: boolean;
  textClass?: string;
}) => {
  if (icon) {
    const styles = {
      height: height ?? "50vh",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
    };
    return (
      <div className="loader" style={styles}>
        <div className="spinner-border text-muted" />
      </div>
    );
  } else {
    return (
      <>
        <div
          style={{ height: "100%", width: "100%" }}
          className="d-flex flex-row align-items-center justify-content-center"
        >
          <div>
            <Lottie animationData={CatJSONData} style={{ height: 200 }} />
            <h1
              className={clsx(
                textClass ? textClass : "text-black",
                "mt-2 ms-6",
              )}
            >
              <FormattedMessage id="DATA LOADING" />
            </h1>
          </div>
        </div>
      </>
    );
  }
};
