import { SuspensedView } from "@/app/components/SuspenseView";
import { Route, Routes } from "react-router-dom";
import GHGTabsComponnetScope1 from "./GHGTabsComponnet/GHGTabsComponnetScope1";
import GHGTabsComponnetScope2 from "./GHGTabsComponnet/GHGTabsComponnetScope2";
import GHGTabsComponnetScope3 from "./GHGTabsComponnet/GHGTabsComponnetScope3";

const GHGIndex = () => {
  return (
    <Routes>
      <Route
        path="scope1"
        element={
          <SuspensedView>
            <GHGTabsComponnetScope1 />
          </SuspensedView>
        }
      />
      <Route
        path="scope2"
        element={
          <SuspensedView>
            <GHGTabsComponnetScope2 />
          </SuspensedView>
        }
      />
      <Route
        path="scope3"
        element={
          <SuspensedView>
            <GHGTabsComponnetScope3 />
          </SuspensedView>
        }
      />
    </Routes>
  );
};

export default GHGIndex;
