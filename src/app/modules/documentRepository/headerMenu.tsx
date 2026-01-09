import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import { CreateFolder, uploadDocumentsList } from "./api";
import {
  Button,
  ButtonGroup,
  Dropdown,
  Modal,
  OverlayTrigger,
  Tooltip,
} from "react-bootstrap";
import toast from "react-hot-toast";
import { Table } from "@tanstack/react-table";
import { FormattedMessage, useIntl } from "react-intl";
import { Formik, Form as FormikForm } from "formik";
import { FormikInput } from "@/app/components";
import { useAuth } from "../auth";
import "../../../../public/buttonStyles.css";
import upload from "/Upload 1.svg";
import importFile from "/importFile.svg";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Filetype } from "@/app/pages/my-request/helper";
import { uploadRequestDocumentsList } from "@/app/pages/my-request/api";

export const UpLoadDocs = ({
  refetch,
  parentFolder,
  modalsOpen = false,
  metricsInfo,
  uploadIdFlag,
  supplierData,
}) => {
  const intl = useIntl();
  const { currentUser, setIsloader } = useAuth();
  const navigate = useNavigate();

  const [modelShow, setModalShow] = useState(false);
  const importRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>();
  const [showModal, setShowModal] = useState(modalsOpen);
  const [showRedirectPrompt, setShowRedirectPrompt] = useState(false);
  const [textAreaState, setTextAreaState] = useState("");
  const [description, setDescription] = useState(false);
  const fileRef = useRef<any | null>();
  const queryClient = useQueryClient();
  const [dragging, setDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const page = queryParams.get("page");

  console.log(metricsInfo, "metricsInfo");

  // console.log(location);
  // useEffect(() => {
  //   setDescription(false);
  //   if (page === "attach-document") {
  //     setShowModal(true);
  //   }
  // }, [location, modalsOpen]);

  // const uploadFileMutation = useMutation({
  //   mutationKey: ["upload-file-mutation"],
  //   mutationFn: uploadDocumentsList,
  //   onSuccess: (data) => {
  //     queryClient.invalidateQueries({
  //       queryKey: ["fetch-document-api"],
  //     });
  //     setSuccessMessage("File uploaded successfully");
  //   },
  //   onError: (err) => {
  //     setFailureMessage("Error in uploading file");
  //   },
  // });

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
  };
  const handleInputChange = (e: any) => {
    const selectedFile = e.target.files[0];
    if (selectedFile.length === 0) {
      toast.error(intl.formatMessage({ id: "Please select any file." }));

      return;
    } else if (
      Filetype(selectedFile) !== "docx" &&
      Filetype(selectedFile) !== "xlsx" &&
      Filetype(selectedFile) !== "pdf" &&
      metricsInfo?.id
    ) {
      toast.error("Only docs, excel & pdf files are allowed");
      return;
    } else {
      setSelectedFile(selectedFile);
      setShowRedirectPrompt(true);
    }
  };

  const [newFolderModel, setNewFolderModel] = useState(false);

  const createNewFolderModel = () => {
    setNewFolderModel(true);
    setShowRedirectPrompt(true);
    // navigate("/setup/folders");
  };
  const handleRedirectYes = () => {
    // Pass the selectedFile in the navigation state

    navigate("?page=request&place=create-request", { state: { selectedFile } });
  };
  const handleRedirectCancel = () => {
    // Dismiss the prompt, so the textarea (and save option) reappear
    setShowRedirectPrompt(false);
  };
  const handleCloseModal = () => {
    setNewFolderModel(false);
    setShowModal(false);
    setSelectedFile(null);
    setTextAreaState("");
    setShowRedirectPrompt(false);

    // if (location.search === "?page=attach-document") {
    //   //  navigate(-1);
    // }
  };

  const modalCall = () => {
    setDescription(true);
    setShowModal(true);
  };
  console.log(uploadIdFlag, "metr");

  const onImport = useCallback(() => {
    importRef.current?.click();
  }, []);

  const handleFileSelect = () => {
    fileRef.current.click();
  };
  // const fileSaveingFun = async () => {
  //   console.log(parentFolder.split("/").slice(1).join("/"), "check document");

  //   let usernameLogin = currentUser?.userName.toString()
  //     ? currentUser?.userName.toString()
  //     : new Blob();

  //   let folderPath =
  //     page === "attach-document" || metricsInfo?.id
  //       ? "Questionnaire"
  //       : parentFolder.split("/").slice(1).join("/");
  //   let tid = currentUser?.tenantId.toString()
  //     ? currentUser?.tenantId.toString()
  //     : new Blob();
  //   // if (page === "attach-document") {
  //   //   usernameLogin = "tweadmin";
  //   //   tid = "6244";
  //   //   folderPath = "DocumentRepo";
  //   // }

  //   if (!!selectedFile && page === "attach-document") {
  //     try {
  //       setIsloader(true);
  //       const data = new FormData();
  //       data.append("file", selectedFile);
  //       data.append("description", "");
  //       data.append("username", usernameLogin);
  //       data.append("folderPath", folderPath);
  //       data.append("tenantId", tid);
  //       await uploadDocumentsList(data, parentFolder);
  //       toast.success(intl.formatMessage({ id: "File Uploaded" }));
  //       refetch();
  //       setShowModal(false);
  //       setSelectedFile(null);
  //       setTextAreaState("");
  //     } catch {
  //       toast.error(intl.formatMessage({ id: "Error happend in Api call" }));
  //     } finally {
  //       setIsloader(false);
  //     }
  //   } else if (!!selectedFile && textAreaState !== "") {
  //     try {
  //       setIsloader(true);
  //       const data = new FormData();
  //       data.append("file", selectedFile);
  //       data.append("description", textAreaState);
  //       data.append("username", usernameLogin);
  //       data.append(
  //         "folderPath",
  //         uploadIdFlag === "supplierId" ? "Questionnaire" : folderPath,
  //       );
  //       data.append(
  //         "tenantId",
  //         uploadIdFlag === "supplierId"
  //           ? metricsInfo?.id
  //             ? String(metricsInfo?.id)
  //             : tid
  //           : tid,
  //       );
  //       await uploadDocumentsList(data, parentFolder);
  //       toast.success(intl.formatMessage({ id: "File Uploaded" }));
  //       refetch();
  //       setShowModal(false);
  //       setSelectedFile(null);
  //       setTextAreaState("");
  //     } catch {
  //       toast.error(intl.formatMessage({ id: "Error happend in Api call" }));
  //     } finally {
  //       setIsloader(false);
  //     }
  //   } else {
  //     toast.error(intl.formatMessage({ id: "File and Description is must" }));
  //   }
  // };

  const fileSaveingFun = async () => {
    console.log(parentFolder.split("/").slice(1).join("/"), "check document");

    let usernameLogin = currentUser?.userName.toString()
      ? currentUser?.userName.toString()
      : new Blob();

    let folderPath =
      page === "attach-document" || metricsInfo?.id
        ? "Questionnaire"
        : parentFolder.split("/").slice(1).join("/");
    let tid = currentUser?.tenantId.toString()
      ? currentUser?.tenantId.toString()
      : new Blob();
    // if (page === "attach-document") {
    //   usernameLogin = "tweadmin";
    //   tid = "6244";
    //   folderPath = "DocumentRepo";
    // }

    if (!!selectedFile && page === "attach-document") {
      try {
        setIsloader(true);
        if (page !== "attach-document") {
          const newdata = new FormData();
          newdata.append("keyword", "Q");
          newdata.append("file", selectedFile);
          newdata.append("tenantId", tid);
          await uploadRequestDocumentsList(newdata, folderPath);
        } else {
          const data = new FormData();
          data.append("file", selectedFile);
          data.append("description", "");
          data.append("username", usernameLogin);
          data.append("folderPath", folderPath);
          data.append("tenantId", tid);
          await uploadDocumentsList(data, parentFolder);
        }
        toast.success(intl.formatMessage({ id: "File Uploaded" }));
        refetch();
        setShowModal(false);
        setSelectedFile(null);
        setTextAreaState("");
      } catch {
        toast.error(intl.formatMessage({ id: "Error happend in Api call" }));
      } finally {
        setIsloader(false);
      }
    } else if (!!selectedFile && textAreaState !== "") {
      try {
        setIsloader(true);
        const data = new FormData();
        data.append("file", selectedFile);
        data.append("description", textAreaState);
        data.append("username", usernameLogin);
        data.append("folderPath", folderPath);
        data.append(
          "tenantId",
          uploadIdFlag === "supplierId"
            ? metricsInfo?.id
              ? String(metricsInfo?.id)
              : tid
            : tid,
        );
        if (metricsInfo?.id || supplierData?.supplierData) {
          const newdata = new FormData();
          newdata.append("keyword", "Q");
          newdata.append("file", selectedFile);
          newdata.append("description", textAreaState);
          newdata.append(
            "tenantId",
            metricsInfo?.id ? metricsInfo?.id : supplierData?.supplierData?.id,
          );
          await uploadRequestDocumentsList(newdata, folderPath);
        } else {
          await uploadDocumentsList(data, parentFolder);
        }
        toast.success(intl.formatMessage({ id: "File Uploaded" }));
        refetch();
        setShowModal(false);
        setSelectedFile(null);
        setTextAreaState("");
      } catch {
        toast.error(intl.formatMessage({ id: "Error happend in Api call" }));
      } finally {
        setIsloader(false);
      }
    } else {
      toast.error(intl.formatMessage({ id: "File and Description is must" }));
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    setSelectedFile(droppedFile);
  };
  // useEffect(() => {
  //   if (selectedFile && !description) {
  //     navigate("?page=request&place=create-request", {
  //       state: { selectedFile },
  //     });
  //   }
  // }, [selectedFile]);

  return (
    <div
      className="d-flex"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <OverlayTrigger
        placement="bottom"
        overlay={
          <Tooltip id="NotificationListImportTooltip">
            {intl.formatMessage({ id: "UPLOAD_FILES" })}
          </Tooltip>
        }
      >
        <div>
          <div
            className={`global-button ${page !== "attach-document" && !metricsInfo?.id && "import-export-button-drop"} import-export-button`}
          >
            <img
              src={upload}
              alt="Import Icon"
              style={{ height: "24px" }}
              onClick={modalCall}
            />
          </div>
        </div>
      </OverlayTrigger>
      {page !== "attach-document" && !metricsInfo?.id && (
        <Dropdown
          as={ButtonGroup}
          show={showDropdown}
          onMouseEnter={() => setShowDropdown(true)}
          onMouseLeave={() => setShowDropdown(false)}
        >
          <Dropdown.Toggle
            split
            style={{
              backgroundColor: "#67ADFF",
              opacity: "70%",
              height: "44px",
              borderTopRightRadius: "8px ",
              borderBottomRightRadius: "8px",
            }}
            id="dropdown-custom-2"
            className="drop-down p-2"
          />
          {page !== "attach-document" && !metricsInfo?.id && (
            <Dropdown.Menu className="super-colors">
              <Dropdown.Item onClick={modalCall} eventKey="1">
                {" "}
                <a className="dropdown-item">
                  <FormattedMessage id="Upload Files" />
                </a>
              </Dropdown.Item>
              <Dropdown.Item onClick={createNewFolderModel} eventKey="2">
                <a className="dropdown-item">
                  <FormattedMessage id="Create Folders" />
                </a>
              </Dropdown.Item>
            </Dropdown.Menu>
          )}
        </Dropdown>
      )}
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
                style={{ height: 100, width: 300 }}
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                onClick={onImport}
                className="drag-and-drop w-100 d-flex justfy-content-center align-items-center border border-primary ml-2 flex-column p-3  bg-light-primary border-dotted border-2 h-100 rounded-4 ${
                   "
              >
                <div className="m-3">
                  <img src={importFile} alt="" />
                  <input
                    type="file"
                    name="importFile"
                    ref={importRef}
                    className="d-none form-control"
                    multiple={true}
                    onChange={handleInputChange}
                  />
                </div>
                <label htmlFor="fileInput">
                  {selectedFile ? (
                    <div className="d-flex">
                      {intl.formatMessage({ id: " File Selected" })}:
                      <p className="ms-1 fw-bold">{selectedFile?.name}</p>
                    </div>
                  ) : (
                    <>
                      <FormattedMessage id="Drag and drop your document here or " />
                      <a className="font-weight-bold">
                        {intl.formatMessage({ id: "click to browse" })}
                      </a>
                      {metricsInfo?.id && (
                        <div className="text-muted small mt-1">
                          <FormattedMessage id="Supported formats: PDF, DOC, DOCX, XLS, XLSX" />
                        </div>
                      )}
                    </>
                  )}
                </label>
              </div>
            </>
          </div>
          <>
            {/* <div>
              <textarea
                rows={3}
                onChange={(e) => setTextAreaState(e.target.value)}
                placeholder="Add Description"
                className="w-100 border mt-6 mb-3 form-control rounded-3 bg-light-secondary"
              />
            </div> */}
          </>

          {description && page !== "attach-document" && (
            <div className="mt-3">
              <textarea
                rows={3}
                value={textAreaState}
                onChange={(e) => setTextAreaState(e.target.value)}
                placeholder={intl.formatMessage({ id: "Add Description" })}
                className="w-100 border mt-6 mb-3 form-control rounded-3 bg-light-secondary"
              />
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseModal}>
            <FormattedMessage id="CANCEL" />
          </Button>
          <Button variant="primary" onClick={fileSaveingFun}>
            <FormattedMessage id="SAVE" />
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal show={newFolderModel} onHide={handleCloseModal}>
        <Modal.Header closeButton>
          <Modal.Title>
            {intl.formatMessage({ id: "Create Folder" })}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div>
            <Formik
              initialValues={{
                folderName: "",
              }}
              onSubmit={async (values, helper) => {
                console.log(values);
                try {
                  if (values?.folderName !== "") {
                    console.log(currentUser);
                    let param = {
                      tenantId: currentUser?.tenantId,
                      folderName: values?.folderName,
                      userName: currentUser?.userName,
                      description: "",
                      parentFolder: parentFolder,
                    };
                    await CreateFolder(param);
                    try {
                      helper.resetForm();
                      toast.success(
                        intl.formatMessage({ id: "Folder Created" }),
                      );
                      setShowModal(false);
                      setNewFolderModel(false);
                      refetch();
                    } catch (error) {}
                  } else {
                    toast.error(
                      intl.formatMessage({
                        id: "Please Give a Folder Name",
                      }),
                    );
                  }
                } catch {
                  toast.error(intl.formatMessage({ id: "Check the data" }));
                }
              }}
            >
              {({ setFieldValue, values }) => {
                return (
                  <>
                    <div className="row">
                      <FormikForm autoComplete="off">
                        <div className="col-12 col-lg-12">
                          <FormikInput
                            name="folderName"
                            label={intl.formatMessage({ id: "Folder Name" })}
                            type="text"
                            labelClassName="me-2"
                            className="border border-secondary"
                          />
                        </div>{" "}
                        <div className="d-flex flex-row-reverse mt-5">
                          <Button
                            className="mx-3"
                            variant="danger"
                            onClick={handleCloseModal}
                          >
                            <FormattedMessage id="CLOSE" />
                          </Button>
                          <Button variant="primary" type="submit">
                            <FormattedMessage id="SAVE" />
                          </Button>
                        </div>
                      </FormikForm>
                    </div>
                  </>
                );
              }}
            </Formik>
          </div>
        </Modal.Body>
      </Modal>

      {/* ----------------------crete folder modal ------------------ */}
    </div>
  );
};

export const ShareDocs = ({ table, setModalDetails, modalDetails }) => {
  const shareingRows = [];

  const intl = useIntl();
  const bulkshareFunction = async () => {
    const dataData = table?.getSelectedRowModel().rows;
    if (dataData?.length >= 1) {
      setModalDetails(dataData);
    } else {
      toast.error(
        intl.formatMessage({ id: "Please Select At Least One Record" }),
      );
    }
  };

  return (
    <>
      <style>
        {`
                    .table-responsive {
                        overflow-x: visible;
                    }
                `}
      </style>
      <OverlayTrigger
        placement="bottom"
        overlay={
          <Tooltip id="DocRepoHeaderTooltip">
            {intl.formatMessage({ id: "SHARE" })}
          </Tooltip>
        }
      >
        <div
          className="m-2 btn btn-lg btn-light-primary"
          onClick={bulkshareFunction}
        >
          <i className="bi bi-share cursor-pointer "></i>{" "}
          <span>{/* <FormattedMessage id="SHARE" /> */}</span>
        </div>
      </OverlayTrigger>
    </>
  );
};
