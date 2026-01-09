import React, { useState } from "react";
import Fileupload from "./Fileupload";
import { Button } from "react-bootstrap";
import { FormattedMessage } from "react-intl";
import { FiUploadCloud } from "react-icons/fi";

const FileUploadButton = ({ name, component }) => {
  const [fileButtonClicked, setFileButtonClicked] = useState(false);

  const fileUploadButtonFunct = () => {
    setFileButtonClicked(true);
  };

  return (
    <div className="d-flex ">
      <Button
        onClick={() => fileUploadButtonFunct()}
        className="btn btn-primary"
      >
        <FiUploadCloud className="fs-1 mx-2" />
        {component === "projectTracker" ? (
          <FormattedMessage id="Upload Image" />
        ) : (
          <FormattedMessage id="File Upload Attachments +" />
        )}
      </Button>
      {fileButtonClicked && (
        <Fileupload
          setFileButtonClicked={setFileButtonClicked}
          component={component}
        />
      )}
    </div>
  );
};

export default FileUploadButton;
