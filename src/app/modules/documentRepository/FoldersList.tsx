import React, { useEffect, useState } from "react";
import { FormattedMessage, useIntl } from "react-intl";
import { useNavigate } from "react-router-dom";
import { Formik, Form as FormikForm } from "formik";
import { FormikInput } from "@/app/components";
import {
  Button,
  ButtonGroup,
  Dropdown,
  Modal,
  OverlayTrigger,
  Tooltip,
} from "react-bootstrap";

import toast from "react-hot-toast";
import { PageTitle } from "@/_metronic/layout/core";
import { UpLoadDocs } from "./headerMenu";
import { useLocation } from "react-router-dom";
import { CiFileOn, CiShare2 } from "react-icons/ci";
import "./dacument.scss";
import { TableActions } from "@/app/components/TableGrid/TableActions";
import { MdKeyboardDoubleArrowRight } from "react-icons/md";
import { IoShareSocial } from "react-icons/io5";
import { useAuth } from "../auth";
import { useQuery } from "@tanstack/react-query";
import {
  deletefunctionality,
  downloadApiCall,
  fetchDocumentsList,
} from "./api";
import { DocumentsData } from "./types";
import { clippingParents } from "@popperjs/core";
import dayjs from "dayjs";
import { CustomDeleteToast } from "./customeDeleteToast";
import { EmailModalTemplet } from "./emailModal";

