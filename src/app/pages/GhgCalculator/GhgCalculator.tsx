import React, { useState } from "react";
import { FormikSelect } from "../../components/FormikSelect";
import { Button } from "react-bootstrap";
import { Formik, Form as FormikForm } from "formik";
import GHGTabsComponnet from "./GHGTabsComponnet/GHGTabsComponnetScope1";
import { useLocation, useNavigate } from "react-router-dom";

const GhgCalculator = () => {
  const navigate = useNavigate();
  const [selectedOption, setSelectedOption] = useState("k");
  const options = ["America", "India", "Canada", "Japan", "China"];

  const handleSelectChange = (event) => {
    setSelectedOption(event.target.value);
  };

  return (
    <>
      {selectedOption !== "" ? (
        <GHGTabsComponnet />
      ) : (
        <div className="card p-5 d-flex align-items-center justify-content-center">
          <h1 style={{ margin: 50 }}>GHG calculator's</h1>
          <h1>
            <label className="m-1 p-4" htmlFor="dropdown">
              Please Select Location
            </label>
          </h1>
          <select
            className="p-3 border w-25 fs-2 m-5"
            id="dropdown"
            value={selectedOption}
            onChange={handleSelectChange}
          >
            <option value="">Choose an option</option>
            {options.map((option, index) => (
              <option key={index} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      )}
    </>
  );
};

export default GhgCalculator;
