import { CSSProperties } from "react";
import Lottie from "lottie-react";
import suppVan from "@/assets/truck.json";
import clsx from "clsx";

export const SupllierVan = ({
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
            <Lottie animationData={suppVan} style={{ height: 100 }} />
          </div> */}
        </div>
      </>
    );
  }
};