const FoldersList = () => {
  const intl = useIntl();
  const navigation = useNavigate();
  const [newFolderModel, setNewFolderModel] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const { currentUser } = useAuth();
  const { state }: any = useLocation();
  const [parentFolders, setParentFolders] = useState(
    `${state?.parentFolder}/${state.fileName}`,
  );
  const [path, setPath] = useState(["Document Repository"]);
  const [successMessage, setSuccessMessage] = useState<string>("");
  const [failureMessage, setFailureMessage] = useState<string>("");
  let params = {
    username: currentUser?.userName,
    tenentId: currentUser?.tenantId,
    parentFolder: parentFolders,
  };
  const [modalDetails, setModalDetails] = useState<DocumentsData | null>(null);
  const handleShare = (data: DocumentsData) => {
    setModalDetails(data);
  };

  useEffect(() => {
    if (successMessage !== "" || failureMessage !== "") {
      setTimeout(() => {
        setSuccessMessage("");
        setFailureMessage("");
      }, 4000);
    }
  }, [successMessage, failureMessage]);

  useEffect(() => {
    setPath((oldArray) => [...oldArray, state.fileName]);
  }, [state.fileName]);
  const {
    data: documentObj,
    isError,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["fetch-document-api", parentFolders],
    queryFn: () => fetchDocumentsList(params),
    // staleTime: 1000 * 60 * 5, // 5 minutes
    // refetchOnWindowFocus: false,
    // refetchOnReconnect: false,
    // refetchOnMount: false,
    // retry: false, // Optionally disable retry to avoid multiple calls on failure
  });

  const handleCloseModal = () => {
    setNewFolderModel(false);
    // setShowModal(false);
  };

  const handleClick = (index) => {
    // Only show up to the clicked index
    let backPath = [...path];
    setParentFolders(
      currentUser?.tenantId +
        "/DocumentRepo/" +
        backPath?.slice(1).slice(0, index).join("/"),
    );
    setPath(path.slice(0, index + 1));
  };

  const openFolder = (item: DocumentsData) => {
    // setPath(newPath);
    setPath((oldArray) => [...oldArray, item.fileName]);

    setParentFolders(`${parentFolders}/${item.fileName}`);

    refetch();
  };

  const handleDelete = async (item: any) => {
    await deletefunctionality(item);
    toast.custom(<CustomDeleteToast />, {
      duration: 1000, // duration in milliseconds (4000ms = 4 seconds)
    });
    refetch();
    // setShowModalDelete(false);
  };

  const handleDownload = async (item) => {
    if (!item) return;
    const data = {
      documentUrl: item.url,
      fileName: item.fileName,
      fileType: item.fileType,
    };
    try {
      const blobData = await downloadApiCall(data);
      const blob = new Blob([blobData], { type: item.fileType });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.setAttribute("download", `${item.fileName}.${item.fileType}`);

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download failed", error);
      toast.error(intl.formatMessage({ id: "Failed to download file" }));
    }
  };

  useEffect(() => {
    if (parentFolders === `${currentUser?.tenantId}/DocumentRepo/`)
      navigation("/setup/documents");
  }, [parentFolders]);
  return (
    <>
      <div className="row ">
        <div className="d-flex justify-content-between ">
          <div className="breadcrumb  ms-3">
            {path.map((segment, index) => (
              <span key={index} className="d-flex  thumbnail ">
                <span
                  className={
                    index == path.length - 1
                      ? "fs-2 px-2 Bolder weight text"
                      : "fs-1 px-2 Bolder weight text"
                  }
                  onClick={() => handleClick(index)}
                  style={{ cursor: "pointer" }}
                >
                  {segment}
                </span>
                {index < path.length - 1 && (
                  <span className=" fs-2  text-muted">
                    <MdKeyboardDoubleArrowRight />
                  </span>
                )}
              </span>
            ))}
          </div>

          <div className=" flex-end mb-3 col-1">
            {/* <button onClick={createNewFolderModel} className="btn btn-primary">
          {" "}
            { intl.formatMessage({ id: "Create Folder" })}
        </button> */}
            <UpLoadDocs
              refetch={refetch}
              parentFolder={parentFolders}
              metricsInfo=""
              uploadIdFlag=""
              supplierData={undefined}
            />
          </div>
        </div>
      </div>

      <div className="card rounded p-4">
        <div style={{ margin: "20px" }}>
          <table
            className="table table-hover"
            style={{ width: "100%", borderCollapse: "collapse" }}
          >
            <thead>
              <tr>
                <th
                  style={{
                    padding: "8px",
                    fontSize: "1rem",
                    fontWeight: "600",
                  }}
                >
                  Name
                </th>
                <th
                  style={{
                    padding: "8px",
                    fontSize: "1rem",
                    fontWeight: "600",
                  }}
                >
                  FILE TYPE
                </th>
                <th
                  style={{
                    padding: "8px",
                    fontSize: "1rem",
                    fontWeight: "600",
                    maxWidth: "200px",
                  }}
                >
                  DESCRIPTION
                </th>
                <th
                  style={{
                    padding: "8px",
                    fontSize: "1rem",
                    fontWeight: "600",
                  }}
                >
                  UPDATED AT
                </th>
                <th
                  style={{
                    padding: "8px",
                    fontSize: "1rem",
                    fontWeight: "600",
                  }}
                >
                  CREATED ON
                </th>
                <th
                  style={{
                    padding: "8px",
                    fontSize: "1rem",
                    fontWeight: "600",
                  }}
                >
                  UPDATED BY
                </th>
                <th
                  style={{
                    padding: "8px",
                    fontSize: "1rem",
                    fontWeight: "600",
                  }}
                >
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {documentObj?.data.map((item, index) => (
                <tr key={index}>
                  <td style={{ padding: "8px" }}>
                    {item?.fileType === "folder" ? (
                      <div
                        className=" d-flex gap-5 linkPointer p-2 rounded "
                        onClick={() => openFolder(item)}
                        // onClick={() => openFolder(item)}
                      >
                        <div className="text-warning">
                          {item.sharedUsers && (
                            <div className="shareFolder">
                              <IoShareSocial size={18} />
                            </div>
                          )}

                          <div className="background">
                            <div className="file">
                              <div className="page page1"></div>
                            </div>
                            {/* <h2>Hover over the folder</h2> */}
                          </div>
                        </div>

                        <span className="fs-6 fw-normal  ">
                          {item.fileName}
                        </span>
                      </div>
                    ) : (
                      <div className="d-flex ">
                        <div className=" ">
                          {/* <h4>File</h4> */}
                          {!item?.sharedUsers && (
                            <div className="shareFolder mt-4 mx-4">
                              <IoShareSocial size={15} />
                            </div>
                          )}

                          <CiFileOn style={{ width: "42px", height: "35px" }} />
                        </div>
                        <div className="fs-6  mt-2 fw-normal text-gray">
                          {item?.fileName}
                        </div>
                      </div>
                    )}
                  </td>
                  <td style={{ padding: "8px" }}>{item.fileType}</td>
                  <td style={{ padding: "8px" }}>{item.description}</td>
                  <td style={{ padding: "8px" }}>
                    {" "}
                    {dayjs
                      .utc(item?.last_updated_on)
                      .format("YYYY-MM-DD HH:mm:ss [GMT]")}
                  </td>
                  <td style={{ padding: "8px" }}>
                    {dayjs
                      .utc(item?.created_on)
                      .format("YYYY-MM-DD HH:mm:ss [GMT]")}
                  </td>
                  <td style={{ padding: "8px" }}>{item.last_updated_by}</td>
                  <td style={{ padding: "8px" }}>
                    {" "}
                    <TableActions
                      hideOption={false}
                      options={
                        item.fileType === "folder"
                          ? [
                              {
                                title: intl.formatMessage({ id: "SHARE" }),
                                onClick: () => {
                                  handleShare(item);
                                },
                              },
                              {
                                title: intl.formatMessage({ id: "DELETE" }),

                                onClick: () => handleDelete(item),
                              },
                            ]
                          : [
                              {
                                title: intl.formatMessage({ id: "SHARE" }),
                                onClick: () => {
                                  handleShare(item);
                                },
                              },
                              {
                                title: intl.formatMessage({ id: "DOWNLOAD" }),

                                onClick: () => {
                                  handleDownload(item);
                                },
                              },
                              {
                                title: intl.formatMessage({ id: "DELETE" }),

                                onClick: () => handleDelete(item),
                              },
                            ]
                      }
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal show={newFolderModel} onHide={handleCloseModal}>
        <Modal.Header closeButton>
          <Modal.Title>
            {" "}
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
                try {
                  if (values?.folderName !== "") {
                    try {
                      helper.resetForm();
                      toast.success(
                        intl.formatMessage({ id: "Folder Created" }),
                      );
                      setShowModal(false);
                      setNewFolderModel(false);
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
              {() => {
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
      <div className="card rounded p-4">
        <EmailModalTemplet
          data={modalDetails}
          setData={setModalDetails}
          setSuccessMessage={setSuccessMessage}
          setFailureMessage={setFailureMessage}
        />
        {/* <EmailModalTemplet
          data={modalBulkDetails}
          setData={setModalBulkDetails}
          setSuccessMessage={setSuccessMessage}
          setFailureMessage={setFailureMessage}
        />
        <SuccessBanner
          message={successMessage}
          setMessage={setSuccessMessage}
        />
        <FailureBanner
          message={failureMessage}
          setMessage={setFailureMessage}
        /> */}

        {/* <TableGridComponent<DocumentsData> {...tableProps} ref={tableRef} /> */}
      </div>
    </>
  );
};

export default FoldersList;

// import { useState } from 'react';
// import { useLocalStorage } from 'react-use';

// interface File {
//   id: number;
//   name: string;
// }

// interface Folder {
//   id: number;
//   name: string;
//   files: File[];
//   folders: Folder[];
// }

// const FoldersList: React.FC = () => {
//   // Store folders in local storage
//   const [folders, setFolders] = useLocalStorage<Folder[]>('folders', []);
//   const [newFolderName, setNewFolderName] = useState<string>('');
//   const [newFileName, setNewFileName] = useState<string>('');
//   const [currentFolder, setCurrentFolder] = useState<Folder | null>(null);

//   // Function to add a new folder
//   const addFolder = () => {
//     const newFolder: Folder = { id: Date.now(), name: newFolderName, files: [], folders: [] };
//     if (currentFolder) {
//       const updatedFolders = folders?.map(folder =>
//         folder.id === currentFolder.id
//           ? { ...folder, folders: [...folder.folders, newFolder] }
//           : folder
//       );
//       setFolders(updatedFolders || []);
//     } else {
//       setFolders([...(folders || []), newFolder]);
//     }
//     setNewFolderName('');
//   };
//   // Function to add a new file
//   const addFile = () => {
//     const newFile: File = { id: Date.now(), name: newFileName };
//     const updatedFolders = folders?.map(folder =>
//       folder.id === currentFolder?.id
//         ? { ...folder, files: [...folder.files, newFile] }
//         : folder
//     );
//     setFolders(updatedFolders || []);
//     setNewFileName('');
//   };

//   // Render folders recursively
//   const renderFolders = (folderList: Folder[], level = 0): JSX.Element[] => {
//     return folderList.map(folder => (
//       <div key={folder.id} style={{ marginLeft: level * 20 }}>
//         <div onClick={() => setCurrentFolder(folder)} style={{ cursor: 'pointer' }}>
//           📁 {folder.name}
//         </div>
//         {renderFolders(folder.folders, level + 1)}
//         <ul>
//           {folder.files.map(file => (
//             <li key={file.id}>📄 {file.name}</li>
//           ))}
//         </ul>
//       </div>
//     ));
//   };

//   return (
//     <div>
//       <h1>Folder Management</h1>

//       {/* Add new folder input */}
//       <input
//         type="text"
//         placeholder="New Folder Name"
//         value={newFolderName}
//         onChange={e => setNewFolderName(e.target.value)}
//       />
//       <button onClick={addFolder}>Add Folder</button>

//       {/* Add new file input */}
//       {currentFolder && (
//         <div>
//           <input
//             type="text"
//             placeholder="New File Name"
//             value={newFileName}
//             onChange={e => setNewFileName(e.target.value)}
//           />
//           <button onClick={addFile}>Add File</button>
//         </div>
//       )}

//       {/* Render the folder structure */}
//       <div>
//         {folders && renderFolders(folders)}
//       </div>
//     </div>
//   );
// };

// export default FoldersList;
