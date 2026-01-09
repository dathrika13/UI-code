import { SuspensedView } from "@/app/components/SuspenseView";
import { Route, Routes } from "react-router-dom";
import GHGTabsComponnetScope1 from "../GhgCalculator/GHGTabsComponnet/GHGTabsComponnetScope1";
import GHGTabsComponnetScope2 from "../GhgCalculator/GHGTabsComponnet/GHGTabsComponnetScope2";
import GHGTabsComponnetScope3 from "../GhgCalculator/GHGTabsComponnet/GHGTabsComponnetScope3";
import GenericComponentScope1 from "../GhgCalculator/GHGTabsComponnet/GHGSubTabs/GenericComponentScope1";
import { useGetAllLeafNodes } from "../Organisation-setup/api/api";
import { useAuth } from "@/app/modules/auth";
// import GHGTabsComponnetScope1 from "./GHGTabsComponnet/GHGTabsComponnetScope1";
// import GHGTabsComponnetScope2 from "./GHGTabsComponnet/GHGTabsComponnetScope2";
// import GHGTabsComponnetScope3 from "./GHGTabsComponnet/GHGTabsComponnetScope3";

const EnvironmentalIndex = () => {
  const { currentUser } = useAuth();

  const { data: orgTenantData } = useGetAllLeafNodes(
    currentUser?.tenantId,
    currentUser?.userId,
  );

  const locationIds = orgTenantData?.map((item) => item.id);
  return (
    <Routes>
      <Route
        path="generic"
        element={
          <SuspensedView>
            <GenericComponentScope1
              generic={"Scope 1"}
              genericScope={"scope1"}
              locationIds={locationIds}
              englishKey={"SCOPE1"}
            />{" "}
          </SuspensedView>
        }
      />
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

export default EnvironmentalIndex;
