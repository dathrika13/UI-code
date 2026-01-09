import { useAuth } from "@/app/modules/auth";
import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useExportReport } from "../api/boldReportApi";

function DefaultReportViewer() {
  return (
    <div>
      {/* {pdfUrl ? (
        <embed src={pdfUrl} width="100%" height="500px" title="Report Viewer" />
      ) : (
        <p className="text-center">Loading PDF...</p>
      )} */}
      <p className="text-center">Loading PDF...</p>
    </div>
  );
}

export default React.memo(DefaultReportViewer);
