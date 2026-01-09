import { forwardRef } from "react";
import { Dropdown } from "react-bootstrap";
import { BsThreeDotsVertical } from "react-icons/bs";
import { useIntl } from "react-intl";
import attachmentIcon from "../../../assets/More.svg";
import { PiDotsThreeVerticalBold } from "react-icons/pi";
interface CustomDropdownProps {
  options: { label: string; onClick: () => void; className?: string }[];
  icon?: React.ReactNode;
  iconStyle?: React.CSSProperties;
  className?: string;
  menuStyle?: React.CSSProperties;
  itemStyle?: React.CSSProperties;
  hoverColor?: string;
  bgColor?: string;
}

// Custom Toggle (Removes caret)
const CustomToggle = forwardRef<HTMLSpanElement, any>(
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

const CustomDropdown: React.FC<CustomDropdownProps> = ({
  options,
  icon = <BsThreeDotsVertical />, // Default to three-dot icon
  iconStyle = { color: "black", fontSize: "25px" }, // Default icon color & size
  className = "", // Default empty class
  menuStyle = {
    borderRadius: "6px",
    boxShadow: "0px 4px 6px rgba(0, 0, 0, 0.1)",
  }, // Default menu style
  itemStyle = { padding: "8px 12px", fontSize: "14px" }, // Default item style
  hoverColor = "#f1f1f1", // Default hover background
  bgColor = "#fff", // Default dropdown background
}) => {
  return (
    <Dropdown className={className} style={{ display: "inline-block" }}>
      <Dropdown.Toggle as={CustomToggle}>
        <span style={iconStyle}>
          {" "}
          {/* <img src={attachmentIcon} alt="" /> */}
          <PiDotsThreeVerticalBold />
        </span>
      </Dropdown.Toggle>

      <Dropdown.Menu style={{ backgroundColor: bgColor, ...menuStyle }}>
        {options.map((option, index) => (
          <Dropdown.Item
            key={index}
            onClick={option.onClick}
            className={option.className}
            style={{ ...itemStyle, transition: "background 0.3s" }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.backgroundColor = hoverColor)
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.backgroundColor = bgColor)
            }
          >
            {option.label}
          </Dropdown.Item>
        ))}
      </Dropdown.Menu>
    </Dropdown>
  );
};

export default CustomDropdown;

function ExampleForUse() {
  const intl = useIntl();
  return (
    <>
      {/* // Use example
    // 1. with full custome style and classname  */}
      <CustomDropdown
        options={[
          {
            label: intl.formatMessage({ id: "Create Action Plan" }),
            onClick: () => console.log("Create Action Plan"),
          },
          {
            label: intl.formatMessage({ id: "Start Engagement" }),

            onClick: () => console.log("Start Engagement"),
          },
          {
            label: intl.formatMessage({ id: "AI Assistant" }),
            onClick: () => console.log("AI Assistant"),
          },
          {
            label: intl.formatMessage({ id: "Edit" }),
            onClick: () => console.log("Edit"),
          },
          {
            label: intl.formatMessage({ id: "Delete" }),
            onClick: () => console.log("Delete"),
            className: "text-danger",
          },
        ]}
        icon={<i className="bi bi-list" />} // Bootstrap list icon
        iconStyle={{ color: "blue", fontSize: "22px" }}
        className="my-custom-dropdown"
        menuStyle={{ borderRadius: "10px", backgroundColor: "#f8f9fa" }}
        itemStyle={{ padding: "10px 15px", fontSize: "16px" }}
        hoverColor="#e0e0e0"
        bgColor="#ffffff"
      />
      {/* // 2. with only option */}
      <CustomDropdown
        options={[
          {
            label: intl.formatMessage({ id: "Create Action Plan" }),
            onClick: () => console.log("Create Action Plan"),
          },
          {
            label: intl.formatMessage({ id: "Start Engagement" }),
            onClick: () => console.log("Start Engagement"),
          },
          {
            label: intl.formatMessage({ id: "AI Assistant" }),
            onClick: () => console.log("AI Assistant"),
          },
          {
            label: intl.formatMessage({ id: "Edit" }),
            onClick: () => console.log("Edit"),
          },
          {
            label: intl.formatMessage({ id: "Delete" }),
            onClick: () => console.log("Delete"),
            className: "text-danger",
          },
        ]}
      />
    </>
  );
}
