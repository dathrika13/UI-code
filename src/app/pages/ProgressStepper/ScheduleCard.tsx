import React from "react";
import popupCard from "../../../../assets/popupcard-BXe6tE-r.png";
import { useNavigate } from "react-router-dom";

const ScheduleCard = () => {
  const navigate = useNavigate();
  const backToSuppliers = () => {
    navigate("/tenant/suppliers", {
      state: { key: "Engagement" },
    });
  };
  return (
    <div className="card">
      <div className="card" style={{ width: "auto" }}>
        <img className="card-img-top" src={popupCard} alt="cardCap" />
        <div className="card-body">
          <h1 className="card-text">
            {/* Supplier Engagement has been Initiated ...! */}
            Assessment Assigned Successfully{" "}
          </h1>
          <div className="d-flex justify-content-end">
            <button
              onClick={() => backToSuppliers()}
              className="btn btn-primary "
            >
              Ok
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScheduleCard;
