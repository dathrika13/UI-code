/* eslint-disable jsx-a11y/anchor-is-valid */
import { FC, useCallback, useEffect, useState } from "react";
import { useAuth } from "../../../../app/modules/auth";
import { ThemeModeSwitcher } from "../theme-mode/ThemeModeSwitcher";
import { useIntl } from "react-intl";
import { MyProfile } from "./MyProfile";
import { useContextService } from "@/app/hooks/useContextService";
import { useGetUserById } from "@/app/api/user-management/api";
import { useNavigate } from "react-router-dom";

const HeaderUserMenu: FC = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [showModalDelete, setShowModalDelete] = useState(false);

  //   });

  const { data: userDetaisls, isFetching } = useGetUserById(
    currentUser?.userId,
    // userDataget,
  );

  const onUpdate = () => {
    navigate("/setup/user-management/edit?page=my-profile", {
      state: userDetaisls?.data,
    });
  };

  const { data } = useContextService(currentUser?.userName);
  const intl = useIntl();
  const handleCloseModal = () => {
    setShowModalDelete(false);
  };
  useEffect(() => {
    if (currentUser?.firstLogin) {
      setShowModalDelete(true);
    }
  }, [currentUser]);

  return (
    <div
      className="menu menu-sub menu-sub-dropdown menu-column menu-rounded menu-gray-600 menu-state-bg menu-state-primary fw-bold py-4 fs-6 w-275px"
      data-kt-menu="true"
    >
      <div className="menu-item px-3">
        <div className="menu-content d-flex align-items-center px-3">
          <div className="symbol symbol-50px me-5">
            {data?.picture ? (
              <img
                style={{ maxHeight: "40px", maxWidth: "40px", height: "auto" }}
                src={`data:image/jpeg;base64,${data?.picture}`}
                alt=""
              />
            ) : (
              <div
                className="text-ml text-center text-xl-start text-capitalize"
                style={{
                  padding: "10px",
                  backgroundColor: "#f8f9fa",
                  borderRadius: "5px",
                }}
              >
                {data?.firstName && (
                  <>
                    <strong className="fs-1">
                      {data.firstName.charAt(0).toUpperCase()}
                    </strong>
                    <strong className="fs-1">
                      {data.lastName.charAt(0).toUpperCase()}
                    </strong>
                  </>
                )}
                {/* Additional content or fallback behavior can be added here */}
              </div>
            )}
          </div>

          <div className="d-flex flex-column">
            <div className="fw-bolder d-flex align-items-center fs-5">
              {currentUser?.firstName} {currentUser?.lastName}
              {/* <span className="badge badge-light-success fw-bolder fs-8 px-2 py-1 ms-2">
                Pro
              </span> */}
            </div>
            <span
              className="fw-bold text-muted text-hover-primary fs-7 text-wrap"
              style={{
                wordBreak: "break-word",
                maxWidth: "100%",
                display: "block",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {currentUser?.email}
            </span>
          </div>
        </div>
      </div>
      {/* <div className="separator my-2"></div> */}
      {/* 
      <div className="menu-item px-5">
        <a href="#" className="menu-link px-5">
          <span className="menu-text">
            {intl.formatMessage({ id: "MY_PROJECTS" })}
          </span>
          <span className="menu-badge">
            <span className="badge badge-light-danger badge-circle fw-bolder fs-7">
              3
            </span>
          </span>
        </a>
      </div>

      <div
        className="menu-item px-5"
        data-kt-menu-trigger="hover"
        data-kt-menu-placement="left-start"
        data-kt-menu-flip="bottom"
      >
        <a href="#" className="menu-link px-5">
          <span className="menu-title">
            {intl.formatMessage({ id: "MY_TASKS" })}
          </span>
          <span className="menu-arrow"></span>
        </a>
      </div> */}

      {/* <div className="separator my-2"></div> */}
      <div className="menu-item px-5">
        <span
          className="menu-link px-5"
          onClick={() => {
            // setUserDataget(true);
            onUpdate();
          }}
        >
          {intl.formatMessage({ id: "My Profile" })}
        </span>
      </div>

      <div className="menu-item px-5">
        <span
          className="menu-link px-5"
          onClick={() => setShowModalDelete(true)}
        >
          {intl.formatMessage({ id: "Change Password" })}
        </span>
        <MyProfile
          showModalDelete={showModalDelete}
          handleCloseModal={handleCloseModal}
          FirstLogin={currentUser?.firstLogin}
        />
      </div>
      {/* <div className="menu-item px-5 my-1">
        <a href="#" className="menu-link px-5">
          <span className="menu-text">Theme</span>
        </a>

        <ThemeModeSwitcher menuTrigger="hover" menuPlacement="left-end" />
      </div> */}

      <div className="menu-item px-5">
        <a onClick={logout} className="menu-link px-5">
          {intl.formatMessage({ id: "SIGN_OUT" })}
        </a>
      </div>
    </div>
  );
};

export { HeaderUserMenu };
