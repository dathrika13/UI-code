import { useAuth } from "@/app/modules/auth";
import React, { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
let colors = "bg-success";
const AssessmentAutoFillStatus = ({
  totalQ: propTotalQ,
  requestId,
  answeredQ: propAnsweredQ,
  progressStatus,
}: {
  requestId?: any;
  totalQ?: number;
  answeredQ?: number;
  progressStatus?: any;
}) => {
  const { state } = useLocation();
  const { currentUser } = useAuth();
  const [totalQ, setTotalQ] = useState<number>(
    (state as any)?.totalQ ?? propTotalQ ?? 0,
  );
  const [answeredQ, setAnsweredQ] = useState<number>(
    (state as any)?.answeredQ ?? propAnsweredQ ?? 0,
  );

  console.log(totalQ, answeredQ);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const updateQueryParam = (searchValue) => {
    const updatedParams = new URLSearchParams(searchParams);
    updatedParams.set("request", searchValue);
    updatedParams.set("year", "2025");
    setSearchParams(updatedParams);
  };
  useEffect(() => {
    if (state) {
      setTotalQ((state as any).totalQ ?? 0);
      setAnsweredQ((state as any).answeredQ ?? 0);
    }
  }, [state]);
  const handleSeeAnswer = useCallback(() => {
    if (!searchParams.get("place")) {
      navigate(
        `/my-request/show-filled-assessment/request/${(state as any)?.requestId}`,
        {
          state: {
            activeTab: currentUser?.tenantType,
          },
        },
      );
    } else {
      updateQueryParam(requestId);
    }
  }, [searchParams, state, currentUser?.tenantType]);

  const q = answeredQ ? answeredQ : 0;

  return (
    <div>
      <div className="row  mt-10">
        <h1 className="text-center" style={{ fontSize: "30px" }}>
          We got you covered !
        </h1>
        <div className="row mt-10 text-center">
          <div className="col-1"></div>
          <div className="col-10">
            <div className="w-100  ">
              <div
                className="progress border  rounded-pill "
                style={{ height: "40px" }}
              >
                <div
                  className={`progress-bar border rounded-pill  ${q === 0 ? "bg-secondary" : colors}`}
                  role="progressbar"
                  style={{
                    width: `${q && totalQ ? (q / totalQ) * 100 : 0}%`,
                    borderRadius: "15px",
                  }}
                  aria-valuenow={q && totalQ ? (q / totalQ) * 100 : 0}
                  aria-valuemin={0}
                  aria-valuemax={100}
                ></div>
                <div
                  className="fs-7"
                  style={{
                    fontWeight: 450,
                    position: "absolute",

                    transform: "translate(-50%, -50%)",
                    color: "black", // Adjust the color as needed
                  }}
                ></div>
              </div>
            </div>
            <div className="d-md-flex  mt-10 justify-content-around mx-10">
              <div className="card hover-border-primary mt-3   border-primary border-2 w-30">
                <div className="card-body">
                  <h1 className="card-title  fw-bold fs-1 text-primary">
                    Total Questions
                  </h1>
                  <h1
                    className="card-text text-center text-primary fw-bold "
                    style={{ fontSize: "45px" }}
                  >
                    {totalQ}
                  </h1>
                </div>
              </div>

              <div className="card hover-border-primary mt-3   border-success border-2 w-30">
                <div className="card-body">
                  <h1 className="card-title  fw-bold fs-1">Filled Answers</h1>
                  <h1
                    className="card-text text-center text-success fw-bold "
                    style={{ fontSize: "45px" }}
                  >
                    {q}
                  </h1>
                </div>
              </div>

              <div className="card hover-border-primary mt-3   border-danger border-2 w-30">
                <div className="card-body">
                  <h1 className="card-title  fw-bold fs- text-danger">
                    To be Answered
                  </h1>
                  {totalQ && (
                    <h1
                      className="card-text text-center text-danger fw-bold"
                      style={{ fontSize: "45px" }}
                    >
                      {(totalQ ?? 0) - q}
                    </h1>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-10 mx-5 text-lg-end text-md-center">
        <button className="btn btn-success" onClick={handleSeeAnswer}>
          See Autofilled Responses
        </button>
      </div>
    </div>
  );
};

export default AssessmentAutoFillStatus;
