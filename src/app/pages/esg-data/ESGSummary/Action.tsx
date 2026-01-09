import clsx from "clsx";

const Action = ({ title, className }) => {
  return (
    <div
      className={clsx("badge ms-auto my-1 me-1", className)}
      style={{ textAlign: "left", width: "max-content" }}
    >
      {title}
    </div>
  );
};

export default Action;
