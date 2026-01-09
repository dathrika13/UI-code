import clsx from "clsx";
import SAPIcon from "./icons/sap-icon.png";
import { useIntl } from "react-intl";

export const ESGCard = ({ data }) => {
  const intl = useIntl();

  // const navigate = useNavigate();

  return (
    <div className={clsx("col-6 my-2")} style={{ minHeight: 140 }}>
      <div
        onClick={() => {
          // if (Capacitor.getPlatform() === "web") {
          //   return;
          // }
          // navigate(`/collect?type=${data.title}`);
        }}
        style={{ width: "100%", height: "100%" }}
        className={clsx("bg-white card d-flex border", data.border)}
      >
        {data.action}
        <div className="d-flex align-items-center h-100 mx-2">
          {data.sapIcon && ( // Conditionally render SAP icon
            <img
              src={SAPIcon}
              alt="SAP"
              style={{
                width: 50,
                height: 60,
                position: "absolute",
                top: -13,
                left: 5,
              }}
            />
          )}
          <div style={{ width: 50, height: 50 }}>{data.logo}</div>
          <div className="ms-3 ms-md-6">
            <p className="fw-bold fs-6 fs-md-4 m-0">{data.title}</p>
            <p className="m-0 fs-8 fs-md-6 text-truncate">
              {intl.formatMessage({ id: "used" })}{" "}
              <span className="fw-bold">{data.used}</span>
            </p>
            <p className="fs-7 text-muted">
              {intl.formatMessage({ id: "Co2 Emissions" })}
            </p>
            <p className="badge badge-warning">{data.emissions}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
