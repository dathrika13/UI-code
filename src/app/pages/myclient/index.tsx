import { Button } from "react-bootstrap";
import { PageTitle } from "../../../_metronic/layout/core";
import { SupplierCard } from "../supplier/components/Supplier";
import { useEffect, useState } from "react";
import { FaPlus } from "react-icons/fa";
import { IoMailOpenOutline } from "react-icons/io5";
import { Route, Routes, useNavigate } from "react-router-dom";
import { InviteClient } from "./Invite";
import { useIntl } from "react-intl";

const MyClient = () => {
  const intl = useIntl();
  const [data, setData] = useState([]);

  useEffect(() => {
    // fetch("/json/suppliers.json")
    fetch("")
      .then((res) => {
        return res.json();
      })
      .then((data) => {
        setData(data);
      });
  }, []);

  const navigate = useNavigate();

  const onInvite = () => {
    navigate("invite");
  };

  return (
    <Routes>
      <Route
        index
        element={
          <>
            <PageTitle
              leftComponent={
                <div className="d-flex">
                  <Button
                    onClick={onInvite}
                    className="mx-2 d-flex align-items-center"
                    variant="secondary"
                  >
                    <IoMailOpenOutline className="me-2" />
                    {intl.formatMessage({ id: "Invite Clients" })}
                  </Button>
                  <Button
                    className="d-flex align-items-center text-capitalize"
                    variant="success"
                  >
                    <FaPlus className="me-2" />
                    {intl.formatMessage({ id: "Add New Client" })}
                  </Button>
                </div>
              }
            >
              {intl.formatMessage({ id: "My Clients" })}
            </PageTitle>
            <div className="row">
              {data?.map((supplier) => {
                return <SupplierCard data={supplier} isPreview />;
              })}
            </div>
          </>
        }
      />
      <Route path="invite" element={<InviteClient />} />
    </Routes>
  );
};

export default MyClient;
