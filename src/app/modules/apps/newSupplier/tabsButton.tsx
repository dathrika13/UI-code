import { useEffect, useState } from "react";
import { useFormContext } from "./add-supplier/formContext";
import { useLocation } from "react-router-dom";
import { useAuth } from "../../auth";
import toast from "react-hot-toast";
import "./newsupplier.css";
import { useIntl } from "react-intl";
export default function TabeButton({ item, formik1 }) {
  const location = useLocation();
  const intl = useIntl();
  const { currentUser } = useAuth();
  const {
    activeTab,
    setActiveTab,
    settingData,
    contactDetails,
    setCheckItem,
    checkItem,
  } = useFormContext();
  const [pathLocation, setPathLocation] = useState<string>();
  useEffect(() => {
    setPathLocation(
      location.pathname.split("/")[location.pathname.split("/").length - 1],
    );
  }, [location]);

  useEffect(() => {
    if (item) {
      if (
        formik1.name &&
        formik1.displayName &&
        formik1.pcFirstName &&
        formik1.pcEmail &&
        formik1.pcMobilePhoneNumber &&
        formik1.pcBusinessPhoneNumber &&
        formik1.hqCountry &&
        formik1.defLang &&
        formik1.defCurrency &&
        formik1.esgScore &&
        formik1.badge &&
        formik1.uidType &&
        formik1.category &&
        formik1.tier &&
        settingData.name === formik1.name &&
        settingData.displayName === formik1.displayName &&
        settingData.pcFirstName === formik1.pcFirstName &&
        settingData.pcEmail === formik1.pcEmail &&
        settingData.pcMobilePhoneNumber === formik1.pcMobilePhoneNumber &&
        settingData.pcBusinessPhoneNumber === formik1.pcBusinessPhoneNumber &&
        settingData.hqCountry === formik1.hqCountry &&
        settingData.defLang === formik1.defLang &&
        settingData.defCurrency === formik1.defCurrency &&
        settingData.esgScore === formik1.esgScore &&
        settingData.badge === formik1.badge &&
        settingData.uidType === formik1.uidType &&
        settingData.category === formik1.category &&
        settingData.tier === formik1.tier
      ) {
        setCheckItem((prevState) => ({
          ...prevState,
          "1": true,
        }));
      } else {
        setCheckItem((prevState) => ({
          ...prevState,
          "1": false,
        }));
      }
    }
  }, [formik1, activeTab]);

  return (
    <>
      <div
        className="btn-group  col-lg-10 col-md-11 col-sm-11 ms-lg-10 ms-md-5 gap-1 flex-wrap p-2 "
        role="group"
        aria-label="button"
      >
        <button
          type="button"
          className={`btn btn-sm fs-6 btngroup ${
            activeTab === 1 ? "btn-primary" : "btn-secondary"
          } custom-padding-zero`}
          onClick={() => activeTab > 1 && setActiveTab(1)}
        >
          {intl.formatMessage({ id: "SETTINGS" })}
        </button>
        <button
          type="button"
          className={`btn btn-sm btngroup fs-6 ${
            activeTab === 2 ? "btn-primary" : "btn-secondary"
          } custom-padding-zero`}
          // onClick={() => {
          //   activeTab > 2
          //     ? setActiveTab(2)
          //     : checkItem["1"]
          //       ? setActiveTab(2)
          //       : item &&
          //         toast.error(
          //           "if you want to  update data then go to next button",
          //         );
          // }}
          onClick={() => setActiveTab(2)}
        >
          {pathLocation === "add-customer"
            ? intl.formatMessage({ id: "CUSTOMER_CONTACT_DETAILS" })
            : pathLocation === "my-organization"
              ? intl.formatMessage({
                  id: currentUser?.userType,
                }) +
                " " +
                intl.formatMessage({ id: "CONTACT_DETAILS" })
              : intl.formatMessage({ id: "CONTACT_DETAILS" })}
        </button>
        <button
          type="button"
          className={`btn btn-sm btngroup fs-6 ${
            activeTab === 3 ? "btn-primary" : "btn-secondary"
          } custom-padding-zero`}
          // onClick={() =>
          //   activeTab > 3
          //     ? setActiveTab(3)
          //     : checkItem["1"] && checkItem["2"]
          //       ? setActiveTab(3)
          //       : item &&
          //         toast.error(
          //           "if you want to  update data then go to next button",
          //         )
          // }
          onClick={() => setActiveTab(3)}
        >
          {intl.formatMessage({ id: "ADDRESS" })}
        </button>
        {item && (
          <button
            type="button"
            className={`btn btn-sm btngroup fs-6 ${
              activeTab === 4 ? "btn-primary" : "btn-secondary"
            } custom-padding-zero`}
            // onClick={() => {
            //   activeTab > 4
            //     ? setActiveTab(4)
            //     : checkItem["1"] && checkItem["2"] && checkItem["3"]
            //       ? setActiveTab(4)
            //       : item &&
            //         toast.error(
            //           "if you want to  update data then go to next button",
            //         );
            // }}
            onClick={() => setActiveTab(4)}
          >
            {intl.formatMessage({ id: "USERS_PERMISSIONS" })}
          </button>
        )}
        <button
          type="button"
          className={`btn btn-sm btngroup fs-6 ${
            activeTab === 5 ? "btn-primary" : "btn-secondary"
          } custom-padding-zero`}
          // onClick={() =>
          //   checkItem["1"] && checkItem["2"] && checkItem["3"]
          //     ? setActiveTab(5)
          //     : item &&
          //       toast.error(
          //         "if you want to  update data then go to next button",
          //       )
          // }
          onClick={() => setActiveTab(5)}
        >
          {intl.formatMessage({ id: "ORGANIZATION_HIERARCHY" })}
        </button>
        <button
          type="button"
          className={`btn btn-sm btngroup fs-6 ${
            activeTab === 6 ? "btn-primary" : "btn-secondary"
          } custom-padding-zero`}
          onClick={() => setActiveTab(6)}
        >
          {intl.formatMessage({ id: "MORE_DETAILS" })}
        </button>
      </div>
    </>
  );
}
