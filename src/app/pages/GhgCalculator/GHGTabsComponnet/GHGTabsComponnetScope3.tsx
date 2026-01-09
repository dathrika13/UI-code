import React, { useEffect, useState } from "react";
import "./GHGTabsComponnet.scss";
import Waste from "./GHGSubTabs/Waste";
import BusinessTravel from "./GHGSubTabs/BusinessTravel";
import Offsets from "./GHGSubTabs/Offsets";
import Commuting from "./GHGSubTabs/Commuting";
import UpStream from "./GHGSubTabs/UpStream";
import { FormattedMessage, useIntl } from "react-intl";
import { useLocation } from "react-router-dom";
import GenericComponentScope1 from "./GHGSubTabs/GenericComponentScope1";
import { useGetAllLeafNodes } from "../../Organisation-setup/api/api";
import { useAuth } from "@/app/modules/auth";
//----------------------
const GHGTabsComponnetScope3 = () => {
  const { currentUser, setIsloader } = useAuth();

  const intl = useIntl();

  const [activeTab, setActiveTab] = useState(1);

  const { state } = useLocation() as {
    state: { id: number; name: string };
  };

  const { data: orgTenantData } = useGetAllLeafNodes(
    currentUser?.tenantId,
    currentUser?.userId,
  );

  const locationIds = orgTenantData?.map((item) => item.id);
  console.log(locationIds, "orgTenantData");

  useEffect(() => {
    switch (state?.name) {
      case "offsetcalculator":
        setActiveTab(5);
        break;
      case "Commuting Calculator":
        setActiveTab(2);
        break;
      case "commuting":
        setActiveTab(2);
        break;
      case "Upstream And Trans Calculator":
        setActiveTab(3);
        break;
      case "upstreamtrans":
        setActiveTab(3);
        break;
      case "Waste Calculator":
        setActiveTab(4);
        break;
      case "wastecalculator":
        setActiveTab(4);
        break;
      case "Business Calculator":
        setActiveTab(1);
        break;
      case "businesstravelcalculator":
        setActiveTab(1);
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
      <div className="Tabss d-flex justify-content-between border-bottom border-1 border-dark flex-wrap">
        <h2>{intl.formatMessage({ id: "SCOPE 3" })}</h2>
        <div>
          {/* <button
            onClick={() => handleTabClick(6)}
            className={activeTab === 6 ? "active px-5" : "px-5"}
          >
            <FormattedMessage id="Generic" />
          </button> */}
          <button
            onClick={() => handleTabClick(1)}
            className={activeTab === 1 ? "active" : ""}
          >
            <FormattedMessage id="Business Travel" />
          </button>
          <button
            onClick={() => handleTabClick(2)}
            className={activeTab === 2 ? "active" : ""}
          >
            <FormattedMessage id="Commuting" />
          </button>
          <button
            onClick={() => handleTabClick(3)}
            className={activeTab === 3 ? "active" : ""}
          >
            <FormattedMessage id="Upstream Trans and Dist" />
          </button>
          <button
            onClick={() => handleTabClick(4)}
            className={activeTab === 4 ? "active" : ""}
          >
            <FormattedMessage id="Waste" />
          </button>

          <button
            onClick={() => handleTabClick(5)}
            className={activeTab === 5 ? "active" : ""}
          >
            <FormattedMessage id="Offsets" />
          </button>
        </div>
      </div>
      <div className="TabContents">
        {/* {activeTab === 6 && (
          <GenericComponentScope1
            generic={"Scope 3"}
            genericScope={"scope3"}
            locationIds={locationIds}
          />
        )} */}
        {activeTab === 1 && <BusinessTravel locationIds={locationIds} />}
        {activeTab === 2 && <Commuting locationIds={locationIds} />}
        {activeTab === 3 && <UpStream locationIds={locationIds} />}
        {activeTab === 4 && <Waste locationIds={locationIds} />}
        {activeTab === 5 && <Offsets locationIds={locationIds} />}
      </div>
    </div>
  );
};

export default GHGTabsComponnetScope3;
