import React, { useState, useEffect } from "react";
import { useFormikContext } from "formik";
import { FiUpload } from "react-icons/fi"; // Upload Icon
import "./FileUpload.css";
import { useIntl } from "react-intl";

type FileUploadProps = {
  name: string;
  index: number;
  initialBase64?: string | null | undefined | File; // Base64 from API response
};

const FileUpload: React.FC<FileUploadProps> = ({
  name,
  index,
  initialBase64,
}) => {
  const { setFieldValue } = useFormikContext<any>();
  const intl = useIntl(); // Assuming you have set up react-intl for internationalization
  const [preview, setPreview] = useState<string | null>(null);
  const [isFileUploaded, setIsFileUploaded] = useState(false); // Track manual file upload

  // Set initial preview only if no file is uploaded
  useEffect(() => {
    if (!isFileUploaded && initialBase64) {
      const formattedBase64 =
        typeof initialBase64 === "string" &&
        initialBase64.startsWith("data:image")
          ? initialBase64
          : `data:image/jpeg;base64,${initialBase64}`;

      console.log(`Formatted Base64 for index ${index}:`, formattedBase64);
      setPreview(formattedBase64);
    }
  }, [initialBase64, isFileUploaded]); // Re-run only if API response changes and no manual file upload

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        console.log("Uploaded File:", file);
        setPreview(reader.result as string); // Update preview
        setIsFileUploaded(true); // Mark file as uploaded
        setFieldValue(`${name}.${index}.imageValue`, file); // Store file in Formik
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="file-upload-container">
      <label className="file-upload-box">
        <input
          type="file"
          accept="image/*"
          className="d-none"
          onChange={handleFileChange}
        />
        {!preview ? (
          <div className="upload-content">
            <FiUpload size={30} color="#555" />
            <p>
              {intl.formatMessage({
                id: "Click to upload image",
              })}
            </p>
          </div>
        ) : (
          <img src={preview} alt="Uploaded" className="preview-image" />
        )}
      </label>
    </div>
  );
};

export default FileUpload;
