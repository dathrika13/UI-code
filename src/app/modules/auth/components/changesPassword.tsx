import React, { useState, useEffect } from "react";
import { Modal, Button, Spinner } from "react-bootstrap";
import {
  Formik,
  Form as FormikForm,
  Field,
  ErrorMessage,
  FormikProvider,
} from "formik";
import { FormattedMessage, useIntl } from "react-intl";
import * as Yup from "yup";
import axios from "axios";
import { showSuccessToast, showErrorToast } from "@/app/components/tost";
import { AnyCnameRecord } from "node:dns";

const ChangePasswordModal = ({ urlEmail, urlToken, show, handleClose }) => {
  const intl = useIntl();
  const [toggleNewPasswordType, setToggleNewPasswordType] = useState(false);
  const [toggleConfPasswordType, setToggleConfPasswordType] = useState(false);
  const [passwordsMatch, setPasswordsMatch] = useState(true);

  // Add new state variables for password conditions
  const [isLongEnough, setIsLongEnough] = useState(false);
  const [isRandom, setIsRandom] = useState(false);
  const [isUnique, setIsUnique] = useState(false); // This will remain theoretical as we can't check across accounts

  // Function to check password conditions
  const checkPasswordConditions = (password) => {
    // Check if password is long enough
    setIsLongEnough(password.length >= 8);

    // Check if password has mixed-case, numbers and special characters
    const hasLowerCase = /[a-z]/.test(password);
    const hasUpperCase = /[A-Z]/.test(password);
    const hasNumber = /\d/.test(password);
    const hasSpecialChar = /[@$!%*?&#]/.test(password);
    setIsRandom(hasLowerCase && hasUpperCase && hasNumber && hasSpecialChar);

    // For uniqueness, we'll assume it's unique if the password field is filled
    // (since we can't actually check across accounts in real-time)
    setIsUnique(password.length > 7);
  };

  // Define validation schema
  const PasswordSchema = Yup.object().shape({
    newPassword: Yup.string()
      .min(8, intl.formatMessage({ id: "PASSWORD_MIN_LENGTH" }))
      .matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&# ]{8,}$/,
        intl.formatMessage({
          id: "PASSWORD_REQUIREMENTS_ERROR",
        }),
      )
      .required(intl.formatMessage({ id: "NEW_PASSWORD_REQUIRED" })),
    confirmPassword: Yup.string()
      .min(8, intl.formatMessage({ id: "PASSWORD_MIN_LENGTH" }))
      .matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&# ]{8,}$/,
        intl.formatMessage({
          id: "PASSWORD_REQUIREMENTS_ERROR",
        }),
      )
      .required(intl.formatMessage({ id: "CONFIRM_PASSWORD_REQUIRED" }))
      .oneOf(
        [Yup.ref("newPassword")],
        intl.formatMessage({ id: "PASSWORDS_MUST_MATCH" }),
      ),
  });

  // Handle password change submission
  const handleSubmit = async (values, { setSubmitting, resetForm }) => {
    // Check if passwords match
    if (values.newPassword !== values.confirmPassword) {
      setPasswordsMatch(false);
      setSubmitting(false);
      return;
    }

    setPasswordsMatch(true);

    try {
      // Call API to change the password
      const response = await axios.put(
        `${import.meta.env.REACT_APP_API_URL}/core/api/change-password`,
        {
          email: urlEmail,
          newPassword: values.newPassword,
          token: urlToken,
        },
      );

      // Check if request was successful
      if (response.status === 200) {
        // Success - show a success message if needed
        showSuccessToast(
          intl.formatMessage({ id: "PASSWORD_CHANGED_SUCCESS" }),
          intl.formatMessage({ id: "PASSWORD_CHANGED_SUCCESS_MESSAGE" }),
        );
        // Reset form and close modal
        resetForm();
        handleClose();
      } else {
        // Handle other status codes
        console.error("Error resetting password:", response.data);
        showErrorToast(
          intl.formatMessage({ id: "Error" }),
          response.data?.message ||
            intl.formatMessage({ id: "SOMETHING_WENT_WRONG" }),
        );
      }
    } catch (error: any) {
      // Handle error
      console.error("Error resetting password:", error);
      showErrorToast(
        intl.formatMessage({ id: "Error" }),
        error.response?.data?.message ||
          intl.formatMessage({ id: "SOMETHING_WENT_WRONG" }),
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Function to prevent copy/paste on confirm password field
  const handleConfirmPasswordKeyDown = (e) => {
    // Prevent Ctrl+C, Ctrl+V, Ctrl+X, Ctrl+A
    if (
      e.ctrlKey &&
      (e.key === "c" || e.key === "v" || e.key === "x" || e.key === "a")
    ) {
      e.preventDefault();
    }
  };

  const handleConfirmPasswordContextMenu = (e) => {
    // Prevent right-click context menu
    e.preventDefault();
  };

  // Reset all states when modal closes
  useEffect(() => {
    if (!show) {
      setToggleNewPasswordType(false);
      setToggleConfPasswordType(false);
      setPasswordsMatch(true);
      setIsLongEnough(false);
      setIsRandom(false);
      setIsUnique(false);
    }
  }, [show]);

  return (
    <Modal
      show={show}
      onHide={handleClose}
      className="modal-dialog-centered modal-lg"
      backdropClassName="bg-white"
      centered
      backdrop="static"
    >
      <Formik
        key={show ? "open" : "closed"} // Force remount when modal opens/closes
        initialValues={{ newPassword: "", confirmPassword: "" }}
        validationSchema={PasswordSchema}
        onSubmit={handleSubmit}
      >
        {(formik) => {
          // Check password conditions whenever the password changes
          checkPasswordConditions(formik.values.newPassword);

          return (
            <FormikProvider value={formik}>
              <FormikForm>
                <Modal.Header closeButton className="border-0 pb-0">
                  <Modal.Title>
                    <h2 className="fw-bold text-gradient">
                      {intl.formatMessage({ id: "CREATE_NEW_PASSWORD" })}
                    </h2>
                  </Modal.Title>
                </Modal.Header>
                <Modal.Body className="pt-0">
                  <div className="row g-5">
                    <div className="col-md-6 col-sm-12">
                      <div className="card shadow-sm p-4 h-100">
                        <div className="mb-4">
                          <h5 className="fw-bold text-primary mb-3">
                            <FormattedMessage id="PASSWORD_PLACEHOLDER" />
                          </h5>

                          <p className="text-muted mb-4">
                            {intl.formatMessage({
                              id: "Set a strong password to prevent unauthorized access to your account",
                            })}
                          </p>

                          <div className="fv-row" data-kt-password-meter="true">
                            <div className="mb-4">
                              <label className="form-label fw-semibold text-gray-700 mb-2">
                                {intl.formatMessage({ id: "New Password" })}
                              </label>

                              <div className="position-relative mb-3">
                                <Field
                                  className="form-control form-control-lg border-2"
                                  type={
                                    !toggleNewPasswordType ? "password" : "text"
                                  }
                                  placeholder={intl.formatMessage({
                                    id: "NEW_PASSWORD_PLACEHOLDER",
                                  })}
                                  name="newPassword"
                                  autoComplete="off"
                                  onKeyDown={handleConfirmPasswordKeyDown}
                                  onContextMenu={
                                    handleConfirmPasswordContextMenu
                                  }
                                  onCopy={(e) => e.preventDefault()}
                                  onPaste={(e) => e.preventDefault()}
                                  onCut={(e) => e.preventDefault()}
                                  onDrag={(e) => e.preventDefault()}
                                  onDrop={(e) => e.preventDefault()}
                                  onSelect={(e) => e.preventDefault()}
                                  style={{ userSelect: "none" }}
                                />

                                <button
                                  className="btn btn-link position-absolute translate-middle top-50 end-0 me-n2"
                                  data-kt-password-meter-control="visibility"
                                  onClick={() =>
                                    setToggleNewPasswordType(
                                      !toggleNewPasswordType,
                                    )
                                  }
                                  type="button"
                                >
                                  {!toggleNewPasswordType ? (
                                    <i className="ki-duotone ki-eye-slash fs-2 text-gray-500">
                                      <span className="path1"></span>
                                      <span className="path2"></span>
                                      <span className="path3"></span>
                                      <span className="path4"></span>
                                    </i>
                                  ) : (
                                    <i className="ki-duotone ki-eye fs-2 text-gray-500">
                                      <span className="path1"></span>
                                      <span className="path2"></span>
                                      <span className="path3"></span>
                                    </i>
                                  )}
                                </button>
                              </div>
                              <ErrorMessage
                                name="newPassword"
                                className="text-danger small"
                                component="div"
                              />
                            </div>
                          </div>

                          <div className="fv-row" data-kt-password-meter="true">
                            <div className="mb-1">
                              <label className="form-label fw-semibold text-gray-700 mb-2">
                                {intl.formatMessage({ id: "Confirm Password" })}
                              </label>

                              <div className="position-relative mb-3">
                                <Field
                                  className="form-control form-control-lg border-2"
                                  type={
                                    !toggleConfPasswordType
                                      ? "password"
                                      : "text"
                                  }
                                  placeholder={intl.formatMessage({
                                    id: "CONFIRM_PASSWORD_PLACEHOLDER",
                                  })}
                                  name="confirmPassword"
                                  autoComplete="off"
                                  onKeyDown={handleConfirmPasswordKeyDown}
                                  onContextMenu={
                                    handleConfirmPasswordContextMenu
                                  }
                                  onCopy={(e) => e.preventDefault()}
                                  onPaste={(e) => e.preventDefault()}
                                  onCut={(e) => e.preventDefault()}
                                  onDrag={(e) => e.preventDefault()}
                                  onDrop={(e) => e.preventDefault()}
                                  onSelect={(e) => e.preventDefault()}
                                  style={{ userSelect: "none" }}
                                />

                                <button
                                  className="btn btn-link position-absolute translate-middle top-50 end-0 me-n2"
                                  data-kt-password-meter-control="visibility"
                                  onClick={() =>
                                    setToggleConfPasswordType(
                                      !toggleConfPasswordType,
                                    )
                                  }
                                  type="button"
                                >
                                  {!toggleConfPasswordType ? (
                                    <i className="ki-duotone ki-eye-slash fs-2 text-gray-500">
                                      <span className="path1"></span>
                                      <span className="path2"></span>
                                      <span className="path3"></span>
                                      <span className="path4"></span>
                                    </i>
                                  ) : (
                                    <i className="ki-duotone ki-eye fs-2 text-gray-500">
                                      <span className="path1"></span>
                                      <span className="path2"></span>
                                      <span className="path3"></span>
                                    </i>
                                  )}
                                </button>
                              </div>
                              {!passwordsMatch ? (
                                <div className="text-danger small">
                                  {intl.formatMessage({
                                    id: "Confirm password and new password should be same",
                                  })}
                                </div>
                              ) : (
                                <ErrorMessage
                                  name="confirmPassword"
                                  className="text-danger small"
                                  component="div"
                                />
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="col-md-6 col-sm-12">
                      <div className="card shadow-sm p-4 h-100 bg-light-primary">
                        <h5 className="fw-bold text-primary mb-3">
                          {intl.formatMessage({
                            id: "Password Requirements",
                          })}
                        </h5>

                        <p className="text-muted mb-4">
                          {intl.formatMessage({
                            id: "Keep your networks secure by following strong password policies. Please, follow the guidelines to create a strong password:",
                          })}
                        </p>

                        <ul className="list-unstyled">
                          <li className="mb-3 d-flex align-items-start">
                            <span
                              className={`badge badge-circle ${isLongEnough ? "bg-success" : "bg-primary"} me-3 mt-1`}
                            >
                              <i className="ki-duotone ki-check text-white fs-5"></i>
                            </span>
                            <div>
                              <h6 className="fw-bold mb-1">
                                {intl.formatMessage({ id: "Long" })}
                              </h6>
                              <p className="text-muted small mb-0">
                                {intl.formatMessage({
                                  id: "at least 8 characters long (even longer is better)",
                                })}
                              </p>
                            </div>
                          </li>

                          <li className="mb-3 d-flex align-items-start">
                            <span
                              className={`badge badge-circle ${isRandom ? "bg-success" : "bg-primary"} me-3 mt-1`}
                            >
                              <i className="ki-duotone ki-check text-white fs-5 p-2"></i>
                            </span>
                            <div>
                              <h6 className="fw-bold mb-1">
                                {intl.formatMessage({ id: "Random" })}
                              </h6>
                              <p className="text-muted small mb-0">
                                {intl.formatMessage({
                                  id: "like a string of mixed-case letters, numbers and symbols (the strongest!) or a passphrase of 5-7 random words.",
                                })}
                              </p>
                            </div>
                          </li>

                          <li className="mb-3 d-flex align-items-start">
                            <span
                              className={`badge badge-circle ${formik.values.newPassword.length > 0 && formik.values.newPassword === formik.values.confirmPassword ? "bg-success" : "bg-primary"} me-3 mt-1`}
                            >
                              <i className="ki-duotone ki-check text-white fs-5"></i>
                            </span>
                            <div>
                              <h6 className="fw-bold mb-1">
                                {intl.formatMessage({ id: "Unique" })}
                              </h6>
                              <p className="text-muted small mb-0">
                                {intl.formatMessage({
                                  id: "Never reuse passwords across multiple accounts.",
                                })}
                              </p>
                            </div>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </Modal.Body>
                <Modal.Footer className="border-0 pt-0">
                  <div className="d-flex justify-content-end w-100 gap-3">
                    <Button
                      variant="outline-secondary"
                      type="button"
                      onClick={() => {
                        // Reset form and states when closing
                        formik.resetForm();
                        setToggleNewPasswordType(false);
                        setToggleConfPasswordType(false);
                        setPasswordsMatch(true);
                        setIsLongEnough(false);
                        setIsRandom(false);
                        setIsUnique(false);
                        handleClose();
                      }}
                      className="btn btn-outline-secondary font-weight-bold px-4"
                      disabled={formik.isSubmitting}
                    >
                      <FormattedMessage id="CLOSE" />
                    </Button>

                    <Button
                      variant="primary"
                      type="submit"
                      disabled={
                        !formik.isValid ||
                        !passwordsMatch ||
                        formik.isSubmitting
                      }
                      className="btn btn-primary font-weight-bold px-4"
                    >
                      {formik.isSubmitting ? (
                        <>
                          <Spinner
                            as="span"
                            animation="border"
                            size="sm"
                            role="status"
                            aria-hidden="true"
                            className="me-2"
                          />
                          <span>
                            {intl.formatMessage({ id: "Please wait..." })}
                          </span>
                        </>
                      ) : (
                        intl.formatMessage({
                          id: "Reset_Pass",
                        })
                      )}
                    </Button>
                  </div>
                </Modal.Footer>
              </FormikForm>
            </FormikProvider>
          );
        }}
      </Formik>
    </Modal>
  );
};

export default ChangePasswordModal;
