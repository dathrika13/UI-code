const colors = {
  "Scope 1": {
    color: "#FE7777",
    bgColor: "#FCDADA",
  },
  "Scope 2": {
    color: "#042E96",
    bgColor: "#C1D3FF",
  },
  "Scope 3": {
    color: "#FEB803",
    bgColor: "#FBE4BE",
  },
  "Energy Use": {
    color: "#9357E9",
    bgColor: "#D7C1F5",
  },
};

export const EmissionBar = ({
  title,
  value,
}: {
  title: string;
  value: number;
}) => {
  const color = colors[title] ?? {};
  return (
    <div className="">
      <div className="d-flex fw-bold justify-content-between">
        <p>{title}</p>
        <p>{value}%</p>
      </div>
      <div
        className="progress"
        style={{
          backgroundColor: color.bgColor,
          height: 8,
          color: color.color,
        }}
      >
        <div
          role="progressbar"
          className="progress-bar"
          aria-valuenow={value}
          aria-valuemin={0}
          aria-valuemax={100}
          style={{ width: `${value}%`, backgroundColor: color.color }}
        >
          <span className="visually-hidden">{title}</span>
        </div>
      </div>
    </div>
  );
};
