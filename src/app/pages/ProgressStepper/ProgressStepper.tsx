import React, { useState } from "react";
import supplierSelect from "../../../../assets/supplierSelect.svg";
import EngSelect from "../../../../assets/EngagemnetFlow.svg";
import ScheduleSelect from "../../../../assets/ScheduleFlow.svg";

import "./ProgressStepper.css";
import { IoIosCheckmarkCircle } from "react-icons/io";
import { useNavigate, useSearchParams } from "react-router-dom";

const ProgressStepper = ({
  suppliersSelected,
  assessmentsSelected,
  scheduleDoneView,
}: {
  suppliersSelected?: string;
  assessmentsSelected?: string;
  scheduleDoneView?: boolean;
}) => {
  const [searchParams] = useSearchParams();
  const supplierId = searchParams.get("supplierId");
  const navigate = useNavigate();
  return (
    <div className="card shadow-sm">
      <div className="d-flex justify-content-around align-items-center p-7 mx-20 stepper-container">
        <div className="step w-25 position-relative">
          <img
            src={supplierSelect}
            alt="Supplier Select"
            className="cursor-pointer"
            onClick={() => navigate("/tenant/suppliers")}
          />
          <IoIosCheckmarkCircle
            className="fs-1 text-success position-absolute position-absolute mt-10"
            style={{ marginLeft: 45 }}
          />
          <h4>Supplier List</h4>
        </div>
        <div className="step-line animated-line"></div>
        <div className="step w-50 position-relative">
          <img
            src={EngSelect}
            alt="Supplier Select"
            className="cursor-pointer"
            onClick={() =>
              navigate(`/setup/assessments/list?supplierId=${supplierId}`)
            }
          />
          {suppliersSelected !== "suppliersSelected" && (
            <IoIosCheckmarkCircle
              className="fs-1 text-success position-absolute position-absolute mt-10"
              style={{ marginLeft: 45 }}
            />
          )}
          <h4>Scope Engagement</h4>
        </div>
        <div
          className={`step-line ${
            (suppliersSelected !== "suppliersSelected" ||
              assessmentsSelected === "assessmentsSelected") &&
            "animated-line"
          }`}
        ></div>
        <div className="step w-25 position-relative">
          <img
            src={ScheduleSelect}
            alt="Supplier Select"
            className="cursor-pointer"
          />
          {scheduleDoneView ? (
            <>
              <>
                <IoIosCheckmarkCircle
                  className="fs-1 text-success position-absolute position-absolute mt-10"
                  style={{ marginLeft: 45 }}
                />
              </>
            </>
          ) : (
            <>
              {suppliersSelected === "" &&
                assessmentsSelected !== "assessmentsSelected" && (
                  <>
                    <IoIosCheckmarkCircle
                      className="fs-1 text-success position-absolute position-absolute mt-10"
                      style={{ marginLeft: 45 }}
                    />
                  </>
                )}
            </>
          )}
          <h4>Schedule</h4>
        </div>
      </div>
    </div>
  );
};

export default ProgressStepper;
