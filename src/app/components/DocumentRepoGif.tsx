import { CSSProperties } from "react";
import Lottie from "lottie-react";
import DRepo from "@/assets/Document Repository.json";
import clsx from "clsx";

export const DocumentRepoGif = ({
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
          style={{ marginTop: -110 }}
          className="d-flex flex-row align-items-center justify-content-end"
        >
          <div>
            {/* <Lottie
              animationData={DRepo}
              style={{ height: 100, marginTop: 14 }}
            /> */}
          </div>
        </div>
      </>
    );
  }
};
