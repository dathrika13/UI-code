import React, { useState, useRef } from "react";
import {
  FiUpload,
  FiX,
  FiFile,
  FiCheckCircle,
  FiAlertCircle,
} from "react-icons/fi";
import { RiUploadCloud2Line } from "react-icons/ri";
import { useIntl } from "react-intl";

interface FileStatus {
  file: File;
  status: "pending" | "uploading" | "success" | "error";
  progress: number;
}

function MultiSelectFile({
  multifFles,
  setMultiFiles,
  multifileName,
  fileName,
}: {
  multifFles: any;
  setMultiFiles: any;
  multifileName: any;
  fileName: string;
}) {
  const intl = useIntl();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files || []);
    const newFiles: FileStatus[] = selectedFiles.map((file) => ({
      file,
      status: "pending",
      progress: 0,
    }));
    setMultiFiles((prev) => [...prev, ...newFiles]);
  };

  const removeFile = (index: number) => {
    setMultiFiles((prev) => prev.filter((_, i) => i !== index));
  };

  // const uploadFiles = async () => {
  //     setIsUploading(true);

  //     for (let i = 0; i < multifFles.length; i++) {
  //         if (multifFles[i].status === 'success') continue;

  //         setMultiFiles(prev => prev.map((file, index) =>
  //             index === i ? { ...file, status: 'uploading' } : file
  //         ));

  //         try {
  //             await new Promise(resolve => setTimeout(resolve, 1500));
  //             setMultiFiles(prev => prev.map((file, index) =>
  //                 index === i ? { ...file, status: 'success', progress: 100 } : file
  //             ));
  //         } catch (error) {
  //             setMultiFiles(prev => prev.map((file, index) =>
  //                 index === i ? { ...file, status: 'error' } : file
  //             ));
  //         }
  //     }

  //     setIsUploading(false);
  // };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "success":
        return <FiCheckCircle className="text-success" size={20} />;
      case "error":
        return <FiAlertCircle className="text-danger" size={20} />;
      case "uploading":
        return (
          <div
            className="spinner-border spinner-border-sm text-primary"
            role="status"
          >
            <span className="visually-hidden">
              {intl.formatMessage({ id: "Loading..." })}
            </span>
          </div>
        );
      default:
        return <FiFile className="text-secondary" size={20} />;
    }
  };

  return (
    <div className=" col-12  d-flex align-items-center  px-4">
      <div className=" col-12 px-4  w-100">
        <label htmlFor="description" className="text-dark fw-bold mt-2  my-2 ">
          {intl.formatMessage({ id: "Supporting Document" })}
        </label>

        <div
          className=" logo-preview col-12 upload-area  py-2 mb-4 text-center position-relative bg-light-primary "
          onClick={() => fileInputRef.current?.click()}
          style={{
            cursor: "pointer",
            transition: "all 0.2s ease-in-out",
            minHeight: "60px",
          }}
        >
          <div className=" d-flex align-items-center justify-content-center   ">
            <div className="default-logo">
              <RiUploadCloud2Line style={{ width: "35px", height: "35px" }} />
            </div>
            <span className=" upload-text   ">
              {intl.formatMessage({
                id: "Drop your files here or click to browse",
              })}
            </span>
            <span className="text-secondary small ms-2">
              (PDF, DOC, DOCX, TXT)
            </span>
          </div>
          <input
            type="file"
            ref={fileInputRef}
            className="d-none "
            multiple
            onChange={handleFileSelect}
            accept=".csv,.pdf,.doc,.docx,.txt"
            disabled={multifileName && multifileName.length > 0 ? true : false}
          />
        </div>
        {multifFles && multifFles.length > 0 && (
          <div className="mb-4">
            <label
              htmlFor="description"
              className="text-dark fw-bold mt-2  my-2 "
            >
              {intl.formatMessage({ id: "Selected Files" })}
            </label>
            <div className="d-flex flex-wrap gap-2">
              {multifFles.map((file, index) => (
                <div
                  key={index}
                  className="d-flex align-items-center justify-content-between bg-light p-2 rounded"
                >
                  <div className="d-flex align-items-center gap-2">
                    {getStatusIcon(file.status)}
                    <span className="small fw-medium">{file.file.name}</span>
                  </div>
                  <div className="d-flex align-items-center gap-3">
                    {file.status === "uploading" && (
                      <span className="small text-primary">
                        {intl.formatMessage({ id: "Uploading.." })}
                      </span>
                    )}
                    <button
                      onClick={() => removeFile(index)}
                      className="btn btn-link text-secondary p-0 border-0"
                    >
                      <FiX size={20} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {multifileName && multifileName.length > 1 && (
          <div className="mb-4">
            <label
              htmlFor="description"
              className="text-dark fw-bold mt-2  my-2 "
            >
              {intl.formatMessage({ id: "Selected Files" })}
            </label>
            <div className="d-flex flex-wrap gap-2">
              {multifileName.map((file, index) => (
                <>
                  {index !== 0 && (
                    <div
                      key={index}
                      className="d-flex align-items-center justify-content-between bg-light p-2 rounded"
                    >
                      <div className="d-flex align-items-center gap-2">
                        {getStatusIcon("success")}
                        <span className="small fw-medium">
                          {file.name}.{file.fileType}
                        </span>
                      </div>
                    </div>
                  )}
                </>
              ))}
            </div>
          </div>
        )}

        {/* {multifFles.length > 0 && (
                    <button
                        onClick={uploadFiles}
                        disabled={isUploading}
                        className={`btn btn-primary w-100 ${isUploading ? 'disabled' : ''}`}
                    >
                        {isUploading ? 'Uploading...' : 'Upload Files'}
                    </button>
                )} */}
      </div>
    </div>
  );
}

export default MultiSelectFile;
