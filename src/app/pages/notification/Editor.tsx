import { useState } from "react";
import { useField } from "formik";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { FormattedMessage, useIntl } from "react-intl";

interface EditorProps {
  name: string;
  isEditMode?: boolean;
}

export const Editor = ({ name, isEditMode }: EditorProps) => {
  const intl = useIntl();
  const [fieldProps, meta, helper] = useField(name);
  const [hasTyped, setHasTyped] = useState(!!fieldProps.value); // Check if value exists on mount

  const handleChange = (value: string) => {
    if (!hasTyped && value.trim()) {
      setHasTyped(true); // Remove placeholder once user types
    }
    console.log(value, "from editir");
    helper.setValue(value.trim() ? value : ""); // Prevent saving empty/whitespace values
  };

  return (
    <ReactQuill
      className="w-auto h-100"
      tabIndex={-1}
      value={fieldProps.value}
      onChange={handleChange}
      theme="snow"
      readOnly={isEditMode}
      placeholder={
        !hasTyped ? intl.formatMessage({ id: "Write details here..." }) : ""
      }
      modules={{
        toolbar: [
          ["bold", "italic", "underline", "strike"],
          ["blockquote", "code-block"],
          ["link", "image", "video"],
          [{ header: 1 }, { header: 2 }],
          [{ list: "ordered" }, { list: "bullet" }],
          [{ script: "sub" }, { script: "super" }],
          [{ indent: "-1" }, { indent: "+1" }],
          [{ direction: "rtl" }],
          [{ size: ["small", false, "large", "huge"] }],
          [{ header: [1, 2, 3, 4, 5, 6, false] }],
          [{ color: [] }, { background: [] }],
          [{ font: [] }],
          [{ align: [] }],
          ["clean"],
          ["table"],
        ],
      }}
    />
  );
};
