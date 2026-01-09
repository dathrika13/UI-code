import { SuspensedView } from "@/app/components/SuspenseView";
import { Route, Routes } from "react-router-dom";
import SocialCalculatorsHealth from "../GhgCalculator/GHGTabsComponnet/SocialCalculatorsHealth";
import SocialCalculatorsGender from "../GhgCalculator/GHGTabsComponnet/SocialCalculatorsGender";
import { useAuth } from "@/app/modules/auth";
import { useGetAllLeafNodes } from "../Organisation-setup/api/api";
import GovernanceCalculatorsGovernance from "../GhgCalculator/GHGTabsComponnet/GovernanceCalculatorsGovernance";

const SocialIndex = () => {
  const { currentUser, setIsloader } = useAuth();
  const { data: orgTenantData } = useGetAllLeafNodes(
    currentUser?.tenantId,
    currentUser?.userId,
  );

  const locationIds = orgTenantData?.map((item) => item.id);

  return (
    <Routes>
      <Route
        path="HealthSafety"
        element={
          <SuspensedView>
            <SocialCalculatorsHealth locationIds={locationIds} />
          </SuspensedView>
        }
      />
      <Route
        path="genderEquality"
        element={
          <SuspensedView>
            <SocialCalculatorsGender locationIds={locationIds} />
          </SuspensedView>
        }
      />
      <Route
        path="governance"
        element={
          <SuspensedView>
            <GovernanceCalculatorsGovernance locationIds={locationIds} />
          </SuspensedView>
        }
      />
    </Routes>
  );
};

export default SocialIndex;
