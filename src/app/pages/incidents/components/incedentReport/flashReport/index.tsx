import { Link } from "react-router-dom";
import logo1 from "../../../../../../assets/logo/Layer_1.svg";
import logo2 from "../../../../../../assets/logo/loss_time_injury.svg";
import logo3 from "../../../../../../assets/logo/minor_injury.svg";
import logo4 from "../../../../../../assets/logo/first_aid_incident.svg";
import logo5 from "../../../../../../assets/logo/dangerous_occurance.svg";
import logo6 from "../../../../../../assets/logo/fire.svg";
import logo7 from "../../../../../../assets/logo/near_miss.svg";
import logo8 from "../../../../../../assets/logo/Environment.svg";
import logo9 from "../../../../../../assets/logo/car_accident.svg";
import { useIntl } from "react-intl";

export default function FlashInsReport() {
  const intl = useIntl();
  return (
    <div className="container-flude">
      <div className="row border-bottom pb-10 ">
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
      <div className="col-12 mt-20 m-5">
        <h2>{intl.formatMessage({ id: "Incident with Work Place Injury" })}</h2>
      </div>
      <div className="col-12 d-flex mt-20 m-2 gap-20  justify-content-start flex-wrap">
        <div>
          <Link to={"fatalIncident"}>
            {" "}
            <div className="card cardbox p-10 rounded ">
              <img src={logo1}></img>
            </div>
          </Link>
          <div className="pt-5 text-center fs-3">
            {intl.formatMessage({ id: "Fatal Incident" })}
          </div>
        </div>

        <div>
          <Link to={"lossTimeInjury"}>
            {" "}
            <div className="card cardbox p-10 rounded">
              <img src={logo2}></img>
            </div>
          </Link>
          <div className="pt-5 text-center fs-3">
            {intl.formatMessage({ id: "Loss Tie Injury" })}
          </div>
        </div>

        <div>
          <Link to={"minorInjury"}>
            {" "}
            <div className="card cardbox p-10 rounded">
              <img src={logo3}></img>
            </div>
          </Link>
          <div className="pt-5 text-center fs-3">
            {intl.formatMessage({ id: "Major Injury" })}
          </div>
        </div>

        <div>
          <Link to={"firstAidIncident"}>
            {" "}
            <div className="card cardbox p-10 rounded">
              <img src={logo4}></img>
            </div>
          </Link>
          <div className="pt-5 text-center fs-3">
            {intl.formatMessage({ id: "First Aid Incident" })}
          </div>
        </div>

        <div>
          <Link to={"dangerousOccurence"}>
            {" "}
            <div
              className="card cardbox p-10 rounded "
              style={{ width: "80%" }}
            >
              <img src={logo5}></img>
            </div>
          </Link>
          <div className="pt-5 text-center fs-3">
            {intl.formatMessage({ id: "Dangerous Occurence" })}
          </div>
        </div>
      </div>
      <div className="col-12  mt-20 m-5">
        <h2>Incident without Injury</h2>
      </div>
      <div className="col-12 d-flex mt-20 m-2 gap-20  justify-content-start flex-wrap">
        <div>
          <Link to={"fireExplosion"}>
            {" "}
            <div className="card cardbox p-10 rounded">
              <img src={logo6}></img>
            </div>
          </Link>
          <div className="pt-5 text-center fs-3">
            {intl.formatMessage({ id: "Fire & Explosion" })}
          </div>
        </div>

        <div>
          <Link to={"nearMiss"}>
            {" "}
            <div className="card cardbox p-10 rounded">
              <img src={logo7}></img>
            </div>
          </Link>
          <div className="pt-5 text-center fs-3">
            {intl.formatMessage({ id: "Near Miss" })}
          </div>
        </div>

        <div>
          <Link to={"trafficIncidents"}>
            {" "}
            <div className="card cardbox p-10 rounded">
              <img src={logo9}></img>
            </div>
          </Link>
          <div className="pt-5 text-center fs-3">
            {intl.formatMessage({ id: "Traffic Incidents" })}
          </div>
        </div>

        <div>
          <Link to={"environmentalIncident"}>
            {" "}
            <div className="card cardbox p-10 rounded" style={{ width: "80%" }}>
              <img src={logo8}></img>
            </div>
          </Link>
          <div className="pt-5 text-center fs-3">
            {intl.formatMessage({ id: "Environmental Incident" })}
          </div>
        </div>
      </div>
    </div>
  );
}
