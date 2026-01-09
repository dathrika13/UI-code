import React, { useState } from "react";
import {
  deleteUploadedFile,
  transformDate,
  useGetAssessmentById,
} from "../api";
import { Button, Modal } from "react-bootstrap";
import { TableGridComponent } from "../../../components/TableGrid";
import {
  ColumnConfiguration,
  Props,
  SortDirection,
} from "../../../components/TableGrid/types";
import noRecordsImg from "../../../../../public/No Records Found.svg";

import { FormattedMessage, useIntl } from "react-intl";
import { useAuth } from "@/app/modules/auth";
import toast from "react-hot-toast";
const FilesList = () => {
  const { currentUser } = useAuth();
  // const data = getUploadedFiles()
  const [deleteLoader, setDeleteLoader] = useState(false);
  // const { isError, isLoading, data, refetch } = useQuery({
  //   queryKey: ["get-uploadedFiles-data"],
  //   queryFn: getUploadedFiles,
  // });
  const { data, refetch } = useGetAssessmentById({
    userName: currentUser?.userName,
    tenantID: currentUser?.tenantId,
  });
  const intl = useIntl();

  const [showModalDelete, setShowModalDelete] = useState(false);
  const [deleteSelectedRow, setDeleteSelectedRow] = useState<any>(null);

  const deleteRow = (item: any) => {
    setShowModalDelete(true);
    setDeleteSelectedRow(item);
  };

  const handleCloseModal = () => {
    setShowModalDelete(false);
    setDeleteSelectedRow(null);
  };

  const deleteUplodedFileFun = async () => {
    setDeleteLoader(true);
    const params = {
      id: deleteSelectedRow?.id,
      tenantId: deleteSelectedRow?.tenantId,
      userName: deleteSelectedRow?.createdBy,
    };
    await deleteUploadedFile(params);
    refetch();
    setDeleteLoader(false);
    toast.success(`File ${deleteSelectedRow?.name} deleted successfully`);

    setShowModalDelete(false);
  };

  const columnConfig: ColumnConfiguration<IFileUpload>[] = [
    {
      id: "name",
      title: intl.formatMessage({ id: "File Name" }),
      render: function (item, items, index, isLoading) {
        if (isLoading) return <span>--</span>;
        return <span>{item.name}</span>;
      },
      size: 100,
    },
    {
      id: "type",
      title: intl.formatMessage({ id: "File TYPE" }),

      render: function (item, items, index, isLoading) {
        if (isLoading) return <span>--</span>;
        return <span>{item.fileType}</span>;
      },
      size: 100,
    },
    {
      id: "description",
      title: intl.formatMessage({ id: "DESCRIPTION" }),

      render: function (item, items, index, isLoading) {
        if (isLoading) return <span>--</span>;
        return <span>{item.description}</span>;
      },
      size: 100,
    },
    {
      id: "uploadedTime",
      title: intl.formatMessage({ id: "Date" }),

      render: function (item, items, index, isLoading) {
        if (isLoading) return <span>--</span>;
        return <span>{transformDate(item.createdOn)}</span>;
      },
      size: 100,
    },
    {
      id: "uploadedBy",
      title: intl.formatMessage({ id: "ADDEDBY" }),

      render: function (item, items, index, isLoading) {
        if (isLoading) return <span>--</span>;
        return <span>{item.createdBy}</span>;
      },
      size: 100,
    },
    {
      id: "id",
      title: intl.formatMessage({ id: "ACTIONS" }),

      render: function (item, items, index, isLoading) {
        if (isLoading) return <span>--</span>;
        return (
          <i
            className="bi bi-trash text-danger cursor-pointer"
            onClick={() => deleteRow(item)}
          ></i>
        );
      },
      size: 100,
    },
  ];

  const tableProps: Props<IFileUpload> = {
    items: data || [],
    columnConfig,
    isLoading: false,
    isError: false,
    // messages: {
    //   error: <FormattedMessage id="ERROR IN LOADING LIST" />,
    //   empty: <FormattedMessage id="NO LIST AVAILABLE" />,
    // },
    messages: {
      error: (
        <>
          <img src={noRecordsImg} alt="Please Add Records To Display Here" />
          <h3>{intl.formatMessage({ id: "No Records Found" })}</h3>
        </>
      ),
      empty: (
        <>
          <img src={noRecordsImg} alt="Please Add Records To Display Here" />
          <h3>{intl.formatMessage({ id: "No Records Found" })}</h3>
        </>
      ),
    },
    Pagination: true,
    initialSort: {
      column: "name",
      direction: SortDirection.DESC,
    },
  };

  return (
    <div className="card mt-5 mx-2 table-responsive rounded p-4">
      <Modal show={showModalDelete} onHide={handleCloseModal}>
        <Modal.Header closeButton>
          <Modal.Title>
            {" "}
            <FormattedMessage id="DELETE" />
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div>
            <p>
              {" "}
              <FormattedMessage id="Are you sure to delete this File?" />
            </p>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="danger" onClick={deleteUplodedFileFun}>
            {deleteLoader && (
              <span
                className="spinner-border spinner-border-sm"
                role="status"
                aria-hidden="true"
              ></span>
            )}{" "}
            {!deleteLoader ? (
              <FormattedMessage id="DELETE" />
            ) : (
              <FormattedMessage id="DELETING..." />
            )}
          </Button>
          <Button variant="secondary" onClick={handleCloseModal}>
            <FormattedMessage id="CLOSE" />
          </Button>
        </Modal.Footer>
      </Modal>
      <TableGridComponent {...tableProps} />
    </div>
  );
};

export default FilesList;
