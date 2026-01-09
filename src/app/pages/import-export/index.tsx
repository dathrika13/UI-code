import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { ImportExportList } from "./components/table";
import { ImportProcess } from "./components/ImportProcess";
import { setAutoFreeze } from "immer";
//--------------------------------
setAutoFreeze(false);

const ImportExport = () => {
  return (
    <Routes>
      <Route index element={<ImportExportList />} />
      <Route path="process" element={<ImportProcess />} />
      <Route path="*" element={<Navigate to={"/setup/import-export"} />} />
    </Routes>
  );
};

export default ImportExport;
