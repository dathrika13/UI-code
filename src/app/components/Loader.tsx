import { CSSProperties } from "react";
import Lottie from "lottie-react";
import loadingJSONData from "@/assets/loading-animation.json";
import clsx from "clsx";
import { FormattedMessage } from "react-intl";
import loaderIcon from "/loader.gif";

export const Loader = ({
  height,
  icon,
  textClass,
  containerStyle,
}: {
  height?: CSSProperties["height"];
  icon?: boolean;
  textClass?: string;
  containerStyle?: string;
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
      <div
        style={{ height: "100%", width: "100%" }}
        className="d-flex flex-row align-items-center justify-content-center"
        // className={clsx(
        //   "d-flex align-items-center ",
        //   containerStyle || "flex-row justify-content-around"
        // )}
      >
        <img className="img-responsive" src={loaderIcon}></img>
        {/* <Lottie animationData={loadingJSONData} style={{ height: 200 }} /> */}
        <h1 className={clsx(textClass ? textClass : "text-black", "mt-2 ms-6")}>
          {/* <FormattedMessage id="DATA LOADING" /> */}
          {/* Data loading... */}
        </h1>
      </div>
    );
  }
};
