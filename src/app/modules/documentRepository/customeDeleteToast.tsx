import { FormattedMessage, useIntl } from "react-intl";

export const toAbsoluteUrl = (pathname: string) => {
  const baseURL = import.meta.env.BASE_URL;
  let url = pathname;
  if (baseURL === "/") {
    return url;
  }
  return baseURL + url;
};

export const CustomDeleteToast = () => {
  // const intl = useIntl();

  return (
    <div style={{ display: "flex" }}>
      <span
        className="card shadow-md px-3 pt-2 d-flex justify-content-between shadoweffect"
        style={{
          marginLeft: "10px",
          marginRight: "10px",
          backgroundColor: "#FFF5F8",
          padding: "10px",
          display: "inline-block",
          width: "300px",
          height: "80px",
        }}
      >
        <h5 style={{ color: "#ff4b4b" }} className="mb-1">
          <img
            src={toAbsoluteUrl("/DeleteImage.svg")}
            alt="File Deleted"
            style={{ width: "25px", marginLeft: "10px", marginRight: "10px" }}
          />
          Deleted
        </h5>
        <div
          style={{ marginLeft: "45px", marginRight: "10px", color: "#ff4b4b" }}
        >
          File Deleted Successfully
        </div>
      </span>
    </div>
  );
};
