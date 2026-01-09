import React, { useState, useRef, useEffect } from "react";
import { Field, ErrorMessage, FormikProps } from "formik";
import { MdFormatColorFill } from "react-icons/md"; // Excel-like color icon
import "./ColorPicker.css"; // Add CSS for styling
import { useIntl } from "react-intl";
const predefinedColors = [
  "#FFFFFF",
  "#F28B82",
  "#FFAB91",
  "#FFCC80",
  "#FFD180",
  "#FFF59D",
  "#FFF9C4",
  "#C8E6C9",
  "#A5D6A7",
  "#81C784",
  "#80DEEA",
  "#81D4FA",
  "#B3E5FC",
  "#CE93D8",
  "#E1BEE7",
  "#F8BBD0",
  "#FFD3B6",
  "#FBE9E7",
  "#EFEBE9",
  "#FCE4EC",
  "#E3F2FD",
  "#B2DFDB",
  "#B2EBF2",
  "#D7FFF1",
  "#D9F7BE",
  "#DCEDC8",
  "#AED581",
  "#D1C4E9",
  "#E6EE9C",
  "#FFF9C4",
  "#FFE0B2",
  "#FFCCBC",
  "#F5F5F5",
  "#F3E5F5",
  "#FFECB3",
  "#D7CCC8",
];
interface ColorPickerProps {
  formik: FormikProps<any>;
  view: string | undefined;
}

const ColorPicker: React.FC<ColorPickerProps> = ({ formik, view }) => {
  const intl = useIntl();
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown if clicked outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleColorSelect = (color: string) => {
    console.log(color);
    formik.setFieldValue("color", color);
    setShowDropdown(false);
  };

  return (
    <div className="color-picker-container">
      <label htmlFor="color" className="form-label">
        {intl.formatMessage({
          id: "Color",
        })}
      </label>

      <div className="d-flex align-items-center">
        {/* Color Preview Box */}
        <div />

        {/* Excel-Like Color Picker Icon */}
        <button
          type="button"
          className="color-dropdown-btn color-box"
          style={{ backgroundColor: formik.values.color }}
          onClick={() => setShowDropdown(!showDropdown)}
          onMouseEnter={() => setShowDropdown(!showDropdown)}
          // onMouseOut={() => setShowDropdown(!showDropdown)}
          disabled={view === "view"}
          title="Choose color"
        >
          {/* <MdFormatColorFill size={24} /> */}
        </button>
      </div>

      {/* Color Dropdown */}
      {showDropdown && (
        <div className="color-dropdown" ref={dropdownRef}>
          {predefinedColors.map((color, index) => (
            <div
              key={index}
              className="color-option"
              style={{ backgroundColor: color }}
              onClick={() => handleColorSelect(color)}
            />
          ))}
        </div>
      )}

      {/* Formik Error Message */}
      <ErrorMessage name="color" component="div" className="invalid-feedback" />
    </div>
  );
};

export default ColorPicker;
