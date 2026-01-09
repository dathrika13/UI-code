/* eslint-disable jsx-a11y/anchor-is-valid */
import { useEffect, useState } from "react";
import clsx from "clsx";
import { useFormik } from "formik";
import { login } from "../core/_requests";
import { useAuth } from "../core/Auth";
import z from "zod";
import toast from "react-hot-toast";
import { AxiosError } from "axios";
import { useIntl } from "react-intl";
import { useLocation, useNavigate } from "react-router-dom";
import ForgotPasswordModal from "./forgotPasswords";
import ChangePasswordModal from "./changesPassword";
import { showErrorToast, showSuccessToast } from "@/app/components/tost";

export const toAbsoluteUrl = (pathname: string) => {
  const baseURL = import.meta.env.BASE_URL;
  let url = pathname;
  if (baseURL === "/") {
    return url;
  }
  return baseURL + url;
};

const initialValues = {
  username: "",
  password: "",
};

/*
  Formik+YUP+Typescript
  https://jaredpalmer.com/formik/docs/tutorial#getfieldprops
  https://medium.com/@maurice.de.beijer/yup-validation-and-typescript-and-formik-6c342578a20e
*/

export function Login() {
  const intl = useIntl();
  const [toggleType, setToggleType] = useState(false);
  const location = useLocation();
  const navigation = useNavigate();

  const [loading, setLoading] = useState(false);
  const [loginError, setLoginError] = useState(false);
  const { saveAuth, setCurrentUser, setIsloader } = useAuth();
  const [rememberMe, setRememberMe] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [showChagePassword, setChagePassword] = useState(false);
  const [urlEmal, setUrlEmail] = useState("");
  const [urlToken, setUrlToken] = useState("");

  useEffect(() => {
    const savedUsername = localStorage.getItem("username");
    const savedPassword = localStorage.getItem("password");
    if (savedUsername && savedPassword) {
      formik.setFieldValue("username", savedUsername);
      formik.setFieldValue("password", savedPassword);
      setRememberMe(true);
    }
  }, []);

  useEffect(() => {
    // Use location.search to get query parameters from URL
    const queryParams = new URLSearchParams(location.search);

    // Get timestamp, email, and token from query parameters
    const timestamp = queryParams.get("timestamp");
    const email = queryParams.get("email");
    const token = queryParams.get("token");

    // Check if password reset link is provided (contains timestamp)
    if (timestamp) {
      const currentTime = Date.now();
      const expirationTime = Number(timestamp) + 900 * 1000; // 15 minutes in milliseconds

      // Check if the reset link is expired
      if (currentTime > expirationTime) {
        // Show error message for expired link
        showErrorToast(
          intl.formatMessage({ id: "PASSWORD_RESET_LINK_EXPIRED_TITLE" }),
          intl.formatMessage({ id: "PASSWORD_RESET_LINK_EXPIRED_MESSAGE" }),
        );

        // Clean URL parameters
        window.history.replaceState(
          {},
          document.title,
          window.location.pathname,
        );
      } else if (email && token) {
        // Link is valid and contains required parameters
        setChagePassword(true);

        try {
          // Decode the base64 encoded email
          const decodedEmail = atob(email);
          setUrlEmail(decodedEmail);
          setUrlToken(token);

          // Clean URL parameters for security
          window.history.replaceState(
            {},
            document.title,
            window.location.pathname,
          );
        } catch (error) {
          // Handle invalid base64 encoding in email
          showErrorToast(
            intl.formatMessage({ id: "INVALID_RESET_LINK_TITLE" }),
            intl.formatMessage({ id: "INVALID_RESET_LINK_ENCODING_MESSAGE" }),
          );
          window.history.replaceState(
            {},
            document.title,
            window.location.pathname,
          );
        }
      } else {
        // Missing email or token
        showErrorToast(
          intl.formatMessage({ id: "INVALID_RESET_LINK_TITLE" }),
          intl.formatMessage({ id: "INVALID_RESET_LINK_MISSING_INFO_MESSAGE" }),
        );
        window.history.replaceState(
          {},
          document.title,
          window.location.pathname,
        );
      }
    }
  }, [location]);

  const loginSchema = z.object({
    username: z.string({
      required_error: intl.formatMessage({ id: "AUTH.USERNAME.REQUIRED" }),
    }),
    // .min(3, {
    //   message: intl.formatMessage({ id: "AUTH.USERNAME.MIN_LENGTH" }),
    // }),

    password: z
      .string({
        required_error: intl.formatMessage({ id: "AUTH.PASSWORD.REQUIRED" }),
      })
      .min(8, {
        message: intl.formatMessage({ id: "AUTH.PASSWORD.MIN_LENGTH" }),
      })
      .max(50, {
        message: intl.formatMessage({ id: "AUTH.PASSWORD.MAX_LENGTH" }),
      }),
  });

  const formik = useFormik({
    initialValues,
    validate: (values) => {
      try {
        loginSchema.parse(values);
      } catch (e) {
        if (e instanceof z.ZodError) {
          return e.formErrors.fieldErrors;
        }
      }
    },

    onSubmit: async (values, { setStatus, setSubmitting }) => {
      if (rememberMe) {
        localStorage.setItem("username", values.username);
        localStorage.setItem("password", values.password);
      } else {
        localStorage.removeItem("username");
        localStorage.removeItem("password");
      }
      setLoading(true);
      setLoginError(false);
      setIsloader(true);
      try {
        const { data: auth } = await login(values.username, values.password);
        saveAuth(auth);
        setCurrentUser(auth);
      } catch (error) {
        console.error(error);
        saveAuth(undefined);
        setStatus(
          (error as any).response?.data.message ??
            intl.formatMessage({ id: "AUTH.LOGIN.INCORRECT" }),
        );
        if (error instanceof AxiosError) {
          toast.error(error.response?.data.message);
        }
        setSubmitting(false);
        setLoading(false);
        setLoginError(true);
      } finally {
        setIsloader(false);
      }
    },
  });

  return (
    <div className="d-flex flex-center">
      <form
        className="form w-100 mt-10 w-lg-400px"
        onSubmit={formik.handleSubmit}
        noValidate
        id="kt_login_signin_form"
      >
        <div className="">
          <img
            alt={intl.formatMessage({ id: "LOGO_ALT_TEXT" })}
            src={toAbsoluteUrl("/media/logos/default.svg")}
            className="h-35px mb-3"
          />
        </div>
        <div className="mt-6">
          <h1
            className="text-dark fw-bold mb-2 mx-0"
            style={{ fontSize: "22px", fontWeight: "600", color: "525252" }}
          >
            {intl.formatMessage({ id: "Sign In" })}
          </h1>
        </div>

        <div className="text-center my-3">
          <span
            className="text-gray-500 fw-semibold"
            style={{ fontSize: "14px", position: "relative" }}
          >
            <span
              style={{
                position: "absolute",
                left: "0",
                right: "0",
                top: "50%",
                borderTop: "1px solid #e0e0e0",
                zIndex: "-1",
              }}
            ></span>
          </span>
        </div>

        <div className="fv-row mb-8 mt-8">
          <label
            className="form-label fs-7 fw-bold "
            style={{ fontSize: "14px", color: "#666" }}
          >
            {intl.formatMessage({ id: "AUTH.INPUT.USERNAME" })}
          </label>
          <input
            placeholder={intl.formatMessage({ id: "USERNAME_PLACEHOLDER" })}
            {...formik.getFieldProps("username")}
            className={clsx(
              "form-control bg-transparent",
              {
                "is-invalid": formik.touched.username && formik.errors.username,
              },
              {
                "is-valid": formik.touched.username && !formik.errors.username,
              },
            )}
            type="text"
            name="username"
            autoComplete="on"
          />
          {formik.touched.username && formik.errors.username && (
            <div className="fv-plugins-message-container">
              <span role="alert" className="text-danger">
                {formik.errors.username}
              </span>
            </div>
          )}
        </div>

        <div className="fv-row mb-5">
          <label
            className="form-label fw-bold fs-7 mb-2"
            style={{ fontSize: "14px", color: "#666" }}
          >
            {intl.formatMessage({ id: "AUTH.INPUT.PASSWORD" })}
          </label>

          <div className="position-relative">
            <input
              type={!toggleType ? "password" : "text"}
              autoComplete="on"
              placeholder={intl.formatMessage({ id: "PASSWORD_PLACEHOLDER" })}
              {...formik.getFieldProps("password")}
              className={clsx(
                "form-control bg-transparent",
                {
                  "is-invalid":
                    formik.touched.password && formik.errors.password,
                },
                {
                  "is-valid":
                    formik.touched.password && !formik.errors.password,
                },
              )}
            />
            <span
              className="btn btn-sm btn-icon position-absolute translate-middle top-50 end-0 "
              data-kt-password-meter-control="visibility"
              style={{ marginRight: "7px" }}
              onClick={() => setToggleType(!toggleType)}
            >
              {!toggleType ? (
                <i className="ki-duotone ki-eye-slash fs-2 ">
                  <span className="path1"></span>
                  <span className="path2"></span>
                  <span className="path3"></span>
                  <span className="path4"></span>
                </i>
              ) : (
                <i className="ki-duotone ki-eye fs-2">
                  <span className="path1"></span>
                  <span className="path2"></span>
                  <span className="path3"></span>
                </i>
              )}
            </span>
            {formik.touched.password && formik.errors.password && (
              <div className="fv-plugins-message-container mt-2 ">
                <div className="fv-help-block">
                  <span role="alert">{formik.errors.password}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="d-flex justify-content-between align-items-center mb-8">
          <div className="form-check mt-1">
            <input
              className="form-check-input"
              type="checkbox"
              id="rememberMe"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            <label className="form-check-label" htmlFor="rememberMe">
              {intl.formatMessage({ id: "AUTH.CHECKBOX.REMEMBER_ME" })}
            </label>
          </div>
          <a
            className="text-primary fw-bold pointer"
            role="button"
            onClick={() => setShowForgotPassword(true)}
          >
            {intl.formatMessage({ id: "AUTH.LINK.FORGET_PASSWORD" })}
          </a>
        </div>

        <div className="d-grid mb-10">
          <button
            type="submit"
            id="kt_sign_in_submit"
            className="btn btn-primary fw-bold py-3"
            disabled={formik.isSubmitting}
          >
            {!loading ? (
              <span className="indicator-label">
                {intl.formatMessage({ id: "AUTH.LOGIN.BUTTON" })}
              </span>
            ) : (
              <span className="indicator-progress" style={{ display: "block" }}>
                {intl.formatMessage({ id: "Please wait..." })}

                <span className="spinner-border spinner-border-sm align-middle ms-2"></span>
              </span>
            )}
          </button>
        </div>

        {loginError && (
          <div className="alert alert-danger d-flex align-items-center p-5 mb-8">
            <div className="d-flex">
              <span style={{ marginLeft: "10px", marginRight: "10px" }}>
                <h5 style={{ color: "#ff4b4b" }} className="mb-1">
                  <img
                    src={toAbsoluteUrl("/errorLogin.svg")}
                    alt={intl.formatMessage({ id: "INVALID_LOGIN_ALT_TEXT" })}
                    style={{
                      width: "25px",
                      marginLeft: "10px",
                      marginRight: "10px",
                    }}
                  />
                  {intl.formatMessage({ id: "AUTH.MESSAGE.ERROR" })}
                </h5>
                <div style={{ marginLeft: "45px", marginRight: "10px" }}>
                  {formik.status}
                </div>
              </span>
            </div>
          </div>
        )}

        <div className="text-center text-gray-600 fw-normal fs-7">
          {intl.formatMessage({ id: "AUTH.MESSAGE.NOT_REGISTERED" })}{" "}
          <a
            className="text-primary fw-bold pointer"
            role="button"
            onClick={() => navigation("/auth/registration")}
          >
            {intl.formatMessage({ id: "AUTH.BUTTON.SIGN_UP" })}
          </a>
        </div>
      </form>
      <ForgotPasswordModal
        show={showForgotPassword}
        handleClose={() => setShowForgotPassword(false)}
      />
      <ChangePasswordModal
        urlEmail={urlEmal}
        urlToken={urlToken}
        show={showChagePassword}
        handleClose={() => setChagePassword(false)}
      />
    </div>
  );
}
