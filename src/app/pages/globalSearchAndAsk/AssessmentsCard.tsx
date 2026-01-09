import company1 from "/media/company/brsr.png";
import company2 from "/media/company/esrs-logo2.png";
// import company3 from "/media/company/brsr.png";
// import company4 from "/media/company/image (1).png";
import company5 from "/media/company/image (2).png";
import company6 from "/media/company/image (3).png";
import company7 from "/media/company/image (4).png";
import company8 from "/media/company/image (5).png";
import company9 from "/media/company/image (6).png";
import company10 from "/media/company/image (7).png";
import company11 from "/media/company/Logo-Oracle.png";
import company12 from "/media/company/salesforce-2.svg";
import company13 from "/media/company/sap.svg";
// import company14 from "/media/company/sec-1.svg";
import company15 from "/media/company/unsdg-logo1.jpeg";
import company16 from "/media/company/Workday_logo.svg";
import DashboardProgressModal from "@/app/modules/apps/suppliers/dashboardProgressModal";
import { useState } from "react";
const images = [
  company2,
  // company4,
  company5,
  company6,
  company7,
  company8,
  company9,
  company1,
  company10,
  //   company11,
  //   company12,
  //   company13,
  // company14,
  company15,
  //   company16,
];
export default function AssessmentCard() {
  const [showModal, setShowModal] = useState(true);
  const handleCloseProgressModal = () => {
    setShowModal(false);
  };
  return (
    <>
      <div className="col-12">
        <div className="m-10">
          <div className="d-flex flex-wrap justify-content-between">
            {" "}
            {/* Bootstrap row with gap */}
            {images.map((img, index) => (
              <div className="card p-10 m-10">
                <img
                  src={img}
                  className="card-img-top"
                  alt={`img ${index + 1}`}
                  style={{ width: "100px", height: "100px" }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
      <DashboardProgressModal
        showModal={showModal}
        handleCloseModal={handleCloseProgressModal}
      />
    </>
  );
}
