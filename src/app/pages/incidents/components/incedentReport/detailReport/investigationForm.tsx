import { useState } from "react";
import { useIntl } from "react-intl";

export default function FormInvestigationForm() {
  const intl = useIntl();

  const [helpStatus, setHelpStatus] = useState(false);

  return (
    <div className="container-fluid">
      <div className="row">
        <div className="col-12">
          <h1>{intl.formatMessage({ id: "Incident Investigation" })}</h1>{" "}
        </div>
      </div>
      <h2 className="my-8">{intl.formatMessage({ id: "General Details" })}</h2>

      <div className="col-12">
        <form action="">
          <div className="row my-8">
            <div className="col-lg-3 col-md-3 col-sm-12">
              <p className="pt-4">
                {intl.formatMessage({ id: "Business Unit" })}
              </p>
            </div>
            <div className="col-lg-5  col-md-5 col-sm-12">
              <select
                className="form-select"
                aria-label="Default select example"
              >
                <option selected>
                  {" "}
                  {intl.formatMessage({ id: "Select Incident Type" })}
                </option>
                <option value="1">
                  {" "}
                  {intl.formatMessage({ id: "Fatal Incident" })}
                </option>
                <option value="2">
                  {" "}
                  {intl.formatMessage({ id: "Loss Time Injury" })}{" "}
                </option>
                <option value="3">
                  {" "}
                  {intl.formatMessage({ id: "Minor Injury" })}
                </option>
              </select>
            </div>
          </div>
          <div className="row my-8">
            <div className="col-lg-3 col-md-3 col-sm-12">
              <p className="pt-4">{intl.formatMessage({ id: "Sub Unit" })}</p>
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
                {" "}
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
                {intl.formatMessage({ id: "Flash Incident Reported" })}
              </p>
            </div>
            <div className="col-lg-5  col-md-5 col-sm-12  mt-4">
              <div className="checks rounded-4 ">
                <i className="bi bi-check2" style={{ color: "#50CD89" }}></i>{" "}
                {intl.formatMessage({ id: "Yes" })}
              </div>
            </div>
          </div>
          <div className="row my-8">
            <div className="col-lg-3 col-md-3 col-sm-12">
              <p className="pt-4">
                {intl.formatMessage({ id: "Flash Incident Reporting Time" })}
              </p>
            </div>
            <div className="col-lg-4 col-md-4 col-sm-12">
              <button type="button" className="btn btn-link">
                {intl.formatMessage({
                  id: "Fetched From System Automatically",
                })}
              </button>
            </div>
          </div>

          <div className="col-12 mt-20">
            <h4>{intl.formatMessage({ id: "Type of Incident" })}</h4>
          </div>
          <div className="col-12 mt-10">
            <h4>
              Incident Involves Injury
              {intl.formatMessage({ id: "Incident Involves Injury " })}
            </h4>
          </div>
          <div className="col-12 d-flex gap-20 flex-wrap mt-5">
            <div className="form-check">
              <input
                className="form-check-input"
                type="checkbox"
                value=""
                id="checkbox1"
              />
              <label className="form-check-label" htmlFor="checkbox1">
                {intl.formatMessage({ id: "Fatal Incident" })}
              </label>
            </div>
            <div className="form-check">
              <input
                className="form-check-input"
                type="checkbox"
                value=""
                id="checkbox1"
              />
              <label className="form-check-label" htmlFor="checkbox1">
                {intl.formatMessage({ id: "Loss Time Injury" })}
              </label>
            </div>
            <div className="form-check">
              <input
                className="form-check-input"
                type="checkbox"
                value=""
                id="checkbox1"
              />
              <label className="form-check-label" htmlFor="checkbox1">
                {intl.formatMessage({ id: "Medical Treatment Case" })}
              </label>
            </div>
            <div className="form-check">
              <input
                className="form-check-input"
                type="checkbox"
                value=""
                id="checkbox1"
              />
              <label className="form-check-label" htmlFor="checkbox1">
                {intl.formatMessage({ id: "Minor Injury" })}
              </label>
            </div>
            <div className="form-check">
              <input
                className="form-check-input"
                type="checkbox"
                value=""
                id="checkbox1"
              />
              <label className="form-check-label" htmlFor="checkbox1">
                {intl.formatMessage({ id: "First Aid Injury" })}
              </label>
            </div>
          </div>
          <div className="col-12 mt-15">
            <h4>
              {intl.formatMessage({ id: "Incident not Involves Injury" })}
            </h4>
          </div>
          <div className="col-12">
            <div className="form-check mt-5">
              <input
                className="form-check-input "
                type="checkbox"
                value=""
                id="checkbox1"
              />
              <label className="form-check-label" htmlFor="checkbox1">
                {intl.formatMessage({ id: "Nearmiss" })}
              </label>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
