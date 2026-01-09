import { FormikSelect } from "@/app/components/FormikSelect";
import { useState } from "react";
import "./flashReportForm.css";
import { useParams, useSearchParams } from "react-router-dom";
import { useIntl } from "react-intl";

const typeOfIncident = {
  fatalIncident: "Fatal Incident",
  lossTimeInjury: "Loss Time Injury",
  minorInjury: "Minor Injury",
  firstAidIncident: "First Aid Incident",
  dangerousOccurence: "Dangerous Occurence",
  fireExplosion: "Fire & Explosion",
  nearMiss: "Near Miss",
  trafficIncidents: "Traffic Incidents",
  environmentalIncident: "Environmental Incident",
};
export const FlashReportForms = () => {
  const intl = useIntl();
  const [helpStatus, setHelpStatus] = useState(false);
  const params = useParams();

  return (
    <div className="container-fluid">
      <div className="row">
        <div className="col-12">
          <h1>
            <i
              className="bi bi-arrow-left m-3"
              style={{ fontSize: "2rem", color: "black", fontWeight: "black" }}
              onClick={() => window.history.back()}
            ></i>

            {intl.formatMessage({ id: "Flash Incident Report" })}
          </h1>{" "}
        </div>
      </div>
      <h2 className="my-8">Overview</h2>

      <div className="col-12">
        <form action="">
          <div className="row my-8">
            <div className="col-lg-3 col-md-3 col-sm-12">
              <p className="pt-4">
                {intl.formatMessage({ id: "Type of Incident" })}
              </p>
            </div>
            <div className="col-lg-5  col-md-5 col-sm-12">
              <select
                className="form-select"
                aria-label="Default select example"
                disabled={true}
              >
                <option value={params.incidentType}>
                  {params.incidentType
                    ? typeOfIncident[params.incidentType]
                    : "Select Incident Type"}
                </option>
              </select>
            </div>
          </div>
          <div className="row my-8">
            <div className="col-lg-3 col-md-3 col-sm-12">
              <p className="pt-4">{intl.formatMessage({ id: "Location" })}</p>
            </div>
            <div className="col-lg-5  col-md-5 col-sm-12">
              <input
                type="text"
                className="form-control"
                id="exampleFormControlInput1"
              />
            </div>
          </div>
          <div className="row my-8">
            <div className="col-lg-3 col-md-3 col-sm-12">
              <p className="pt-4">
                {intl.formatMessage({ id: "Date & Time" })}
              </p>
            </div>
            <div className="col-lg-5  col-md-5 col-sm-12 d-flex gap-13">
              <div className="col-6">
                <input
                  type="date"
                  className="form-control"
                  id="exampleFormControlInput1"
                />
              </div>
              <div className="col-5">
                <input
                  type="time"
                  className="form-control"
                  id="exampleFormControlInput1"
                />
              </div>
            </div>
          </div>
          <div className="row my-8">
            <div className="col-lg-3 col-md-3 col-sm-12 h-6">
              <p className="pt-4">
                {intl.formatMessage({ id: "Reported By" })}
              </p>
            </div>
            <div className="col-lg-5  col-md-5 col-sm-12 ">
              <input
                type="text"
                className="form-control"
                id="exampleFormControlInput1"
              />
              <div className="form-check my-3 p-0">
                <input
                  className="form-check-input-lg border-primary w-15px h-15px"
                  type="checkbox"
                  value=""
                  id="flexCheckDefault"
                  onChange={() => setHelpStatus(!helpStatus)}
                />
                <label
                  className="form-check-label mx-3"
                  htmlFor="flexCheckDefault"
                >
                  {intl.formatMessage({ id: "Reporting on behalf of" })}
                </label>
              </div>
              {helpStatus && (
                <div className="col-12 ">
                  <select
                    className="form-select"
                    aria-label="Default select example"
                  >
                    <option value={""}>
                      {intl.formatMessage({ id: "Select any name here" })}
                    </option>
                  </select>
                </div>
              )}
            </div>
          </div>
          <div className="row my-8">
            <div className="col-lg-3 col-md-3 col-sm-12">
              <p className="pt-4">
                {intl.formatMessage({ id: "Reporting Manager" })}
              </p>
            </div>
            <div className="col-lg-5  col-md-5 col-sm-12">
              <input
                type="text"
                className="form-control"
                id="exampleFormControlInput1"
              />
            </div>
          </div>
          <div className="row my-8">
            <div className="col-lg-3 col-md-3 col-sm-12">
              <p className="m-0">
                {intl.formatMessage({ id: "Name of Supplier/Contractor" })}
              </p>
              <p className="p-0">(If any)</p>
            </div>
            <div className="col-lg-5  col-md-5 col-sm-12">
              <input
                type="text"
                className="form-control"
                id="exampleFormControlInput1"
              />
            </div>
          </div>
        </form>
      </div>
      <h2 className="my-8">
        {intl.formatMessage({ id: "Details of Injured / Affetcted Person" })}
      </h2>

      <div className="col-12">
        <form action="">
          <div className="row my-8">
            <div className="col-lg-3 col-md-3 col-sm-12">
              <p className="pt-4">
                {intl.formatMessage({ id: "Name of the Person" })}
              </p>
            </div>
            <div className="col-lg-5  col-md-5 col-sm-12">
              <input
                type="text"
                className="form-control"
                id="exampleFormControlInput1"
              />
            </div>
          </div>
          <div className="row my-8">
            <div className="col-lg-3 col-md-3 col-sm-12">
              <p className="pt-4">
                {intl.formatMessage({ id: "Relation with Reporting Company" })}
              </p>
            </div>
            <div className="col-lg-5  col-md-5 col-sm-12">
              <select
                className="form-select"
                aria-label="Default select example"
              >
                <option value={""}>
                  {" "}
                  {intl.formatMessage({ id: "Select" })}
                </option>
                <option value="1">
                  {intl.formatMessage({ id: "Contract Employee" })}
                </option>
                <option value="2">
                  {" "}
                  {intl.formatMessage({ id: "Third Party Employee" })}
                </option>
                <option value="3">
                  {" "}
                  {intl.formatMessage({ id: "Visitor" })}
                </option>
              </select>
            </div>
          </div>
          <div className="row my-8">
            <div className="col-lg-3 col-md-3 col-sm-12">
              <p className="pt-4">
                {intl.formatMessage({ id: "Role/Trade/Profession" })}
              </p>
            </div>
            <div className="col-lg-5  col-md-5 col-sm-12">
              <input
                type="text"
                className="form-control"
                id="exampleFormControlInput1"
              />
            </div>
          </div>
          <div className="row my-8">
            <div className="col-lg-3 col-md-3 col-sm-12">
              <p className="pt-4"> {intl.formatMessage({ id: "Age" })}</p>
            </div>
            <div className="col-lg-5  col-md-5 col-sm-12">
              <input
                type="text"
                className="form-control"
                id="exampleFormControlInput1"
              />
            </div>
          </div>
          <div className="row my-8">
            <div className="col-lg-3 col-md-3 col-sm-12">
              <p className="pt-4">{intl.formatMessage({ id: "Experience" })}</p>
            </div>
            <div className="col-lg-5  col-md-5 col-sm-12">
              <input
                type="text"
                className="form-control"
                id="exampleFormControlInput1"
              />
            </div>
          </div>
          <div className="row my-8">
            <div className="col-lg-3 col-md-3 col-sm-12">
              <p className="pt-4">
                {intl.formatMessage({ id: "Details of Incident & Injury" })}
              </p>
            </div>
            <div className="col-lg-5  col-md-5 col-sm-12">
              <textarea
                className="form-control"
                id="exampleFormControlInput1"
                style={{ height: "100px" }}
              />
            </div>
          </div>
          <div className="row my-8">
            <div className="col-lg-3 col-md-3 col-sm-12">
              <p className="pt-4">
                {intl.formatMessage({ id: "Immediate Actions Taken" })}
              </p>
            </div>
            <div className="col-lg-5  col-md-5 col-sm-12">
              <input
                type="text"
                className="form-control"
                id="exampleFormControlInput1"
              />
            </div>
          </div>
          <div className="row my-8">
            <div className="col-lg-3 col-md-3 col-sm-12">
              <p className="pt-4">
                {intl.formatMessage({
                  id: "Upload Photos / Videos / Recording",
                })}
              </p>
            </div>
            <div className="col-lg-5  col-md-5 col-sm-12">
              <div className="input-group mb-3 d-flex">
                {/* <span className="input-group-text border border-dotted border-3 border-secondary">
                  <i className="bi bi-upload"></i>
                </span> */}
                {/* <input
                  type="file"
                  className="form-control border border-dotted border-3 border-secondary"
                  aria-label="Text input with dropdown button"
                /> */}
                <label className="custom-file-upload input-group-text border border-dotted border-3 border-secondary w-80">
                  <input
                    type="file"
                    style={{ display: "none" }}
                    className="form-control border border-dotted border-3 border-secondary"
                  />
                  <i className="bi bi-upload"></i>
                </label>
                <button
                  className="btn btn-outline-secondary dropdown-toggle border border-dotted border-3 border-secondary w-20"
                  type="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                ></button>
                <ul className="dropdown-menu dropdown-menu-end">
                  <li>
                    <a className="dropdown-item" href="#">
                      {intl.formatMessage({ id: "Action" })}
                    </a>
                  </li>
                  <li>
                    <a className="dropdown-item" href="#">
                      {intl.formatMessage({ id: "Another action" })}
                    </a>
                  </li>
                  <li>
                    <a className="dropdown-item" href="#">
                      {intl.formatMessage({ id: "Something else here" })}
                    </a>
                  </li>
                  <li>
                    <hr className="dropdown-divider" />
                  </li>
                  <li>
                    <a className="dropdown-item" href="#">
                      {intl.formatMessage({ id: "Separated link" })}
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
          <div className="row my-8">
            <div className="col-lg-3 col-md-3 col-sm-12">
              <p className="">
                {intl.formatMessage({
                  id: "Does this Incident Required to File a Claim",
                })}
              </p>
            </div>
            <div className="col-lg-5  col-md-5 col-sm-12">
              <div className="form-check form-check-inline">
                <input
                  className="form-check-input"
                  type="radio"
                  name="inlineRadioOptions"
                  id="inlineRadio1"
                  value="option1"
                />
                <label className="form-check-label" htmlFor="inlineRadio1">
                  {intl.formatMessage({ id: "Yes" })}
                </label>
              </div>
              <div className="form-check form-check-inline">
                <input
                  className="form-check-input"
                  type="radio"
                  name="inlineRadioOptions"
                  id="inlineRadio2"
                  value="option2"
                />
                <label className="form-check-label" htmlFor="inlineRadio2">
                  {intl.formatMessage({ id: "No" })}
                </label>
              </div>
            </div>
          </div>
          <div className="row my-8">
            <div className="col-lg-8 col-md-8 col-sm-12 d-grid gap-2 d-md-flex justify-content-md-end">
              <button className="btn btn-secondary me-md-2" type="button">
                {intl.formatMessage({ id: "Cancel" })}
              </button>
              <button className="btn btn-primary" type="button">
                {intl.formatMessage({ id: "Submit" })}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
