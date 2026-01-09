import React from "react";
import { Route, Routes } from "react-router-dom";
import { UnderConstruction } from "../../modules/errors/components/Building";
import { ReportsList } from "./ghg-Emissions/reportList";
import ReportDesign from "./ghg-Emissions/ReportDesign";
import ReportViewer from "./ghg-Emissions/ReportsViewer";
import ScheduleReports from "./ghg-Emissions/ScheduleReports";
const Data = [
  {
    title: "GRI Report FY2023",
    status: "New",
    updatedBy: "Andy Smith",
    id: 1,
    date: "1/20/2024",
  },
  {
    title: "CSRD Report FY2023",
    status: "New",
    updatedBy: "Andy Smith",
    id: 2,
    date: "1/20/2024",
  },
  {
    title: "BRSR Report FY2023",
    status: "New",
    updatedBy: "Anita Gill",
    id: 3,
    date: "1/20/2024",
  },
  // {
  //   title: "TCFD Report FY2022",
  //   status: "Published",
  //   updatedBy: "Peter Graph",
  //   id: 4,
  //   date: "1/20/2024",
  // },
  {
    title: "Scope 3 Emissions",
    status: "New",
    updatedBy: "Andy Smith",
    id: 5,
    date: "1/20/2024",
  },
];
function ReportsPage() {
  // if (true) {
  //   return <UnderConstruction />;
  // }ReportViewer
  return (
    <Routes>
      {/* <Route index element={<Navigate to={"list"} />}></Route> */}
      <Route path="/" element={<ReportsList />} />
      <Route path="/design" element={<ReportDesign />} />
      <Route path="/view/:name" element={<ReportViewer />} />
      <Route path="/edit/:name" element={<ReportDesign />} />
      <Route path="/create-schedule" element={<ScheduleReports />} />

      {/* <Route path="/ghg-report" element={<GHGEmissions />} /> */}
      <Route path="gri" element={<UnderConstruction />} />
      <Route path="sasb" element={<UnderConstruction />} />
      <Route path="cdp" element={<UnderConstruction />} />
      <Route path="tcfd" element={<UnderConstruction />} />
    </Routes>
  );
}

export default ReportsPage;
