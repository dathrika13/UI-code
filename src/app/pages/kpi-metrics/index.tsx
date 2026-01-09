import { Navigate, Route, Routes } from "react-router-dom";
import KpiMetricsList from "./component/KpiMetricsList";
import CreateKpiMetrics from "./component/CreateKpiMetrics";
import UpdateKpiMetrics from "./component/UpdateKpiMetrics";
import CreateAssessmentsFromMetrics from "./component/CreateAssessmentsFromMetrics";
import { ResponseTable } from "./component/responseTable";

const KpiMetrics = () => {
  return (
    <>
      <Routes>
        <Route index element={<Navigate to={"list"} />}></Route>
        {/* <Route path="/list" element={<KpiMetricsList />}></Route> */}
        <Route path="/list" element={<ResponseTable />}></Route>
        <Route path="/create" element={<CreateKpiMetrics />}></Route>
        <Route path="/update/:id" element={<CreateKpiMetrics />}></Route>
        <Route path="/:view/:id" element={<CreateKpiMetrics />}></Route>
        <Route
          path="/create/assessment"
          element={<CreateAssessmentsFromMetrics />}
        ></Route>
      </Routes>
    </>
  );
};

export default KpiMetrics;
