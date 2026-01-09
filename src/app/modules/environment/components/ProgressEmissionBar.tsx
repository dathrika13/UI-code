import clsx from "clsx";

export const ProgressEmissionBar = ({
  commonDataAllkpis,
  title,
  value,
  color,
  bgColor,
  className,
  showPercent = true,
  displayValue,
  valueClass,
  showProgress = true,
  answerValue,
}: {
  commonDataAllkpis?: any;
  title: string;
  value: string | number;
  displayValue?: string;
  color?: string;
  bgColor?: string;
  className?: string;
  showPercent?: boolean;
  valueClass?: string;
  showProgress?: boolean;
  answerValue?: any;
}) => {
  return (
    <div className={clsx(" w-100 mb-2", className)}>
      <div className="d-flex fw-bold justify-content-between gap-1">
        <p className={clsx("mb-0 py-2 fs-5", valueClass)}>{title}</p>
        {showProgress && (
          <p className={clsx("mb-0 py-2 fs-5", valueClass)}>
            {displayValue
              ? displayValue
              : commonDataAllkpis &&
                `${answerValue} / ${commonDataAllkpis?.length}`}
            {/* {showPercent ? "%" : ""} */}
          </p>
        )}
      </div>

      {showProgress && (
        <div
          className="progress"
          style={{ backgroundColor: bgColor, height: 8, color: color }}
        >
          <div
            role="progressbar"
            className="progress-bar"
            aria-valuenow={Number(value)}
            aria-valuemin={0}
            aria-valuemax={100}
            style={{ width: `${value}%`, backgroundColor: color }}
          >
            <span className="visually-hidden fs-">{title}</span>
          </div>
        </div>
      )}
    </div>
  );
};
