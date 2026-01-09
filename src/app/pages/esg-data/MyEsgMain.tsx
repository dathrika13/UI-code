import { useState } from "react";
import { FormattedMessage, useIntl } from "react-intl";
import MyEsgSummary from "./ESGSummary/MyEsgSummary";
import Waste from "../GhgCalculator/GHGTabsComponnet/GHGSubTabs/Waste";
import "./ESGMain.scss";
import ESGMyDataMain from "./ESGMyData/ESGMyDataMain";

const MyEsgMain = () => {
  const intl = useIntl();
  const [activeTab, setActiveTab] = useState(1);

  const handleTabClick = (tabNumber: number) => {
    setActiveTab(tabNumber);
  };

  return (
    <>
      <h2>{intl.formatMessage({ id: "MYESGDATA" })}</h2>
      <div>
        <button
          onClick={() => handleTabClick(1)}
          className={`tab-button cursor-pointer bg-white  fs-2  border-top-0 border-right-0 border-left-0 ${activeTab === 1 ? "border-bottom-4 border-primary text-primary" : "border-bottom-4 border-secondary"}`}
        >
          <FormattedMessage id="MY Data" />
        </button>

        <button
          onClick={() => handleTabClick(2)}
          className={`tab-button cursor-pointer  bg-white fs-2  border-top-0 border-right-0 border-left-0 ${activeTab === 2 ? "border-bottom-4 border-primary text-primary" : "border-bottom-4 border-secondary"}`}
        >
          <FormattedMessage id="Summary" />
        </button>
      </div>
      <br />
      <div className="">
        {activeTab === 1 && <ESGMyDataMain />}
        {activeTab === 2 && <MyEsgSummary />}
      </div>
    </>
  );
};

export default MyEsgMain;
