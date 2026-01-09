import React from "react";

export const Message = ({
  message,
}: {
  message: React.ReactNode;
}): JSX.Element => {
  const styles = {
    borderRadius: "0.475rem",
    color: "#7e8299",
    fontWeight: "500",
    padding: "1rem 2rem",
  };
  return <div style={{ ...styles }}>{message}</div>;
};
