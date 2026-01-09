import { FaGear } from "react-icons/fa6";
import { HiUsers } from "react-icons/hi2";
import "./organisation.css";
import { useState } from "react";
import GeneralInformation from "./component/genaralInfo";
import UserAndPermission from "./component/userAndPermission";
import ComplisnceReportsSetting from "./component/compliance-reports-setting";
import OrgMenuCards from "./component/orgMenuCards";
import OrganisationTrees from "./component/organisationTrees";
import MyOrganization from "@/app/modules/apps/suppliers/myOrganization";
import { FaCircleExclamation } from "react-icons/fa6";
import { FiAlignJustify } from "react-icons/fi";
import { FaCube, FaArchive, FaAward } from "react-icons/fa";
import { TbMathIntegrals } from "react-icons/tb";
import { MdSpaceDashboard } from "react-icons/md";
import { IoDocumentAttach } from "react-icons/io5";
import { ImTarget } from "react-icons/im";
import { PiCirclesThreePlusFill } from "react-icons/pi";
import { useIntl } from "react-intl";

export const OrganisationChart = () => {
  const [tab, setTab] = useState(0);
  const [loader, setLoader] = useState(false);
  const [isShowGenInfo, setIsGenInfo] = useState<any>(0);
  const handleSelectOrg = (e, data) => {};
  const [action, setAction] = useState<string>("");
  const [currentOrg, setCurrentOrg] = useState("");
  const intl = useIntl();

  const MENU_CARD = [
    {
      title: intl.formatMessage({ id: "general_information" }),
      icon: <FaCircleExclamation />,
    },
    {
      title: intl.formatMessage({ id: "users_permissions" }),
      icon: <HiUsers />,
    },
    {
      title: intl.formatMessage({ id: "compliance_report_settings" }),
      icon: <FiAlignJustify />,
    },
    { title: intl.formatMessage({ id: "product_services" }), icon: <FaCube /> },
    { title: intl.formatMessage({ id: "suppliers" }), icon: <FaArchive /> },
    {
      title: intl.formatMessage({ id: "integrations" }),
      icon: <TbMathIntegrals />,
    },
    {
      title: intl.formatMessage({ id: "dashboards" }),
      icon: <MdSpaceDashboard />,
    },
    {
      title: intl.formatMessage({ id: "documnets_repository" }),
      icon: <IoDocumentAttach />,
    },
    {
      title: intl.formatMessage({ id: "custom_field" }),
      icon: <FiAlignJustify />,
    },
    { title: intl.formatMessage({ id: "target_setting" }), icon: <ImTarget /> },
    {
      title: intl.formatMessage({ id: "award_recognitions" }),
      icon: <FaAward />,
    },
    {
      title: intl.formatMessage({ id: "other" }),
      icon: <PiCirclesThreePlusFill />,
    },
  ];
  return (
    <>
      <div className="">
        <h2 className="" style={{ margin: "6px" }}>
          <span>
            <FaGear className="text-success mx-2" />
          </span>
          {intl.formatMessage({
            id: "Organization Hierarchy",
          })}
        </h2>
        <div className="d-flex justify-content-between border-bottom px-2 pb-2 mt-5">
          <div>
            <span onClick={() => setTab(0)} className="cursor-pointer">
              {currentOrg}
            </span>
            {tab !== 0 ? (
              <span className="cursor-pointer mx-5 text-primary">
                {MENU_CARD[tab - 1].title}
              </span>
            ) : null}
          </div>
        </div>
        <div className="row d-flex flex-wrap mt-8">
          <div className="col-lg-4 col-md-5 col-sm-12">
            <div>
              <OrganisationTrees
                setTab={setTab}
                setCurrentOrg={setCurrentOrg}
                setIsGenInfo={setIsGenInfo}
                setLoader={setLoader}
                loader={loader}
                isDisable={false}
                handleSelectOrg={handleSelectOrg}
                setAction={setAction}
              />
            </div>
          </div>
          <div className="col-lg-8 col-md-6 col-sm-12 ">
            {tab === 0 ? (
              <OrgMenuCards
                tab={tab}
                setTab={setTab}
                MENU_CARD={MENU_CARD}
                isShowGenInfo={isShowGenInfo}
              />
            ) : tab === 1 &&
              (isShowGenInfo?.rowIndex === 0 || !isShowGenInfo) &&
              action !== "addLocation" ? (
              <MyOrganization isEditable={false} />
            ) : tab === 1 ? (
              <GeneralInformation node={isShowGenInfo} action={action} />
            ) : tab === 2 ? (
              <UserAndPermission isShowGenInfo={isShowGenInfo} />
            ) : tab === 3 ? (
              <ComplisnceReportsSetting
                setTab={setTab}
                setCurrentOrg={setCurrentOrg}
                setIsGenInfo={setIsGenInfo}
                setLoader={setLoader}
                loader={loader}
                isShowGenInfo={isShowGenInfo}
              />
            ) : null}
          </div>
        </div>
      </div>
    </>
  );
};
