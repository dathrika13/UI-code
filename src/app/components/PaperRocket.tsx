import { CSSProperties } from "react";
import Lottie from "lottie-react";
import paperRocket1 from "@/assets/paperrocket (1).json";
import clsx from "clsx";

export const PaperRocket = ({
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
          style={{ marginTop: -80 }}
          className="d-flex flex-row align-items-center justify-content-end"
        >
          {/* <div>
            <Lottie animationData={paperRocket1} style={{ height: 90 }} />
          </div> */}
        </div>
      </>
    );
  }
};
