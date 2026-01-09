export const ProgressBar = ({
  title,
  value,
  color,
  bgColor,
  label = "%",
}: {
  title: string;
  value: number;
  color?: string;
  bgColor?: string;
  label?: string;
}) => {
  return (
    <div className="mb-5">
      <div className="d-flex fw-bold justify-content-between">
        <p>{title}</p>
        <p>
          {value}
          {label}
        </p>
      </div>
      <div
        className="progress"
        style={{ backgroundColor: bgColor, height: 8, color: color }}
      >
        <div
          role="progressbar"
          className="progress-bar"
          aria-valuenow={value}
          aria-valuemin={0}
          aria-valuemax={100}
          style={{ width: `${value}%`, backgroundColor: color }}
        >
          <span className="visually-hidden">{title}</span>
        </div>
      </div>
    </div>
  );
};
