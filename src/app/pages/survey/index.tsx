import { PageTitle } from "../../../_metronic/layout/core";
import { Navigate, Route, Routes, useSearchParams } from "react-router-dom";
import { AssessmentList } from "../../modules/Assessments-Management/AssessmentList";
import { CreateSurvey } from "../../modules/Assessments-Management/CreateSurvey";
import { ShowAssessment } from "../../modules/Assessments-Management/ShowAssessment";
import { useEffect, useState } from "react";
import { AssignAssessment } from "@/app/modules/Assessments-Management/AssignAssessment";
import { useIntl } from "react-intl";

const breadcrumbs = [
  {
    title: "Assessment List",
    path: "/setup/assessments",
    isSeparator: false,
    isActive: false,
  },
];
const breadcrumbsView = [
  {
    title: "Assessment List",
    path: "/tenant/suppliers",
    isSeparator: false,
    isActive: false,
  },
];
const Assessments = () => {
  const intl = useIntl();
  const [searchParams] = useSearchParams();

  const view = searchParams.get("view");

  const [data, setData] = useState([]);

  useEffect(() => {
    // fetch("/json/survey-data.json")

    fetch("")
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
        path="list"
        element={
          <>
            {/* <PageTitle breadcrumbs={breadcrumbs}>Assessments</PageTitle> */}
            <AssessmentList AssessmentData={data} />
          </>
        }
      />
      <Route
        path="create"
        element={
          <>
            <PageTitle breadcrumbs={breadcrumbs}>
              {intl.formatMessage({ id: "Create Assessment" })}
            </PageTitle>
            <CreateSurvey />
          </>
        }
      />
      <Route
        path=":id"
        element={
          <>
            <PageTitle breadcrumbs={view ? breadcrumbsView : breadcrumbs}>
              {intl.formatMessage({
                id: view ? "Preview Assessment" : "Update Assessment",
              })}
            </PageTitle>
            <ShowAssessment assessments={data} />
          </>
        }
      />
      <Route
        path="assign"
        element={
          <>
            <AssignAssessment />
          </>
        }
      />
      <Route index element={<Navigate to="/setup/assessments/list" />} />
      <Route
        path="*"
        element={<h1>{intl.formatMessage({ id: "Not available" })}</h1>}
      />
    </Routes>
  );
};

export default Assessments;
