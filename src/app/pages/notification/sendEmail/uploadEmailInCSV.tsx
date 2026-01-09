import { useCallback, useRef, useState } from "react";
import { Button, Modal } from "react-bootstrap";
import toast from "react-hot-toast";
import Papa from "papaparse";
import { FormattedMessage, useIntl } from "react-intl";

const MAX_FILE_LIMIT = 10 * 1024 * 1024;

export const UploadEmailCSVFile = ({ setActiveModel, setCSVData }) => {
  const intl = useIntl();

  const importRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>();
  const [showModal, setShowModal] = useState(true);
  const [dragging, setDragging] = useState(false);
  const handleDragEnter = (e: any) => {
    e.preventDefault();
    setDragging(true);
  };
  const handleDragLeave = () => {
    setDragging(false);
  };

  const handleDrop = (e: any) => {
    e.preventDefault();

    setDragging(false);
    const selectedFile = e.dataTransfer.files[0];
    const type = selectedFile.type.split("/");
    if (type[1] !== "csv") {
      toast.error(<FormattedMessage id="Please select csv file only." />);
      return;
    }
    Papa.parse(selectedFile, {
      header: true, // Treat the first row as headers
      complete: (result) => {
        if (!result.meta.fields) {
          return;
        }
        result.meta.fields[0] = result.meta.fields[0].toLowerCase();
        result.meta.fields[1] = result.meta.fields[1].toLowerCase();
        if (selectedFile && selectedFile?.size < MAX_FILE_LIMIT) {
          if (
            result.meta.fields[0] !== "name" ||
            result.meta.fields[1] !== "email"
          ) {
            toast.error(
              intl.formatMessage({
                id: "File must contains data, first column of name and 2nd column of email",
              }),
            );
            return;
          }
          if (result.data.length > 199) {
            toast.error(
              intl.formatMessage({
                id: "Can't import more than 199 rows in sheet",
              }),
            );
            setSelectedFile(null);
            return;
          }
          setSelectedFile(selectedFile);
          toast.success(
            intl.formatMessage({ id: "File uploaded please save" }),
          );
        } else {
          toast.error(
            intl.formatMessage({
              id: "File size should be less then 10 Mb please try again.",
            }),
          );
        }
      },
      error: (error) => {
        console.error("Error parsing CSV:", error.message);
      },
    });

    if (selectedFile && selectedFile?.size < MAX_FILE_LIMIT) {
      setSelectedFile(selectedFile);
      toast.success(<FormattedMessage id="File uploaded please save" />);
    } else {
      toast.error(
        <FormattedMessage id="File size should be less then 10 Mb please try again." />,
      );
    }
  };

  const handleInputChange = (e: any) => {
    const selectedFile = e.target.files[0];
    if (selectedFile.length === 0) {
      toast.error(<FormattedMessage id="Please select any file." />);
      return;
    }
    const type = selectedFile.type.split("/");
    if (type[type.length - 1] !== "csv") {
      toast.error(<FormattedMessage id="Please select csv file only." />);
      return;
    }
    Papa.parse(selectedFile, {
      header: true, // Treat the first row as headers
      complete: (result) => {
        if (!result.meta.fields) {
          return;
        }
        result.meta.fields[0] = result.meta.fields[0].toLowerCase();
        result.meta.fields[1] = result.meta.fields[1].toLowerCase();
        if (selectedFile && selectedFile?.size < MAX_FILE_LIMIT) {
          if (
            result.meta.fields[0] !== "name" ||
            result.meta.fields[1] !== "email"
          ) {
            toast.error(
              intl.formatMessage({
                id: "File must contains data such as, 1st column of name and 2nd column of email",
              }),
            );
            return;
          }
          if (result.data.length > 199) {
            toast.error(
              intl.formatMessage({
                id: "Can't import more than 199 rows in sheet",
              }),
            );
            setSelectedFile(null);
            return;
          }
          setSelectedFile(selectedFile);
          toast.success(
            intl.formatMessage({ id: "File uploaded please save" }),
          );
        } else {
          toast.error(
            intl.formatMessage({
              id: "File size should be less then 10 Mb please try again.",
            }),
          );
        }
      },
      error: (error) => {
        toast.error(error.message);
        console.error("Error parsing CSV:", error.message);
      },
    });
  };

  const onImport = useCallback(() => {
    importRef.current?.click();
  }, []);

  const handleCloseModal = () => {
    setShowModal(false);
    setActiveModel(false);
  };
  const fileSaveingFun = async () => {
    if (!!selectedFile) {
      try {
        const data = new FormData();
        data.append("file", selectedFile);
        // await mutateAsync(data);
        toast.success(<FormattedMessage id="Email imported successfully" />);
        Papa.parse(selectedFile, {
          header: true, // Treat the first row as headers
          complete: (result) => {
            if (result.data.length > 199) {
              toast.error(
                <FormattedMessage id="Can't import more than 199 rows in sheet" />,
              );
              setSelectedFile(null);
              return;
            }
            setCSVData(result.data);
          },
          error: (error) => {
            console.error("Error parsing CSV:", error.message);
          },
        });
      } catch {
        console.log("Error happend in Reading file");
      }
      setActiveModel(false);
    } else {
      if (!selectedFile) {
        toast.error(<FormattedMessage id="Please select a csv file" />);
      }
      console.log("error  happend in a context api call");
    }
  };

  return (
    <>
      <Modal
        size="lg"
        aria-labelledby="contained-modal-title-vcenter"
        centered
        show={showModal}
        onHide={handleCloseModal}
      >
        <Modal.Header closeButton>
          <Modal.Title>
            <FormattedMessage id="Upload File" />
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="d-flex w-100">
            <>
              <div
                style={{ height: 100 }}
                className={`drag-and-drop w-100 d-flex justfy-content-center align-items-center border border-primary ml-2 flex-column p-3 ${
                  dragging ? "dragging" : ""
                }`}
                onDragOver={(e) => e.preventDefault()}
                onDragEnter={handleDragEnter}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={onImport}
              >
                <div className="m-3">
                  <FormattedMessage id="Upload CSV File +" />
                  <input
                    type="file"
                    name="importFile"
                    ref={importRef}
                    className="d-none"
                    multiple={true}
                    onChange={handleInputChange}
                  />
                </div>
                <label htmlFor="fileInput">
                  {selectedFile ? (
                    <div className="d-flex">
                      <p>{intl.formatMessage({ id: " File Selected" })}:</p>
                      <p>{selectedFile?.name}</p>
                    </div>
                  ) : (
                    <p>
                      {" "}
                      {intl.formatMessage({
                        id: "Drag & drop a file here, or click to select a file",
                      })}
                    </p>
                  )}
                </label>
              </div>
            </>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="primary" onClick={fileSaveingFun}>
            <FormattedMessage id="SAVE" />
          </Button>
          <Button variant="secondary" onClick={handleCloseModal}>
            <FormattedMessage id="CANCEL" />
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};
