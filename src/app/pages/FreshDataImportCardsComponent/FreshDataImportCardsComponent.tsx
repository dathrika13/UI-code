import { useAuth } from "@/app/modules/auth";
import React from "react";
import { BsGraphUpArrow } from "react-icons/bs";
import { CiImport } from "react-icons/ci";
import { FaRegFileAlt } from "react-icons/fa";
import { FaArrowRightLong } from "react-icons/fa6";
import { useNavigate } from "react-router-dom";
import Icon1 from "../../../../assets/Import icon.png";
import Icon2 from "../../../../assets/Meassure-Insights.png";
import Icon3 from "../../../../assets/Reports.png";
import { useIntl } from "react-intl";

const FreshDataImportCardsComponent = () => {
  const intl = useIntl();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  return (
    <>
      <div className="card p-4 mx-4 mt-2">
        <div>
          <h1>
            {intl.formatMessage({ id: "Welcome to " })}
            {currentUser?.firstName} {currentUser?.lastName} !
          </h1>
          <p className="text-muted">
            {intl.formatMessage({
              id: "HERE_ARE_THE_3_STEPS_TO_STREAMLINE_YOUR_SUSTAINABILITY_JOURNEY",
            })}
          </p>
        </div>
        <div className="p-4 border-primary border rounded shadow-sm bg-white  h-100 d-flex justify-content-between gap-3">
          {/* 1 card */}
          <div
            className="p-4 border-secondary border bg-white rounded  w-50 "
            style={{ height: 275 }}
          >
            {/* heading */}
            <div className="d-flex align-items-center " style={{ height: 100 }}>
              <div>
                {/* <CiImport className="mx-3 text-primary fs-1 mb-4" /> */}
                <img src={Icon1} alt="icon1" />
              </div>
              <div>
                <h1>1. {intl.formatMessage({ id: "Data Import" })}</h1>
                <p className="text-muted">
                  {intl.formatMessage({ id: "Import your data to begin." })}
                </p>
              </div>
            </div>
            {/* button  */}
            <div style={{ height: 100 }}>
              <button
                className="btn btn-success btn-sm my-10"
                onClick={() =>
                  navigate("/setup/import-export/process?type=import", {
                    state: {
                      resource: "Generic Calculator",
                      resourceId: 19,
                      service: "generic",
                      type: "generic",
                      sampleFile: "generic",
                    },
                  })
                }
              >
                {intl.formatMessage({ id: "Import Data" })}{" "}
                <span>
                  {/* <FaArrowRightLong className="fs-1 mx-4 my-0" /> */}
                </span>
              </button>
            </div>
            {/* paragraph  */}
            <div style={{ height: 99 }}>
              <p className="text-muted">
                {intl.formatMessage({
                  id: "You can import data via Excel,CSV files, or connect to your systems.",
                })}
              </p>
            </div>
          </div>

          {/* 2 card*/}
          <div
            className="p-4 border-secondary border  bg-white rounded  w-50 "
            style={{ height: 275 }}
          >
            {/* heading */}
            <div className="d-flex align-items-center " style={{ height: 100 }}>
              <div>
                {/* <BsGraphUpArrow className="mx-3 text-primary fs-1 mb-4" /> */}

                <img src={Icon2} alt="icon2" />
              </div>
              <div>
                <h1>{intl.formatMessage({ id: "2. Measure & Insights" })}</h1>
                <p className="text-muted">
                  {intl.formatMessage({
                    id: "Analyze your key Metrics and gain insights.",
                  })}
                </p>
              </div>
            </div>
            {/* button  */}

            <div style={{ height: 100 }}>
              <button
                type="button"
                className="btn-sm  my-10 btn btn-success border"
                onClick={() => navigate("/measure/Environmental/generic")}
              >
                {intl.formatMessage({ id: "Measurement Dashboard" })}{" "}
                <span>
                  <FaArrowRightLong className="fs-1 mx-4 my-0" />
                </span>
              </button>
            </div>
            {/* paragraph  */}
            <div style={{ height: 100 }}>
              <p className="text-muted ">
                {intl.formatMessage({
                  id: "Explore Performance dashboards, KPIs and track growth trends.",
                })}
              </p>
            </div>
          </div>

          {/* 3 card*/}
          <div
            className="p-4 border-secondary border  bg-white rounded  w-50 "
            style={{ height: 275 }}
          >
            {/* heading */}
            <div className="d-flex align-items-center " style={{ height: 100 }}>
              <div>
                {/* <FaRegFileAlt className="mx-3 text-primary fs-1 mb-4" /> */}
                <img src={Icon3} alt="icon3" />
              </div>
              <div>
                <h1>{intl.formatMessage({ id: "3. Reports " })}</h1>
                <p className="text-muted">
                  {intl.formatMessage({
                    id: "Create detailed reports to share with others.",
                  })}
                </p>
              </div>
            </div>
            {/* button  */}
            <div style={{ height: 100 }}>
              <button
                type="button"
                className="btn-sm my-10 btn btn-success border"
                onClick={() => navigate("/reports")}
              >
                {intl.formatMessage({
                  id: "Reports",
                })}{" "}
                <span>
                  <FaArrowRightLong className="fs-1 mx-4 my-0" />
                </span>
              </button>
            </div>
            {/* paragraph  */}
            <div style={{ height: 100 }}>
              <p className="text-muted">
                {intl.formatMessage({
                  id: "Generate and export reports in PDF or Excel.",
                })}{" "}
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default FreshDataImportCardsComponent;
