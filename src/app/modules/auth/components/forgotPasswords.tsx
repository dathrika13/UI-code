import axios from "axios";
import React, { useState } from "react";
import { Button, Modal } from "react-bootstrap";
import { FaCheckCircle } from "react-icons/fa";
import { useLocation } from "react-router-dom";
import { FormattedMessage, useIntl } from "react-intl";

const ForgotPasswordModal = ({ show, handleClose }) => {
  const intl = useIntl(); // Add intl instance
  const [email, setEmail] = useState("");
  const [resetSent, setResetSent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<any>({});
  const [apiError, setApiError] = useState<string>("");
  const location = useLocation();

  const validateEmail = (email) => {
    const errors: any = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email) {
      errors.email = intl.formatMessage({ id: "EMAIL_REQUIRED" });
    } else if (!emailRegex.test(email)) {
      errors.email = intl.formatMessage({ id: "INVALID_EMAIL" });
    }

    return errors;
  };

  function checkAuthAndRedirect() {
    // Check if the URL already contains "#/auth"
    if (window.location.href.includes("#/auth")) {
      // Auth is already present, no need to modify
      return window.location.href;
    }

    // If no auth is present, add #/auth to the URL
    let baseUrl = window.location.href;
    // Remove trailing slash if present
    if (baseUrl.endsWith("/") && !baseUrl.endsWith("/#/")) {
      baseUrl = baseUrl.slice(0, -1);
    }

    // Add #/auth to the URL
    return (window.location.href = baseUrl + "#/auth");
  }

  const handleEmailChange = (e) => {
    const value = e.target.value;
    setEmail(value);

    // Clear errors when typing
    if (errors || apiError) {
      if (errors.email || apiError) {
        setErrors({});
        setApiError("");
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate form
    const validationErrors = validateEmail(email);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    setApiError("");

    try {
      // console.log(window.location.href);
      const baseUrl = checkAuthAndRedirect();
      // Call your API to send the reset email
      const response = await axios.post(
        `${import.meta.env.REACT_APP_API_URL}/components/api/emails/forgot-password`,
        {
          email: email,
          resetLink: `${baseUrl}?email=${btoa(email)}`,
        },
      );

      if (response.status == 200) {
        setResetSent(true);
      } else {
        throw new Error(
          response.data.message ||
            intl.formatMessage({ id: "FAILED_TO_SEND_RESET_LINK" }),
        );
      }
    } catch (err: any) {
      // if (err?.response?.status === 404) {
      //     setErrors("Email not found. Please check the email address.");
      // } else {
      setApiError(err?.response?.data);
      // }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleModalClose = () => {
    // Reset state when modal closes
    setResetSent(false);
    setEmail("");
    setErrors({});
    setApiError("");
    handleClose();
  };

  return (
    <Modal
      show={show}
      onHide={handleModalClose}
      centered
      className="modal-dialog-centered"
      backdropClassName="bg-white"
      backdrop="static"
    >
      <Modal.Body className="p-5">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h3 className="m-0 fw-bold text-gray-800">
            {intl.formatMessage({ id: "RESET_PASSWORD_TITLE" })}
          </h3>
          <button
            type="button"
            className="btn-close"
            onClick={handleModalClose}
            aria-label="Close"
          ></button>
        </div>

        {!resetSent ? (
          <>
            <div className="mb-4">
              <p className="text-muted mb-0">
                {intl.formatMessage({ id: "RESET_PASSWORD_INSTRUCTIONS" })}
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate>
              <div className="mb-3">
                <label className="form-label fw-semibold text-gray-700 mb-2">
                  {intl.formatMessage({ id: "EMAIL_ADDRESS" })}{" "}
                  <span style={{ color: "red" }}>*</span>
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={handleEmailChange}
                  placeholder={intl.formatMessage({
                    id: "ENTER_EMAIL_ADDRESS",
                  })}
                  className={`form-control p-3 ${errors.email || apiError ? "is-invalid" : ""}`}
                  required
                  disabled={isSubmitting}
                />
                {(errors || apiError) && (
                  <div className="invalid-feedback d-block mt-2">
                    {errors?.email || apiError}
                  </div>
                )}
              </div>

              <div className="d-grid gap-3 d-md-flex justify-content-md-end mt-4">
                <Button
                  variant="outline-secondary"
                  onClick={handleModalClose}
                  className="px-4 py-2"
                  disabled={isSubmitting}
                >
                  {intl.formatMessage({ id: "CANCEL" })}
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  disabled={isSubmitting}
                  className="px-4 py-2"
                >
                  {isSubmitting ? (
                    <>
                      <span
                        className="spinner-border spinner-border-sm me-2"
                        role="status"
                        aria-hidden="true"
                      ></span>
                      {intl.formatMessage({ id: "SENDING" })}
                    </>
                  ) : (
                    intl.formatMessage({ id: "RESET_PASSWORD" })
                  )}
                </Button>
              </div>
            </form>
          </>
        ) : (
          <div className="text-center py-3">
            <div className="mb-4">
              <div
                className=" d-inline-flex align-items-center justify-content-center "
                style={{ fontSize: "33px" }}
              >
                <FaCheckCircle className="text-success" />
              </div>
            </div>
            <h4 className="fw-bold mb-3">
              {intl.formatMessage({ id: "RESET_LINK_SENT" })}
            </h4>
            <p className="text-muted mb-4">
              {intl.formatMessage({ id: "RESET_LINK_SENT_INSTRUCTIONS" })}
            </p>
            <Button
              variant="primary"
              onClick={handleModalClose}
              className="px-4 py-2"
            >
              {intl.formatMessage({ id: "CLOSE" })}
            </Button>
          </div>
        )}
      </Modal.Body>
    </Modal>
  );
};

export default ForgotPasswordModal;
