import { CSSProperties } from "react";
import Lottie from "lottie-react";
import formIcon from "@/assets/form designer.json";
import clsx from "clsx";

export const FormDesignLog = ({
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
      height: height ?? "20vh",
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
          style={{ marginTop: -70 }}
          className="d-flex flex-row align-items-center justify-content-end"
        >
          {/* <div>
            <Lottie animationData={formIcon} style={{ height: 80 }} />
          </div> */}
        </div>
      </>
    );
  }
};
