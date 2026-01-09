/* eslint-disable jsx-a11y/anchor-is-valid */
import { FC, lazy, useEffect, useState } from "react";
import { Route, Routes } from "react-router-dom";
import { SuspensedView } from "../../components/SuspenseView";
import { AttemptAssessments } from "@/app/pages/supplier/components/AttemptAssessment";
import { MyAssessmentList } from "./components/List";

const CreateSupplier = lazy(() => import("./CreateSupplier"));
const SurveyAttempt = lazy(() => import("./SupplierAttempt"));
const PreviewTemplate = lazy(() => import("./components/PreviewTemplate"));

const SupplierPage: FC = () => {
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
        index
        element={
          <>
            <MyAssessmentList />
          </>
        }
      />
      <Route
        element={
          <SuspensedView>
            <CreateSupplier />
          </SuspensedView>
        }
        path="create"
      />
      <Route
        element={
          <SuspensedView>
            <SurveyAttempt />
          </SuspensedView>
        }
        path="attempt/:id"
      />
      <Route
        element={
          <SuspensedView>
            <AttemptAssessments />
          </SuspensedView>
        }
        path="attempt-assessment/:id"
      />
      <Route
        element={
          <SuspensedView>
            <PreviewTemplate assessments={data} />
          </SuspensedView>
        }
        path="template/:id"
      />
    </Routes>
  );
};
export default SupplierPage;
