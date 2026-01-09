import { Navigate, Route, Routes } from "react-router-dom";
import GlobalSearch from "./globalSearch";

const GlobalSearchAndAsk = () => {
  return (
    <Routes>
      <Route index element={<Navigate to={"help"} />}></Route>
      <Route path={"/help"} element={<GlobalSearch />}></Route>
    </Routes>
  );
};

export default GlobalSearchAndAsk;
