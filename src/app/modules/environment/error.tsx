import { useIntl } from "react-intl";

export const Error = (): JSX.Element => {
  const intl = useIntl();

  return (
    <div
      style={{
        textAlign: "center",
        justifyContent: "center",
        lineHeight: "50vh",
        color: "darkslategrey",
      }}
    >
      {intl.formatMessage({ id: "Error in Loading data" })}
    </div>
  );
};
