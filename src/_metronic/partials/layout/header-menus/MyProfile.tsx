import {
  useCheckUserFirstTimeLogin,
  useGetUserById,
  useUpdateUser,
} from "@/app/api/user-management/api";
import { editInvite, myOrganization } from "@/app/modules/apps/suppliers/api";
import { Invite as IInvite } from "@/app/modules/apps/suppliers/types";
import { useAuth, UserModel } from "@/app/modules/auth";
import { AddPicture } from "@/app/pages/users-management/components/AddPicture";
import { queryClient } from "@/queryClient";
import { useMutation, useQuery } from "@tanstack/react-query";
import { AxiosError } from "axios";
import {
  ErrorMessage,
  Field,
  Form as FormikForm,
  Formik,
  FormikProvider,
  useFormik,
} from "formik";
import { useEffect, useState } from "react";
import { Button, Modal } from "react-bootstrap";
import toast from "react-hot-toast";
import { FormattedMessage, useIntl } from "react-intl";
import { z } from "zod";

interface passwordType {
  newPassword: string;
  confirmPassword: string;
}

export const MyProfile = ({
  showModalDelete,
  handleCloseModal,
  FirstLogin,
}) => {
  const [toggleType, setToggleType] = useState(false);
  const [toggleConfType, setToggleCofType] = useState(false);
  const [compare, setCompare] = useState(false);
  const [isValid, setIsValid] = useState("");
  const [isLongEnough, setIsLongEnough] = useState(false);
  const [isRandom, setIsRandom] = useState(false);
  const [isUnique, setIsUnique] = useState(false);
  const { currentUser, logout, setCurrentUser } = useAuth();
  const { mutateAsync: updateUser } = useUpdateUser();
  const { data, isFetching } = useGetUserById(
    currentUser?.userId,
    showModalDelete,
  );

  const intl = useIntl();

  const {
    data: getTanentData,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["my-organization-list", data?.data?.tenantId], // Corrected the queryKey spelling
    queryFn: () => myOrganization(data?.data?.tenantId),
    staleTime: 1000,
    refetchOnMount: true,
    enabled: data?.data?.tenantId !== undefined,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    const userdata: any = { ...currentUser, logo: getTanentData?.data[0].logo };
    setCurrentUser(userdata);
  }, [getTanentData]);

  // Reset all states when modal closes
  useEffect(() => {
    if (!showModalDelete) {
      setToggleType(false);
      setToggleCofType(false);
      setCompare(false);
      setIsLongEnough(false);
      setIsRandom(false);
      setIsUnique(false);
    }
  }, [showModalDelete]);

  const editInviteSupplier = useMutation({
    mutationKey: ["edit-supplier-list"],
    mutationFn: editInvite,
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["set-up-suppliers-list"],
      });
      // cancel(false);
    },
    onError: (error) => {
      if (error instanceof AxiosError && error.response?.status === 409) {
        toast.error(
          intl.formatMessage({ id: "Supplier with the same already exists" }),
        );
        return;
      }
      toast.error(intl.formatMessage({ id: "Failed to invite supplier" }));
    },
  });

  const validationSchema = z.object({
    newPassword: z
      .string()
      .min(8, intl.formatMessage({ id: "PASSWORD_MIN_LENGTH" }))
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?& ]{8,}$/,
        intl.formatMessage({ id: "PASSWORD_REQUIREMENTS_ERROR" }),
      ),
    confirmPassword: z
      .string()
      .min(8, "PASSWORD_MIN_LENGTH")
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?& ]{8,}$/,
        intl.formatMessage({ id: "PASSWORD_REQUIREMENTS_ERROR" }),
      ),
  });

  const formik = useFormik({
    initialValues: { newPassword: "", confirmPassword: "" },
    validate: (values: Record<string, any>) => {
      checkPasswordConditions(formik.values.newPassword);
      if (
        values.newPassword &&
        values.confirmPassword &&
        values.newPassword !== values.confirmPassword
      ) {
        setCompare(true);
      } else {
        setCompare(false);
      }
      try {
        validationSchema.parse(values);
      } catch (e) {
        if (e instanceof z.ZodError) {
          const formattedErrors = {};
          e.errors.forEach((error) => {
            const _path = error.path.join(".");
            formattedErrors[_path] = error.message;
          });
          return formattedErrors;
        }
      }
    },

    onSubmit: async (values, { setSubmitting }) => {
      const userRoles =
        (data?.data?.userRoles &&
          data?.data?.userRoles.map(
            (el: { roleName: string; userRoleStatus: string }): string => {
              return el.roleName;
            },
          )) ||
        [];

      if (data?.data?.picture) {
        data.data.picture = [
          {
            content: `data:image/jpeg;base64,${data?.data?.picture}`,
            type: "image/jpeg",
            name: `avatar_${data?.data?.firstName}.jpeg`,
          },
        ];
      }
      // If user is login first time after changing password forcePassReset shoul be false
      if (data?.data?.userLogin[0]?.forcePassReset) {
        data.data.userLogin[0].forcePassReset = false;
      }

      const payload = AddPicture({
        ...data.data,
        password: values.confirmPassword,
        tenantId: currentUser?.tenantId,
        userRoles,
      });
      try {
        const response = await updateUser({
          data: payload,
          id: data.data.id,
        });

        if (getTanentData?.data[0]?.status == "Inactive") {
          const payloadData: IInvite = {
            id: getTanentData?.data[0]?.id ? getTanentData?.data[0]?.id : "",
            name: getTanentData?.data[0]?.name,
            uidType: null,
            uidValue: null,
            displayName: null,
            pcFirstName: getTanentData?.data[0]?.pcFirstName
              ? getTanentData?.data[0]?.pcFirstName
              : "",
            pcLastName: getTanentData?.data[0]?.pcLastName
              ? getTanentData?.data[0]?.pcLastName
              : "",
            pcEmail: getTanentData?.data[0]?.pcEmail,
            pcBusinessPhoneNumber: getTanentData?.data[0]?.pcBusinessPhoneNumber
              ? getTanentData?.data[0]?.pcBusinessPhoneNumber
              : "",

            logo: null,
            hqCountry: null,
            defLang: null,
            defCurrency: null,
            esgScore: null,
            badge: null,
            hierarchyLevel: null,
            category: null,
            tier: null,
            status: "Active",
            type: "Supplier",
            tenantAddresses: [],
            tenantContacts: [],
            tenantData: [],
          };

          const data = new FormData();
          data.append(
            "tenantData",
            new Blob([JSON.stringify(payloadData)], {
              type: "application/json",
            }),
          );
          data.append("logo", "");

          const editData = await editInviteSupplier.mutateAsync({
            payload: data,
            id: payloadData?.id,
          });
        }
        handleCloseModal();
        toast.success(
          intl.formatMessage({
            id: "Succes_message",
          }),
        );

        logout();
      } catch (error) {
        toast.error(intl.formatMessage({ id: "Something went wrong" }));
      }
      setSubmitting(false);
    },
  });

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

  // Enhanced close handler that resets form
  const handleEnhancedCloseModal = () => {
    // Reset form
    formik.resetForm();
    // Reset all states
    setToggleType(false);
    setToggleCofType(false);
    setCompare(false);
    setIsLongEnough(false);
    setIsRandom(false);
    setIsUnique(false);
    // Call original close handler
    handleCloseModal();
  };

  return (
    <>
      <Modal
        show={showModalDelete}
        onHide={handleEnhancedCloseModal}
        className="modal-dialog-centered modal-lg"
        key={showModalDelete ? "open" : "closed"} // Force remount when modal opens/closes
      >
        <FormikProvider value={formik}>
          <FormikForm>
            <Modal.Header closeButton className="border-0 pb-0">
              <Modal.Title>
                <h2 className="fw-bold text-gradient">
                  {intl.formatMessage({ id: "Change Password" })}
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
                            {intl.formatMessage({
                              id: "NEW_PASSWORD_PLACEHOLDER",
                            })}
                          </label>

                          <div className="position-relative mb-3">
                            <Field
                              className="form-control form-control-lg border-2"
                              type={!toggleType ? "password" : "text"}
                              placeholder={intl.formatMessage({
                                id: "NEW_PASSWORD_PLACEHOLDER",
                              })}
                              name="newPassword"
                              autoComplete="off"
                            />

                            <button
                              className="btn btn-link position-absolute translate-middle top-50 end-0 me-n2"
                              data-kt-password-meter-control="visibility"
                              onClick={() => setToggleType(!toggleType)}
                              type="button"
                            >
                              {!toggleType ? (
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
                              type={!toggleConfType ? "password" : "text"}
                              placeholder={intl.formatMessage({
                                id: "Confirm Password",
                              })}
                              name="confirmPassword"
                              autoComplete="off"
                              onKeyDown={handleConfirmPasswordKeyDown}
                              onContextMenu={handleConfirmPasswordContextMenu}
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
                              onClick={() => setToggleCofType(!toggleConfType)}
                              type="button"
                            >
                              {!toggleConfType ? (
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
                          {compare ? (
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
                          <i className="ki-duotone ki-check text-white fs-5  "></i>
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
                              id: "Long_con",
                            })}
                          </p>
                        </div>
                      </li>

                      <li className="mb-3 d-flex align-items-start">
                        <span
                          className={`badge badge-circle ${formik.values.newPassword && formik.values.newPassword === formik.values.confirmPassword ? "bg-success" : "bg-primary"} me-3 mt-1`}
                        >
                          <i className="ki-duotone ki-check text-white fs-5"></i>
                        </span>
                        <div>
                          <h6 className="fw-bold mb-1">
                            {intl.formatMessage({ id: "Unique" })}
                          </h6>
                          <p className="text-muted small mb-0">
                            {intl.formatMessage({
                              id: "Unique_message",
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
                {FirstLogin ? (
                  <Button
                    variant="outline-primary"
                    type="button"
                    onClick={logout}
                    className="btn btn-outline-primary font-weight-bold px-4"
                  >
                    <FormattedMessage id="Go to login" />
                  </Button>
                ) : (
                  <Button
                    variant="outline-secondary"
                    type="button"
                    onClick={handleEnhancedCloseModal}
                    className="btn btn-outline-secondary font-weight-bold px-4"
                  >
                    <FormattedMessage id="Close" />
                  </Button>
                )}
                <Button
                  variant="primary"
                  type="submit"
                  disabled={!formik.isValid || compare}
                  className="btn btn-primary font-weight-bold px-4"
                >
                  <FormattedMessage id="Change Password" />
                </Button>
              </div>
            </Modal.Footer>
          </FormikForm>
        </FormikProvider>
      </Modal>
    </>
  );
};
