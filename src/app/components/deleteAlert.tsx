import React, { useState } from "react";
import { Button, Modal } from "react-bootstrap";
// import { deleteWasteRow } from "../../api";
import { FormattedMessage } from "react-intl";

const DeleteAlert = ({
  showModalDelete,
  setShowModalDelete,
  deleteWasteRowFun,
  handleCloseModal,
}) => {
  return (
    <>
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
              <FormattedMessage id="Are you sure to delete this Row ?" />
            </p>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="danger" onClick={deleteWasteRowFun}>
            <FormattedMessage id="DELETE" />
          </Button>
          <Button variant="secondary" onClick={handleCloseModal}>
            <FormattedMessage id="CLOSE" />
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default DeleteAlert;
