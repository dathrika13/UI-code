import React, { useState } from "react";
import { useFormik, FormikProvider, Form, ErrorMessage } from "formik";
import { useIntl } from "react-intl";
interface FormValues {
  tags: string[];
}
const TagsInput: React.FC<{
  inputContainer?: boolean;
  name: string;
  value: string[];
  disabled?: boolean;
  onChange: (tags: string[]) => void;
  onBlur: () => void;
}> = ({ name, value, onChange, onBlur, disabled, inputContainer }) => {
  const intl = useIntl();
  const [inputValue, setInputValue] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  console.log(value);
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && inputValue.trim()) {
      e.preventDefault();
      if (!value.includes(inputValue.trim())) {
        onChange([...value, inputValue.trim()]);
      }
      setInputValue("");
    }
  };

  const handleBlur = () => {
    setIsFocused(false);
    if (inputValue.trim() && !value.includes(inputValue.trim())) {
      onChange([...value, inputValue.trim()]);
    }
    setInputValue("");
    onBlur();
  };

  const handleRemoveTag = (tagToRemove: string, index: number) => {
    onChange(value?.filter((tag, i) => i !== index));
  };

  return (
    <div
      className={`form-control d-flex align-items-center flex-wrap gap-2   ${
        inputContainer ? "" : isFocused ? "shadow border-primary" : ""
      }`}
      style={{
        minHeight: "calc(1.5em + 1.35rem + 3px)", // Adjust to match standard input height
        border: "1px solid #ced4da",
        borderRadius: "0.375rem",
        padding: "0.375rem 0.75rem",
        transition: "box-shadow 0.2s, border-color 0.2s",
        width: `${inputContainer ? "20.3rem" : ""}`,
        marginLeft: `${inputContainer ? "1.1rem" : ""}`,
      }}
      onClick={() => document.getElementById(`${name}-input`)?.focus()}
    >
      {value.length > 0 &&
        value?.map((tag, index) => (
          <span
            key={index}
            className="badge bg-primary text-white d-flex align-items-center"
            style={{
              padding: "0.375rem 0.75rem",
              fontSize: "0.875rem",
              borderRadius: "1rem",
            }}
          >
            {tag}
            <button
              disabled={disabled}
              type="button"
              className="btn-close btn-close-white ms-2"
              style={{ fontSize: "0.6rem" }}
              onClick={() => handleRemoveTag(tag, index)}
            ></button>
          </span>
        ))}
      <input
        disabled={disabled}
        id={`${name}-input`}
        name={name}
        type="text"
        className="border-0 flex-grow-1  "
        placeholder={intl.formatMessage({ id: "Add a tag..." })}
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        onFocus={() => setIsFocused(true)}
        onBlur={handleBlur}
        style={{
          outline: "none",
          boxShadow: "none",
        }}
      />
    </div>
  );
};

export default TagsInput;
