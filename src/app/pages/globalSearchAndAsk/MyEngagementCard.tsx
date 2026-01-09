import clsx from "clsx";
import { Button } from "react-bootstrap";
import { CgAttachment } from "react-icons/cg";
import logo from "/media/logos/favicon.ico";
import { ProgressEmissionBar } from "@/app/modules/environment/components/ProgressEmissionBar";

const cardItem = [
  { company: "Company CDP questionnaire 1" },
  { company: "Company CDP questionnaire 2" },
  { company: "Company CDP questionnaire 3" },
  { company: "Company CDP questionnaire 4" },
];

export default function MyEngagementCard({ setActiveTab }) {
  return (
    <div className="col-12">
      <div className="col-10 mx-10">
        <h2>My Engagements</h2>
      </div>
      <div className="col-12 d-flex flex-wrap  ">
        {cardItem.map((ele) => (
          <div
            key={"My engagement card"}
            className="card  col-md-5 mx-auto p-4 my-8"
          >
            <div className="d-flex w-100 pt-2 align-items-center justify-content-between">
              <div>
                <h6>{ele.company}</h6>
              </div>
              <div
                className={clsx(
                  "text-black ms-auto bg-secondary p-2 fs-8 rounded-pill",
                )}
                style={{ width: "max-content" }}
              >
                Due Date: {"01/31/2025"}
              </div>
            </div>

            <div className="d-flex  mt-7 text-end justify-content-end">
              <div style={{ width: "45%" }}>
                <ProgressEmissionBar
                  title={`Assessments Status`}
                  value={0}
                  color="#4CAF50"
                />
              </div>
            </div>

            <div className="d-flex justify-content-between gap-2">
              {/* <div className="   align-items-center ">
                <Button size="sm" className=" btn btn-secondary text-dark">
                  <img
                    src={logo}
                    alt="Logo"
                    className="me-1"
                    style={{ width: "17px", height: "15px" }}
                  />
                  Redwoods AI Copilot
                </Button>
              </div> */}
              {/* <div className="align-items-center px-3 py-2 ">
                <CgAttachment className="fs-1 align-items-center" />
              </div>
              <div className="   align-items-center ">
                <Button size="sm" className="btn btn-secondary text-dark px-3 ">
                  Review
                </Button>
              </div> */}
              <div className="   align-items-center ">
                <Button
                  onClick={() => setActiveTab("metrics")}
                  size="sm"
                  className=" fs-6 py-2"
                  variant="primary"
                >
                  Continue
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div></div>
    </div>
  );
}
