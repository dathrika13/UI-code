import { forwardRef } from "react";

interface CustomToggleProps {
  children: React.ReactNode;
  onClick: (e: React.MouseEvent<HTMLSpanElement, MouseEvent>) => void;
}

const CustomToggle = forwardRef<HTMLSpanElement, CustomToggleProps>(
  ({ children, onClick }, ref) => (
    <span
      ref={ref}
      onClick={(e) => {
        e.preventDefault();
        onClick(e);
      }}
      style={{ cursor: "pointer" }}
    >
      {children}
    </span>
  ),
);

export default CustomToggle;
