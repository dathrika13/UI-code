import { CSSProperties } from "react";
import Lottie from "lottie-react";
import sandTimerIcon from "@/assets/sandtimer.json";
import clsx from "clsx";

export const SandTimer = ({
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
      height: height ?? "10vh",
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
          style={{ marginTop: "15px" }}
          className="d-flex flex-row align-items-center justify-content-end"
        >
          <div>
            <Lottie animationData={sandTimerIcon} style={{ height: 50 }} />
          </div>
        </div>
      </>
    );
  }
};
