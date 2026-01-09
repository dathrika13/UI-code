import { useCallback, useEffect, useRef, useState } from "react";
import { Button, Modal } from "react-bootstrap";
import FilesList from "./FilesList";
import {
  getUploadedFiles,
  getcontextApiCall,
  useCreateUploadfile,
  useCreateUploadfileForProjectTracker,
} from "../api";
import { useAuth } from "../../../modules/auth";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { FormattedMessage, useIntl } from "react-intl";

const MAX_FILE_LIMIT = 10 * 1024 * 1024;

const Fileupload = ({ setFileButtonClicked, component }) => {
  const { currentUser } = useAuth();
  const intl = useIntl();
  const importRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>();
  const [showModal, setShowModal] = useState(true);
  const [textAreaState, setTextAreaState] = useState("");
  const [contextData, setContextData] = useState<any>(null);
  const { data, isPending: isLoading, mutateAsync } = useCreateUploadfile();
  const {
    data: projectTracker,
    isPending: isLoadingProjectImag,
    mutateAsync: projectTrackerUploadApi,
  } = useCreateUploadfileForProjectTracker();

  const [dragfiled, setDragfield] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [loader, setLoader] = useState<boolean>(false);
  const currentUserName = currentUser?.userName || "";
  // const { data: listData } = useQuery({
  //   queryKey: ["get-uploadedFiles-data"],
  //   queryFn: getUploadedFiles,
  // });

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

    if (selectedFile && selectedFile?.size < MAX_FILE_LIMIT) {
      setSelectedFile(selectedFile);
      toast.success(intl.formatMessage({ id: "File uploaded" }));
    } else {
      toast.error(
        intl.formatMessage({
          id: "File size should be less then 10 Mb please try again.",
        }),
      );
    }
  };

  const handleInputChange = (e: any) => {
    const selectedFile = e.target.files[0];
    if (selectedFile.length === 0) {
      toast.error(intl.formatMessage({ id: "Please select any file." }));
      return;
    }

    if (selectedFile && selectedFile?.size < MAX_FILE_LIMIT) {
      setSelectedFile(selectedFile);
      // toast.success(intl.formatMessage({ id: "File uploaded" }));
    } else {
      toast.error(
        intl.formatMessage({
          id: "File size should be less then 10 Mb please try again.",
        }),
      );
    }
  };

  const onImport = useCallback(() => {
    importRef.current?.click();
  }, []);

  const handleCloseModal = () => {
    setShowModal(false);
    setFileButtonClicked(false);
  };

  const contextApiCall = async () => {
    const contextApiCallData = await getcontextApiCall({ currentUserName });
    setContextData(contextApiCallData);
  };
  useEffect(() => {
    contextApiCall();
  }, []);
  const fileSaveingFun = async () => {
    console.log(component, "com po");

    if (currentUserName !== undefined) {
      if (textAreaState === "" || selectedFile === undefined) {
        toast.error(
          intl.formatMessage({
            id: "File and description need for the save !",
          }),
        );
        return;
      }

      if (!!selectedFile && textAreaState !== "" && contextData !== null) {
        const descritionProject = textAreaState;
        const tenantIdProject = currentUser?.tenantId;
        try {
          setLoader(true);
          const data = new FormData();
          data.append("file", selectedFile);
          data.append("description", textAreaState);
          data.append("entityId", "0");
          data.append("entityType", "Document");
          // data.append("type", contextData?.type);
          // data.append("fileType", selectedFile?.type);
          data.append("tenantId", contextData?.tenantId);
          data.append("userName", contextData?.userName);

          if (component !== "projectTracker") {
            const response = await mutateAsync(data);
          } else {
            const dataProjectTracker = new FormData();
            dataProjectTracker.append("file", selectedFile);
            dataProjectTracker.append("description", textAreaState);
            dataProjectTracker.append("tenantId", contextData?.tenantId);
            const response = await projectTrackerUploadApi(dataProjectTracker);
          }
          setLoader(false);
          setSelectedFile(null);
          setTextAreaState("");
          toast.success(intl.formatMessage({ id: "File uploaded" }));
          setShowModal(false);
          setFileButtonClicked(false);
        } catch (error: any) {
          toast.error(error.message);
          setLoader(false);
        }
      }
      setShowModal(false);
      setFileButtonClicked(false);
    } else {
      toast.error(
        intl.formatMessage({
          id: "Not uploaded something is missing or wrong",
        }),
      );
      return;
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
                  <FormattedMessage id="Upload File" />+
                  <input
                    type="file"
                    name="importFile"
                    ref={importRef}
                    className="d-none"
                    // accept=".csv,.pdf"
                    multiple={true}
                    // onChange={(event) => {
                    //   const files = event.target.files;
                    //   if (files?.length === 0) {
                    //     alert("Please select any file.");
                    //     return;
                    //   }
                    //   const file = files?.item(0);
                    //   setSelectedFile(file);
                    // }}
                    onChange={handleInputChange}
                  />
                </div>
                <label htmlFor="fileInput">
                  {selectedFile ? (
                    <div className="d-flex">
                      <p> {intl.formatMessage({ id: "File Selected" })}:</p>
                      <p> {intl.formatMessage({ id: "File Selected" })}:</p>
                      <p>{selectedFile?.name}</p>
                    </div>
                  ) : (
                    <p>
                      {component === "projectTracker" ? (
                        <>
                          {intl.formatMessage({
                            id: "Drag & drop a Project image here, or click to select a image",
                          })}
                        </>
                      ) : (
                        <>
                          {intl.formatMessage({
                            id: "Drag & drop a file here, or click to select a file",
                          })}
                        </>
                      )}
                    </p>
                  )}
                </label>
              </div>
            </>
          </div>

          <>
            <div>
              <textarea
                rows={3}
                onChange={(e) => setTextAreaState(e.target.value)}
                placeholder={intl.formatMessage({ id: "Add Description" })}
                className="w-100 border mt-2 fs-2"
              />
            </div>
          </>

          {component !== "projectTracker" ? (
            <>
              <FilesList />
            </>
          ) : (
            <></>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="primary" onClick={fileSaveingFun}>
            {loader && (
              <span
                className="spinner-border spinner-border-sm"
                role="status"
                aria-hidden="true"
              ></span>
            )}{" "}
            {!loader ? (
              <FormattedMessage id="SAVE" />
            ) : (
              <FormattedMessage id="SAVING..." />
            )}
          </Button>
          <Button variant="secondary" onClick={handleCloseModal}>
            <FormattedMessage id="CANCEL" />
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default Fileupload;
