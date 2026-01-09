import React, { useEffect, useState } from "react";
import "./GHGTabsComponnet.scss";
import Stream from "./GHGSubTabs/Stream";
import Electricity from "./GHGSubTabs/Electricity";
import { FormattedMessage, useIntl } from "react-intl";
import { useLocation } from "react-router-dom";
import GenericComponentScope1 from "./GHGSubTabs/GenericComponentScope1";
import { useGetAllLeafNodes } from "../../Organisation-setup/api/api";
import { useAuth } from "@/app/modules/auth";
//---------------------------
const GHGTabsComponnetScope2 = () => {
  const intl = useIntl();
  const { currentUser, setIsloader } = useAuth();

  const { state } = useLocation() as {
    state: { id: number; name: string };
  };
  const { data: orgTenantData } = useGetAllLeafNodes(
    currentUser?.tenantId,
    currentUser?.userId,
  );

  const locationIds = orgTenantData?.map((item) => item.id);
  console.log(locationIds, "orgTenantData");

  console.log(state, "state for calculators");

  const [activeTab, setActiveTab] = useState(1);

  useEffect(() => {
    switch (state?.name) {
      case "Electricity Calculator":
        setActiveTab(1);
        break;
      case "electricitycalculator":
        setActiveTab(1);
        break;
      case "Steam Calculator":
        setActiveTab(2);
        break;
      case "steamcalculator":
        setActiveTab(2);
        break;
      default:
        setActiveTab(1);
    }
  }, [state]);

  const handleTabClick = (tabNumber: number) => {
    setActiveTab(tabNumber);
  };

  return (
    <div>
      <div className="Tabss  d-flex  flex-wrap justify-content-between border-bottom border-1 border-dark">
        <h2>
          <h2>{intl.formatMessage({ id: "SCOPE2" })}</h2>
        </h2>
        <div>
          {/* <button
            onClick={() => handleTabClick(3)}
            className={activeTab === 3 ? "active px-5" : "px-5"}
          >
            <FormattedMessage id="Generic" />
          </button> */}

          {currentUser?.userType !== "Supplier" && (
            <button
              onClick={() => handleTabClick(1)}
              className={activeTab === 1 ? "active" : ""}
            >
              <FormattedMessage id="ELECTRICITY" />
            </button>
          )}

          {currentUser?.userType !== "Supplier" && (
            <button
              onClick={() => handleTabClick(2)}
              className={activeTab === 2 ? "active" : ""}
            >
              <FormattedMessage id="Steam" />
            </button>
          )}
        </div>
      </div>
      <div className="TabContents">
        {/* {activeTab === 3 && (
          <GenericComponentScope1
            generic={"Scope 2"}
            genericScope={"scope2"}
            locationIds={locationIds}
          />
        )} */}
        {activeTab === 1 && <Electricity locationIds={locationIds} />}
        {activeTab === 2 && <Stream locationIds={locationIds} />}
      </div>
    </div>
  );
};

export default GHGTabsComponnetScope2;
