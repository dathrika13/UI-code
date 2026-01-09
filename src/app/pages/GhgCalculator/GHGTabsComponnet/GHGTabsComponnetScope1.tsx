import React, { useEffect, useState } from "react";
import "./GHGTabsComponnet.scss";
import Stationary from "./GHGSubTabs/Stationary";
import Mobile from "./GHGSubTabs/Mobile";
import Table1 from "./GHGSubTabs/Refrigiration/Table1";
import Purchesedgases from "./GHGSubTabs/Purchesedgases";
import FireSuppression from "./GHGSubTabs/FireSuppression";
import { FormattedMessage, useIntl } from "react-intl";
import { IntlProvider } from "react-intl";
import BpmnEditor from "./BpmnEditor";
import { useLocation } from "react-router-dom";
import GenericComponentScope1 from "./GHGSubTabs/GenericComponentScope1";
import { useGetAllLeafNodes } from "../../Organisation-setup/api/api";
import { useAuth } from "@/app/modules/auth";
//---------------------------------
const GHGTabsComponnetScope1 = () => {
  const { currentUser, setIsloader } = useAuth();
  const [activeTab, setActiveTab] = useState(6);
  const intl = useIntl();

  const handleTabClick = (tabNumber: number) => {
    setActiveTab(tabNumber);
  };

  const { state } = useLocation() as {
    state: { id: number; name: string };
  };

  const { data: orgTenantData } = useGetAllLeafNodes(
    currentUser?.tenantId,
    currentUser?.userId,
  );

  console.log(currentUser, "currentUser");

  const locationIds = orgTenantData?.map((item) => item.id);
  console.log(locationIds, "orgTenantData");

  useEffect(() => {
    switch (state?.name) {
      case "Stationary Combustion Calculator":
        setActiveTab(6);
        break;
      case "stationarycombustioncalculator":
        setActiveTab(6);
        break;
      case "Mobile Calculator":
        setActiveTab(2);
        break;
      case "mobilecalculator":
        setActiveTab(2);
        break;
      case "refrigerationandaccalculator":
        setActiveTab(3);
        break;
      case "Refrigeration and Ac Calculator":
        setActiveTab(3);
        break;
      case "firesuppressioncalculator":
        setActiveTab(4);
        break;
      case "Fire Suppression Calculator":
        setActiveTab(4);
        break;
      case "PG":
        setActiveTab(5);
        break;
      case "purchasedgasescalculator":
        setActiveTab(5);
        break;
      default:
        setActiveTab(6);
    }
  }, [state]);

  return (
    <>
      <div className="Tabss p-1 border-bottom border-1 border-dark d-flex justify-content-between flex-wrap">
        <h2>
          <h2 className="my-2 fs-1">{intl.formatMessage({ id: "SCOPE 1" })}</h2>
        </h2>
        <div>
          {/* <button
            onClick={() => handleTabClick(0)}
            className={activeTab === 0 ? "active px-3" : "px-3"}
          >
            BPMN COMPONENT{" "}
          </button> */}
          {/* 
          <button
            onClick={() => handleTabClick(1)}
            className={activeTab === 1 ? "active px-5" : "px-5"}
          >
            <FormattedMessage id="Generic" />
          </button> */}
          {currentUser?.userType !== "Supplier" && (
            <button
              onClick={() => handleTabClick(6)}
              className={activeTab === 6 ? "active px-3" : "px-3"}
            >
              <FormattedMessage id="STATIONARY COMBUSTION" />
            </button>
          )}

          {currentUser?.userType !== "Supplier" && (
            <button
              onClick={() => handleTabClick(2)}
              className={activeTab === 2 ? "active px-3" : "px-3"}
            >
              <FormattedMessage id="MOBILE-SOURCE" />
            </button>
          )}

          {currentUser?.userType !== "Supplier" && (
            <button
              onClick={() => handleTabClick(3)}
              className={activeTab === 3 ? "active px-3" : "px-3"}
            >
              <FormattedMessage id="REFRIGERATION-AND-AC" />
            </button>
          )}

          {currentUser?.userType !== "Supplier" && (
            <button
              onClick={() => handleTabClick(4)}
              className={activeTab === 4 ? "active px-3" : "px-3"}
            >
              <FormattedMessage id="FIRE SUPPRESSION" />
            </button>
          )}

          {currentUser?.userType !== "Supplier" && (
            <button
              onClick={() => handleTabClick(5)}
              className={activeTab === 5 ? "active px-3" : "px-3"}
            >
              <FormattedMessage id="Purchased Gases" />
            </button>
          )}
        </div>
      </div>
      <div className="TabContents">
        {/* {activeTab === 0 && <BpmnEditor />} */}
        {/* {activeTab === 1 && (
          <GenericComponentScope1
            generic={"Scope 1"}
            genericScope={"scope1"}
            locationIds={locationIds}
          />
        )} */}
        {activeTab === 6 && <Stationary locationIds={locationIds} />}
        {activeTab === 2 && <Mobile locationIds={locationIds} />}
        {activeTab === 3 && <Table1 locationIds={locationIds} />}
        {activeTab === 4 && <FireSuppression locationIds={locationIds} />}
        {activeTab === 5 && <Purchesedgases locationIds={locationIds} />}
      </div>
    </>
  );
};

export default GHGTabsComponnetScope1;
