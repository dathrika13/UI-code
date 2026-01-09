import { UsersList } from "@/app/pages/users-management/components/UsersList";
import { useFormContext } from "../formContext";
import { useIntl } from "react-intl";

export default function UserPermission({ item }) {
  const { activeTab, setActiveTab } = useFormContext();
  const intl = useIntl();
  const handelSetting = () => {
    setActiveTab(5);
  };

  return (
    <>
      <div>
        <div className="col-lg-10 mx-20">
          <UsersList item={item} form={4} />
        </div>
        <div className="form-group mx-20 mt-4">
          <div className=" d-flex  justify-content-end   gap-20 p-15 m-10">
            <button
              type="button"
              className="btn btn-primary btn-lg px-10"
              onClick={() => setActiveTab(activeTab - 1)}
            >
              {intl.formatMessage({
                id: "Back",
              })}
            </button>
            <button
              type="submit"
              className="btn btn-primary btn-lg px-10 "
              onClick={handelSetting}
            >
              {activeTab == 5
                ? intl.formatMessage({
                    id: "Submit",
                  })
                : intl.formatMessage({
                    id: "Next",
                  })}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
