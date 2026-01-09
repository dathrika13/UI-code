import React from "react";
import toast, { Toaster } from "react-hot-toast";
// import { X } from 'lucide-react';
import { IoClose } from "react-icons/io5";
import Crossicon from "../../../public/Close.png";
import { IoIosCloseCircle } from "react-icons/io";

// Custom toast component that will be rendered inside react-hot-toast
const CustomToast = ({ t, title, message, icon }) => {
  return (
    <div
      className={`${
        t.visible ? "animate-enter" : "animate-leave"
      } max-w-md w-full bg-white shadow-md rounded-xl pointer-events-auto flex items-center overflow-hidden d-flex  `}
      style={{
        maxWidth: "520px",
        borderRadius: "12px",
        boxShadow: "0 2px 10px rgba(0, 0, 0, 0.08)",
        margin: "0 auto",
        padding: "9px 8px",
      }}
    >
      {icon === "success" && (
        <div className="flex-shrink-0  mt-5">
          <div
            style={{
              width: "55px",
              height: "55px",
              backgroundColor: "#FFEA9F",
              borderRadius: "8px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginLeft: "30px",
            }}
          >
            <div style={{ color: "#FFC24C", fontSize: "30px" }}>👍</div>
          </div>
        </div>
      )}

      {icon === "error" && (
        <div className="flex-shrink-0  mt-5">
          <div
            style={{
              width: "55px",
              height: "55px",
              backgroundColor: "white",
              borderRadius: "8px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginLeft: "30px",
              marginTop: "10px",
            }}
          >
            <IoIosCloseCircle
              className="text-danger"
              style={{ fontSize: "45px" }}
            />
          </div>
        </div>
      )}
      {icon === "info" && (
        <div className="flex-shrink-0  mt-5">
          <div
            style={{
              width: "55px",
              height: "55px",
              backgroundColor: "#FFEA9F",
              borderRadius: "8px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginLeft: "30px",
            }}
          >
            <div style={{ color: "#FFC24C", fontSize: "30px" }}>ℹ️</div>
          </div>
        </div>
      )}

      <div
        className="flex-1 flex flex-col justify-center mt-5  "
        style={{ marginLeft: "30px" }}
      >
        <h3 className="text-lg font-semibold text-gray-900 leading-tight">
          {title}
        </h3>
        <p className="text-sm text-gray-600">{message}</p>
      </div>
      <div
        style={{
          width: "23px",
          height: "25px",
          backgroundColor: "#e6e6e6" /* Bootstrap secondary color */,
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "2px 2px",
          cursor: "pointer",
        }}
      >
        <IoClose
          onClick={() => toast.dismiss(t.id)}
          size={16}
          style={{ color: "#666666" }}
        />
      </div>
    </div>
  );
};

// Helper functions to show different types of toasts
export const showSuccessToast = (title, message) => {
  return toast.custom(
    (t) => <CustomToast t={t} title={title} message={message} icon="success" />,
    { duration: 8000 },
  );
};

export const showErrorToast = (title, message) => {
  return toast.custom(
    (t) => <CustomToast t={t} title={title} message={message} icon="error" />,
    { duration: 8000 },
  );
};

export const showInfoToast = (title, message) => {
  return toast.custom(
    (t) => <CustomToast t={t} title={title} message={message} icon="info" />,
    { duration: 4000 },
  );
};
