import { color } from "@amcharts/amcharts5";
import { useState, useRef, useEffect } from "react";

const EditableCell = ({
  value,
  onSave,
  fieldName,
  item,
  formatter = (val) => val,
  validator = (val) => true,
  prefix = "",
  suffix = "",
  type = "text",
  options = {},
  valueMode,
  allocationColor,
  scoreColor,
  totalCo2Color,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(value);
  const [scoreColorBorder, setScoreColorBorder] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Focus on the input when entering edit mode
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select(); // Select all text for easy editing
    }
  }, [isEditing]);
  useEffect(() => {
    // Update edit value if the prop value changes
    setEditValue(value);
  }, [value]);

  const handleClick = () => {
    setIsEditing(true);
    setEditValue(value);
  };

  const handleBlur = () => {
    if (isEditing) {
      handleSave();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSave();
    } else if (e.key === "Escape") {
      setIsEditing(false);
    }
  };

  const handleSave = () => {
    if (validator(editValue)) {
      setIsEditing(false);
      if (editValue !== value) {
        onSave(item, fieldName, editValue, options);
      }
    }
  };

  const handleChange = (e) => {
    setEditValue(e.target.value);
  };

  // Determine appropriate input type
  const getInputType = () => {
    if (type === "number") return "number";
    if (type === "date") return "date";
    return "text";
  };

  if (isEditing) {
    return (
      <input
        ref={inputRef}
        className="form-control form-control-sm"
        value={editValue}
        onChange={handleChange}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        type={getInputType()}
        min={type === "number" ? "0" : undefined}
        style={{ width: "100px" }}
      />
    );
  }

  // if(value )

  console.log("colors", item, allocationColor, scoreColor, totalCo2Color);

  return (
    <span
      className={`fw-normal d-inline-block ${item?.allocation > 0 ? "text-dark" : item?.allocation >= 50 ? "text-dark" : "text-dark"} ${item?.totalCo2 > 0 ? "text-dark" : item?.totalCo2 >= 50 ? "text-dark" : "text-dark"} `}
      style={{ color: "#848584", cursor: "pointer" }}
      onClick={handleClick}
    >
      <p
        className={`${
          valueMode === "score" &&
          ` px-3 rounded
          ${item?.score < 0 ? "text-dark" : item?.score <= 50 ? "text-dark " : "text-dark"}
          ${item?.score < 0 ? "" : item?.score <= 50 ? "" : ""}
          `
        } m-0`}
      >
        {value !== undefined && value !== null
          ? `${prefix}${formatter(value)}${suffix}`
          : ""}
      </p>
    </span>
  );
};

export default EditableCell;
