export const StatusPill = ({
  title,
  variant = "secondary",
}: {
  title: string;
  variant?: string;
}) => {
  return <span className={`badge badge-${variant}`}>{title}</span>;
};
