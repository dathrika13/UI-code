// import { SuspensedView } from "@/app/components/SuspenseView";
// import { lazy } from "react";
// import { Navigate, Route, Routes } from "react-router-dom";

// const GHGIndex = lazy(() => import("../../pages/GhgCalculator/index"));

// const MeasurePage = () => {
//   return (
//     <Routes>
//       <Route index element={<Navigate to={"ghgCalculator/scope1"} />} />
//       <Route
//         path="ghgCalculator/*"
//         element={
//           <SuspensedView>
//             <GHGIndex />
//           </SuspensedView>
//         }
//       />
//     </Routes>
//   );
// };

// export default MeasurePage;

import { SuspensedView } from "@/app/components/SuspenseView";
import { lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import EnvironmentalIndex from "../Environmental";
import SocialIndex from "../SocialIndex";

// const GHGIndex = lazy(() => import("../../pages/GhgCalculator/index"));
// const EnvironmentalIndex = lazy(() =>
//   import("../../pages/Environmental/index")
// );
// const SocialIndex = lazy(() => import("../../pages/Social/index"));

const MeasurePage = () => {
  return (
    <Routes>
      {/* Default route redirects to Environmental's Scope1 */}
      <Route index element={<Navigate to={"Environmental/scope1"} />} />

      {/* Environmental section with nested routes */}
      <Route
        path="Environmental/*"
        element={
          <SuspensedView>
            <EnvironmentalIndex />
          </SuspensedView>
        }
      />

      {/* Social section with nested routes */}
      <Route
        path="Social/*"
        element={
          <SuspensedView>
            <SocialIndex />
          </SuspensedView>
        }
      />
    </Routes>
  );
};

export default MeasurePage;
