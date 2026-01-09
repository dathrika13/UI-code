import { Navigate, Route, Routes } from "react-router-dom";
import RequestList from "./requestList";
import NewRequest from "./newRequest";
import RequestMetricAssessments from "./RequestMetricAssessments";
import AssessmentAutoFillStatus from "./AssessmentAutoFillStatus";
import QuestionnaireList from "./questionnaireList";
import CreateAssessmentsFromMetrics from "../kpi-metrics/component/CreateAssessmentsFromMetrics";
import { AttemptAssessments } from "../supplier/components/AttemptAssessment";
import AnswerLoader from "./AnswerLoader";
import AutoFilledAssessmentsWithGroup from "./AutoFilledAssessmentsWithGroup";

export default function Request() {
  return (
    <>
      <>
        <Routes>
          <Route index element={<Navigate to={"list"} />}></Route>
          <Route path="/list" element={<RequestList />}></Route>
          <Route path="/create" element={<NewRequest />}></Route>
          {/* <Route path="/update/:id" element={<NewRequest />}></Route>
        <Route path="/:view/:id" element={<NewRequest />}></Route> */}
          <Route
            path="/create-metric-assessments"
            element={<RequestMetricAssessments />}
          ></Route>
          <Route
            path="/autofill-status"
            element={<AssessmentAutoFillStatus />}
          ></Route>
          NewTable
          <Route
            path="/show-auto-filled-assessment/:place/:id"
            element={<AttemptAssessments />}
          ></Route>
          <Route
            path="/show-filled-assessment/:place/:id"
            element={<AutoFilledAssessmentsWithGroup />}
          ></Route>
          <Route
            path="/questionnaire-list"
            element={<QuestionnaireList />}
          ></Route>
          <Route
            path="/questionnaire-assessments/:place"
            element={<CreateAssessmentsFromMetrics />}
          ></Route>
          <Route path="/edit" element={<NewRequest />}></Route>
          <Route path="/view" element={<NewRequest />}></Route>
          <Route path="/view-loader" element={<AnswerLoader />}></Route>
        </Routes>
      </>
    </>
  );
}
