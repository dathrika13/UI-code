import React, { useEffect, useState } from "react";
import { Route, Routes } from "react-router-dom";
import { PageTitle } from "../../../_metronic/layout/core";
import { IncidentsList } from "./components/IncidentsList";
import { CreateIncident } from "./components/CreateIncident";
import { UnderConstruction } from "../../modules/errors/components/Building";
import FlashInsReport from "./components/incedentReport/flashReport";
import DetailsInsReport from "./components/incedentReport/detailReport";
import { FlashReportForms } from "./components/incedentReport/flashReport/flashReportForm";

const breadCrumbs = [
  {
    title: "Incident Magagement",
    path: "/incidents/incidents-management-list",
    isActive: false,
    isSeparator: false,
  },
];

const CARD_DATA = [
  {
    title: "Total Incidents",
    color: "primary",
    value: 92,
  },
  {
    title: "Fatal Incidents",
    color: "danger",
    value: 2,
  },
  {
    title: "Environmental Incidents",
    color: "warning",
    value: 40,
  },
  {
    title: "Illness Incidents",
    color: "primary",
    value: 50,
  },
];

function IncidentsPage() {
  const [data, setData] = useState([]);

  useEffect(() => {
    fetch("/json/incidents.json")
      .then((res) => {
        return res.json();
      })
      .then((data) => {
        setData(data);
      });
  }, []);

  return (
    <Routes>
      <Route
        index
        element={
          <>
            {/* <div className="d-flex flex-md-row flex-column h-100 mb-10">
              {CARD_DATA.map((item, index) => {
                return (
                  <div
                    key={index}
                    className={clsx(
                      "col-12 mb-4 mb-md-0 col-md-3 px-3 mt-md-n15 text-white"
                    )}
                  >
                    <div
                      className={clsx(
                        "card shadow-md px-3 pt-2 d-flex justify-content-between",
                        `bg-${item.color}`
                      )}
                    >
                      <p className="fs-4 fw-bold text-black">{item.title}</p>
                      <p className="fs-1 fw-bold text-black">{item.value}</p>
                    </div>
                  </div>
                );
              })}
            </div> */}
            <IncidentsList data={data} />
          </>
        }
      />
      <Route
        path="create"
        element={
          <>
            <PageTitle breadcrumbs={breadCrumbs}>Create new Incident</PageTitle>
            <CreateIncident />
          </>
        }
      />
      <Route
        path="flash-incident-report"
        element={
          <>
            {/* <PageTitle breadcrumbs={breadCrumbs}>Create new Incident</PageTitle> */}
            <FlashInsReport />
          </>
        }
      />
      <Route
        path="details-incident-report"
        element={
          <>
            {/* <PageTitle breadcrumbs={breadCrumbs}>Create new Incident</PageTitle> */}
            <DetailsInsReport />
          </>
        }
      />
      <Route
        path="flash-incident-report/:incidentType"
        element={
          <>
            {/* <PageTitle breadcrumbs={breadCrumbs}>Create new Incident</PageTitle> */}
            <FlashReportForms />
          </>
        }
      />
      <Route path=":id" element={<UnderConstruction />} />
    </Routes>
  );
}

export default IncidentsPage;
