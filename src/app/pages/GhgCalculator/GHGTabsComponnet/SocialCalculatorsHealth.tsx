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
const SocialCalculatorsHealth = ({ locationIds }) => {
  const [activeTab, setActiveTab] = useState(6);
  const intl = useIntl();

  const handleTabClick = (tabNumber: number) => {
    setActiveTab(tabNumber);
  };

  const { state } = useLocation() as {
    state: { id: number; name: string };
  };

  useEffect(() => {
    switch (state?.name) {
      case "Stationary Combustion Calculator":
        setActiveTab(1);
        break;
      case "stationarycombustioncalculator":
        setActiveTab(1);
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
          <h2 className="my-2 fs-1">
            {intl.formatMessage({ id: "Health & Safety" })}
          </h2>
        </h2>
      </div>
      <div className="TabContents">
        <GenericComponentScope1
          generic={"Health & Safety"}
          genericScope={"HealthAndSafety"}
          locationIds={locationIds}
          englishKey={"Health & Safety"}
        />
      </div>
    </>
  );
};

export default SocialCalculatorsHealth;
