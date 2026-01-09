import { SendMailForNewDashboardApiCall } from "@/app/pages/projecttracker/api";
import { useState } from "react";
import { Button, Modal, OverlayTrigger, Tooltip } from "react-bootstrap";
import toast from "react-hot-toast";
import {
  IoIosCloseCircle,
  IoIosCloseCircleOutline,
  IoMdCheckmark,
} from "react-icons/io";
import { FormattedMessage, useIntl } from "react-intl";
import logo from "../../../../../public/Add icon.svg";

const SupportForNewDashboard = ({ showModal, setShowModal }) => {
  const intl = useIntl();
  // const [showModal, setShowModal] = useState(false);

  const { mutateAsync: sendMailForNeewDashboard } =
    SendMailForNewDashboardApiCall();

  const handleCloseModal = () => {
    setShowModal(false);
  };
  const confirmRequest = async () => {
    try {
      const result = await sendMailForNeewDashboard();
      console.log(result);
      toast.success(
        intl.formatMessage({
          id: "Request Sent Successfully.Our Support Team Will Contact You Shortly",
        }),
      );
      setShowModal(false);
    } catch (err) {
      toast.error(intl.formatMessage({ id: "Something went wrong" }));
      console.log(err);
    }
  };
  return (
    <>
      {/* <div
        className="d-flex flex-column justify-content-center align-items-center gap-2"
        style={{ marginTop: "120px" }}
      >

        <OverlayTrigger
          placement="top"
          overlay={
            <Tooltip>
              {intl.formatMessage({ id: "Request a new dashboard" })}
            </Tooltip>
          }
        >
          <img
            src={logo}
            style={{ width: "60px", height: "60px" }}
            alt=""
          ></img>
        </OverlayTrigger>
        <h1 className="fs-4 mt-2">
          {intl.formatMessage({ id: "Add New Dashboard" })}
        </h1>
        <button
          className="btn btn-success px-10 btn-sm"
          // style={{ paddingLeft: "50px" }}
          onClick={() => setShowModal(true)}
        >
          {intl.formatMessage({ id: "Contact Us" })}
        </button>
      </div> */}
      <>
        <Modal show={showModal} onHide={handleCloseModal}>
          <Modal.Header>
            <>
              <div>
                <div className="fs-1 d-flex justify-content-between align-items-center gap-3">
                  <div className="d-flex gap-3">
                    <IoMdCheckmark className="bg-success text-white fs-1 rounded-circle p-1" />
                    <h2>
                      {intl.formatMessage({ id: "Confirm Dashboard Request" })}
                    </h2>
                  </div>
                  <div
                    className="cursor-pointer mb-2"
                    onClick={() => setShowModal(false)}
                  >
                    <IoIosCloseCircleOutline />
                  </div>
                </div>
                <p className="m-0">
                  {intl.formatMessage({
                    id: "Are You Sure You Want to Request for the New Dashboard Layout? This Will Notify the Super Admin for Further Review.",
                  })}
                </p>
              </div>
            </>
          </Modal.Header>
          <Modal.Footer>
            <Button
              className="px-10 btn btn-sm border btn-secondary"
              style={{ paddingLeft: "50px" }}
              onClick={handleCloseModal}
            >
              <FormattedMessage id="CANCEL" />
            </Button>
            <Button
              variant="success"
              className="px-10 btn btn-sm "
              style={{ paddingLeft: "50px" }}
              onClick={confirmRequest}
            >
              <FormattedMessage id="Send Request" />
            </Button>
          </Modal.Footer>
        </Modal>
      </>
    </>
  );
};

export default SupportForNewDashboard;
