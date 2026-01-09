import { useState } from "react";
import Settings from "./settings";
import Address from "./address";
import Organization from "./organization";
import ContactDetails from "./contactDetails";
import UserPermission from "./userPermission";

export default function FormTabs({ activeTab }) {
  return (
    <>
      <div className="col-md-12 col-sm-12 col-lg-10   d-flex  flex-wrap m-8"></div>

      {/* {activeTab === 1 && <Settings />} */}
      {/* {activeTab === 2 && <ContactDetails />}
      {activeTab === 3 && <Address />}
      {activeTab === 4 && <UserPermission />}
      {activeTab === 5 && <Organization />} */}
    </>
  );
}
