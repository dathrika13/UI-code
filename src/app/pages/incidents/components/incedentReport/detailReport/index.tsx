import { FormikInput } from "@/app/components";
import imglogo from "../../../../../../assets/logo/logistic.jpg";
import { MdElectricBolt } from "react-icons/md";
import sandIcon from "../../../../../../assets/sandtimer.json";
import { SandTimer } from "@/app/components/SandTimer";
import { useEffect, useState } from "react";
import { InvestigationList } from "./investigationList";
import { PopUpModal } from "../../modal/popUpModal";
import FormInvestigationForm from "./investigationForm";
import { useIntl } from "react-intl";

export default function DetailsInsReport() {
  const intl = useIntl();
  const [showModal, setShowModal] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const handleCloseModal = () => {
    setShowModal(!showModal);
  };
  const viewModal = () => {
    setShowModal(!showModal);
  };
  const [data, setData] = useState([]);
  useEffect(() => {
    fetch("/json/investigation.json")
      .then((res) => {
        return res.json();
      })
      .then((data) => {
        setData(data);
      });
  }, []);

  return (
    <>
      {isChecked && !showModal ? (
        <FormInvestigationForm />
      ) : (
        <div className="continer ">
          <div className="row d-flex">
            <div className="col-12 col-md-7 col-lg-7  right-border ">
              <div className="col-12">
                <h1>
                  <i
                    className="bi bi-arrow-left "
                    style={{
                      fontSize: "2rem",
                      color: "black",
                      fontWeight: "black",
                    }}
                    onClick={() => window.history.back()}
                  ></i>

                  {intl.formatMessage({ id: "Incident Investigation" })}
                </h1>{" "}
              </div>
              <div className="col-12 d-flex mt-10 justify-content-between ">
                <h2>
                  {intl.formatMessage({ id: "Flash Incident Report Details" })}
                </h2>
                <div className="d-flex px-5 ">
                  <p className="fw-normal">
                    {" "}
                    {intl.formatMessage({ id: "Date & Time :" })}
                  </p>
                  <p className="text-muted">
                    {intl.formatMessage({ id: "11 Aug 2024, 08:08 PM" })}
                  </p>
                </div>
              </div>
              <div className="col-12 d-flex ">
                <div
                  className="btn-group gap-1  mt-5"
                  role="group"
                  aria-label="Basic example"
                >
                  <button
                    type="button"
                    className="btn btn-light-primary border border-primary px-15 rounded-0"
                  >
                    {intl.formatMessage({ id: "Overview" })}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary border border-secondary px-15 rounded-0"
                  >
                    {intl.formatMessage({ id: "Timeline" })}
                  </button>
                </div>
              </div>
              <div className="col-11 d-flex gap-2 border border-secondary   mt-5 rounded ">
                <img
                  style={{ width: "40px", height: "40px" }}
                  src="/media/avatars/300-3.jpg"
                  alt="..."
                  className="rounded-circle border border-5"
                />
                <h6 className="pt-3"> User name </h6>
                <p className="pt-3">raised this incident</p>
              </div>
              <div className="col-12 mt-10 ">
                <h6>Details of Incident & Injury</h6>
              </div>
              <div className="col-8 mt-5 ">
                <p>
                  Power fluctuations, especially sudden surges or drops in
                  voltage, can damage production machinery and equipment. This
                  damage may require repairs or even replacement of expensive
                  machinery, leading to downtime and increased costs.
                </p>
              </div>
              <div className="col-12">
                <h6>Attachment(3)</h6>
              </div>
              <div className="col-12 d-flex gap-8 flex-wrap ">
                <div>
                  <img
                    src={imglogo}
                    alt="..."
                    className="rounded "
                    style={{ width: "169px", height: "119px" }}
                  />
                  <div className="fw-normal mt-3">Incident.jpg</div>
                  <div className="fw-normal">08 Feb 2024, 05:45 PM</div>
                </div>
                <div>
                  <img
                    src={imglogo}
                    alt="..."
                    className="rounded "
                    style={{ width: "169px", height: "119px" }}
                  />
                  <div className="fw-normal mt-3">Incident.jpg</div>
                  <div className="fw-normal">08 Feb 2024, 05:45 PM</div>
                </div>
                <div>
                  <img
                    src={imglogo}
                    alt="..."
                    className="rounded "
                    style={{ width: "169px", height: "119px" }}
                  />
                  <div className="fw-normal mt-3">Incident.jpg</div>
                  <div className="fw-normal">08 Feb 2024, 05:45 PM</div>
                </div>
              </div>
              <div className="col-12 mt-15">
                <h3>Immediate Actions Taken</h3>
                <p>Given First AID</p>
                <p className="mt-10">
                  Does this Incident Required to File a Claim
                </p>
                <div className="checks rounded-4 ">
                  <i className="bi bi-check2" style={{ color: "#50CD89" }}></i>{" "}
                  Yes
                </div>
                <div className="col-12 mt-5">
                  <h2>Investigation Team Members Attendance</h2>
                </div>
              </div>
              <div className="col-12 mt-15">
                <InvestigationList data={data} />
              </div>
              <div className="d-flex justify-content-md-end justify-content-sm-center m-2 my-5">
                <button className="btn btn-primary" onClick={viewModal}>
                  Initiate Investigation
                </button>
              </div>

              <PopUpModal
                showModal={showModal}
                handleCloseModal={handleCloseModal}
                isChecked={isChecked}
                setIsChecked={setIsChecked}
              />
            </div>

            <div className="col-12 col-md-5 col-lg-5  ">
              <div className="col-12  d-flex  justify-content-between ">
                <div className="col-5 d-flex gap-5 ">
                  <div className="">
                    <div className="dropdown">
                      <button
                        className="btn btn-secondary dropdown-toggle"
                        type="button"
                        id="dropdownMenuButton2"
                        data-bs-toggle="dropdown"
                        aria-expanded="false"
                      >
                        {intl.formatMessage({ id: "Open" })}
                      </button>
                      <ul
                        className="dropdown-menu "
                        aria-labelledby="dropdownMenuButton2"
                      >
                        <li>
                          <a className="dropdown-item active" href="#">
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
                  <div className="">
                    <div className="dropdown">
                      <button
                        className="btn btn-secondary dropdown-toggle"
                        type="button"
                        id="dropdownMenuButton2"
                        data-bs-toggle="dropdown"
                        aria-expanded="false"
                      >
                        <MdElectricBolt />{" "}
                        {intl.formatMessage({ id: "Action" })}
                      </button>
                      <ul
                        className="dropdown-menu"
                        aria-labelledby="dropdownMenuButton2"
                      >
                        <li>
                          <a className="dropdown-item active" href="#">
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
                <div className="col-5 d-flex justify-content-end gap-10">
                  <div className="mt-4">
                    <i className="bi bi-share fs-2 text-dark "></i>
                  </div>
                  <div className="">
                    <div className="dropdown">
                      <button
                        className="btn fs-1 p-0"
                        type="button"
                        data-bs-toggle="dropdown"
                      >
                        ...
                      </button>
                      <ul
                        className="dropdown-menu"
                        aria-labelledby="dropdownMenuButton2"
                      >
                        <li>
                          <a className="dropdown-item active" href="#">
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
              </div>
              <div className="col-12 mt-10">
                <div className="accordion " id="accordionPanelsStayOpenExample">
                  <div className="accordion-item ">
                    <h1
                      className="accordion-header"
                      id="panelsStayOpen-headingOne"
                    >
                      <button
                        className="accordion-button collapsed  border border-2  fs-2  border-secondary"
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target="#flush-collapseOne"
                        aria-expanded="false"
                        aria-controls="flush-collapseOne"
                      >
                        {intl.formatMessage({ id: "Details" })}
                      </button>
                    </h1>
                    <div
                      id="flush-collapseOne"
                      className="accordion-collapse collapse"
                      aria-labelledby="flush-headingOne"
                      data-bs-parent="#accordionFlushExample"
                    >
                      <div className="col-12 d-flex  m-4">
                        <div className="col-4 fw-bolder fs-5  text-black-50 m-3">
                          {intl.formatMessage({ id: "Assignee" })}
                        </div>
                        <div className="col-8">
                          <div className="  gap-2  ">
                            <div className="d-flex">
                              <img
                                style={{ width: "35px", height: "35px" }}
                                src="/media/avatars/300-3.jpg"
                                alt="..."
                                className="rounded-circle "
                              />
                              <p className="pt-3">
                                {" "}
                                {intl.formatMessage({ id: "Assignee" })}
                              </p>
                            </div>

                            <button type="button" className="btn btn-link">
                              {intl.formatMessage({ id: "Assign to me" })}
                            </button>
                          </div>
                        </div>
                      </div>
                      <div className="col-12 d-flex  m-4">
                        <div className="col-4 fw-bolder fs-5  text-black-50 m-3">
                          {intl.formatMessage({ id: "Assigned By" })}
                        </div>
                        <div className="col-8">
                          <div className=" d-flex gap-2  ">
                            <img
                              style={{ width: "35px", height: "35px" }}
                              src="/media/avatars/300-3.jpg"
                              alt="..."
                              className="rounded-circle "
                            />
                            <p className="pt-3">
                              {intl.formatMessage({ id: "Assignee Name here" })}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="col-12 d-flex  m-4">
                        <div className="col-4 fw-bolder fs-5  text-black-50 m-3">
                          {intl.formatMessage({ id: "Assigned For" })}
                        </div>
                        <div className="col-8">
                          <div className=" d-flex gap-2  ">
                            <img
                              style={{ width: "35px", height: "35px" }}
                              src="/media/avatars/300-3.jpg"
                              alt="..."
                              className="rounded-circle "
                            />
                            <p className="pt-3">
                              {intl.formatMessage({
                                id: "Assigned For Name here",
                              })}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="col-12 d-flex  m-4">
                        <div className="col-4 fw-bolder fs-5  text-black-50 m-3">
                          {intl.formatMessage({ id: "Priority" })}
                        </div>
                        <div className="col-8">
                          <div className=" d-flex gap-2 fs-4 mt-3 text-danger">
                            {intl.formatMessage({ id: "High" })}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="accordion-item">
                    <h1 className="accordion-header" id="flush-headingTwo">
                      <button
                        className="accordion-button collapsed  border border-2  fs-2  border-secondary"
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target="#flush-collapseTwo"
                        aria-expanded="false"
                        aria-controls="flush-collapseTwo"
                      >
                        {intl.formatMessage({
                          id: "Details of Injured / Affected Person",
                        })}
                      </button>
                    </h1>
                    <div
                      id="flush-collapseTwo"
                      className="accordion-collapse collapse"
                      aria-labelledby="flush-headingTwo"
                      data-bs-parent="#accordionFlushExample"
                    >
                      <div className="col-12 d-flex  m-4">
                        <div className="col-4 fw-bolder fs-5  text-black-50 m-3">
                          {intl.formatMessage({ id: "Name of Person" })}
                        </div>
                        <div className="col-8">
                          <div className=" d-flex gap-2  ">
                            <img
                              style={{ width: "35px", height: "35px" }}
                              src="/media/avatars/300-3.jpg"
                              alt="..."
                              className="rounded-circle "
                            />
                            <p className="pt-3">
                              {intl.formatMessage({ id: "User name" })}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="col-12 d-flex  m-4">
                        <div className="col-4 fw-bolder fs-5  text-black-50 m-3 flex-wrap">
                          {intl.formatMessage({
                            id: "Relationship with Company",
                          })}
                        </div>
                        <div className="col-8">
                          <div className=" d-flex gap-2">
                            <p className="pt-3">
                              {intl.formatMessage({ id: "Contract Employee" })}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="col-12 d-flex  m-4">
                        <div className="col-4 fw-bolder fs-5  text-black-50 m-3 flex-wrap">
                          {intl.formatMessage({
                            id: "Role / Trade / Profession",
                          })}
                        </div>
                        <div className="col-8">
                          <div className=" d-flex gap-2">
                            <p className="pt-3">
                              {" "}
                              {intl.formatMessage({ id: "Driver" })}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="col-12 d-flex  m-4">
                        <div className="col-4 fw-bolder fs-5  text-black-50 m-3">
                          {intl.formatMessage({ id: "Age" })}
                        </div>
                        <div className="col-8">
                          <div className=" d-flex gap-2">
                            <p className="pt-3">30</p>
                          </div>
                        </div>
                      </div>
                      <div className="col-12 d-flex  m-4">
                        <div className="col-4 fw-bolder fs-5  text-black-50 m-3">
                          {intl.formatMessage({ id: "Experience" })}
                        </div>
                        <div className="col-8">
                          <div className=" d-flex gap-2">
                            <p className="pt-3">
                              {" "}
                              {intl.formatMessage({ id: "11 Years" })}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="accordion-item">
                    <h2 className="accordion-header" id="flush-headingThree">
                      <button
                        className="accordion-button collapsed border border-2 fs-2  border-secondary"
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target="#flush-collapseThree"
                        aria-expanded="false"
                        aria-controls="flush-collapseThree"
                      >
                        {intl.formatMessage({ id: "Approval Status" })}
                      </button>
                    </h2>
                    <div
                      id="flush-collapseThree"
                      className="accordion-collapse collapse"
                      aria-labelledby="flush-headingThree"
                      data-bs-parent="#accordionFlushExample"
                    >
                      <div className="col-12 d-flex  m-4">
                        <div className="col-4 fw-bolder fs-5  text-black-50 m-3">
                          {intl.formatMessage({ id: "Name of Person" })}
                        </div>
                        <div className="col-8">
                          <div className=" d-flex gap-2  ">
                            <img
                              style={{ width: "35px", height: "35px" }}
                              src="/media/avatars/300-3.jpg"
                              alt="..."
                              className="rounded-circle "
                            />
                            <p className="pt-3">
                              {intl.formatMessage({ id: "User name " })}{" "}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="col-12 d-flex  m-4">
                        <div className="col-4 fw-bolder fs-5  text-black-50 m-3">
                          {intl.formatMessage({ id: "Status" })}{" "}
                        </div>

                        <div className="col-8 col-sm-12 m-4 ">
                          <div className="checks rounded-4 w-25 text-center ">
                            <i
                              className="bi bi-check2"
                              style={{ color: "#50CD89" }}
                            ></i>{" "}
                            {intl.formatMessage({ id: "Approved" })}{" "}
                          </div>
                        </div>
                      </div>
                      <div className="col-12 d-flex  m-4">
                        <div className="col-4 fw-bolder fs-5  text-black-50 m-3">
                          {intl.formatMessage({ id: "Date & Time" })}{" "}
                        </div>
                        <div className="col-8">
                          <div className=" d-flex gap-2">
                            <p className="pt-3">
                              {intl.formatMessage({
                                id: "Jan 10, 2024 10:40 AM",
                              })}{" "}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="col-12 d-flex  m-4">
                        <div className="col-4 fw-bolder fs-5  text-black-50 m-3">
                          {intl.formatMessage({
                            id: "Comments",
                          })}{" "}
                        </div>
                        <div className="col-8">
                          <div className=" d-flex gap-2">
                            <textarea
                              className="w-75"
                              placeholder=""
                            ></textarea>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-12  d-flex gap-2 border border-secondary   mt-5 rounded ">
                <div className=" col-8 m-2">
                  <p className="">
                    {" "}
                    {intl.formatMessage({
                      id: "Created 2 days ago",
                    })}{" "}
                  </p>
                  <p className="">
                    {intl.formatMessage({
                      id: "Updated 2 days ago",
                    })}{" "}
                  </p>
                </div>
                <div className=" col-3 ">
                  <SandTimer />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
