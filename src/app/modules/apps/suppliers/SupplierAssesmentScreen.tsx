import React, { useState } from "react";
import Assessments from "../../../pages/survey/index";
import Select from "react-select/dist/declarations/src/Select";
import oracle from "../../../../../public/oracle_logo.png";
import workday from "../../../../../public/workday.png";
import sap from "../../../../../public/sap-icon.png";
import Icon1 from "../../../../../public/ai agent2.png";

import { useNavigate } from "react-router-dom";
import { IoMdArrowBack } from "react-icons/io";
import ProgressModel from "./ProgressModel";
import "./suppliers.css";

const SupplierAssesmentScreen = ({ setT, aItemsList }) => {
  const [selectedValue, setSelectedValue] = useState("");
  const options = [
    "Demo Supplier 1",
    "Treasury Wine Estates Ltd",
    "Berlin Package",
    "Demo Supplier 2",
    "Demo Supplier 3",
  ];

  const [showModal, setShowModal] = useState(false);
  const navigate = useNavigate();

  const handleCloseModal = () => {
    setShowModal(false);
  };

  return (
    <div className="p-4">
      <div className="d-flex gap-4 m-0 justify-content-start align-items-center">
        <IoMdArrowBack
          onClick={() => setT(false)}
          className="fs-1"
          style={{ cursor: "pointer" }}
        />
        <h2>New Assessment</h2>
      </div>
      <hr />

      <div className="d-flex gap-5 mt-5 ">
        <div className="d-flex justify-content-center align-items-center gap-2 px-5">
          <input type="checkbox" />

          <h3 className="m-0">Wine Limited</h3>
        </div>

        <div className=" d-flex justify-content-center align-items-center gap-2">
          <input type="checkbox" />

          <h3 className="m-0">Wine Limited</h3>
        </div>
      </div>
      <div className="mt-6 ">
        <div className="d-flex justify-content-between py-5 px-5">
          <h3>Supplier Name : Wine Limited</h3>

          <h3>
            Website :{" "}
            <a href="https://www.tweglobal.com/">https://www.tweglobal.com/</a>
          </h3>

          <h3>Score : {Math.floor(Math.random() * 100)}</h3>
        </div>
      </div>

      <div className="mt-5 px-4">
        <h2>Assessment</h2>
        <select
          className="form-select w-50"
          onChange={(e) => setSelectedValue(e.target.value)}
        >
          <option value="">Select</option>
          {options.map((option, index) => (
            <option key={index} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>

      <h2 className="mt-6 px-4">Data Source</h2>
      <div className="card p-4">
        <div className="d-flex justify-content-around w-100 mt-1 p-3">
          <div className="w-25">
            <h3 className="text-center">Documents</h3>

            <div className="card p-4 text-center d-flex justify-content-between flex-column h-50 mt-5 shadow-sm">
              <h5>Sustainability Report-2021</h5>
              <h5>Sustainability Report-2022</h5>
              <h5>Sustainability Report-2023</h5>
            </div>
          </div>
          <div className="w-25">
            <h3 className="text-center">Integrations</h3>
            <div className="card p-4 text-center">
              <img
                className="card onHoverImg shadow-sm"
                style={{ height: "198px" }}
                src={sap}
                alt=""
              />
              <img
                className="card my-1 onHoverImg shadow-sm"
                src={oracle}
                alt=""
              />
              <img
                className="card onHoverImg shadow-sm"
                style={{ height: "178px" }}
                src={workday}
                alt=""
              />
            </div>
          </div>
        </div>
      </div>

      <div className="d-flex justify-content-between mt-5 ">
        <div>
          {" "}
          <img className="card " src={Icon1} alt="" width={60} />
        </div>

        <div className="gap-2">
          <button className="btn btn-secondary mx-2">Back</button>
          <button
            className="btn btn-primary"
            onClick={() => {
              setShowModal(true); // Only trigger when the condition is met
            }}
          >
            Next
          </button>
        </div>
      </div>
      <ProgressModel
        showModal={showModal}
        setT={setT}
        handleCloseModal={handleCloseModal}
      />
    </div>
  );
};

export default SupplierAssesmentScreen;
