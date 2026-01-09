import { Fragment, useEffect, useMemo, useState } from "react";
import { FormikProvider, useFormik, useFormikContext } from "formik";
import { useFormContext } from "../formContext";
import { addressschema } from "../validation";
import { z } from "zod";
import { Button, OverlayTrigger, Tooltip } from "react-bootstrap";
import toast from "react-hot-toast";
import AddAddress from "./addAddress";
import { Console } from "console";
import { useIntl } from "react-intl";

export default function Address({ item }) {
  const {
    address,
    onAddNewAddress,
    setAddress,
    activeTab,
    setActiveTab,
    setCheckItem,
    addressFlag,
    setAddressFlag,
  } = useFormContext();
  let isEmpty = true;
  const intl = useIntl();
  const formik = useFormik({
    initialValues: { ...address },

    validate: (values) => {
      setAddress(values);
      if (!addressFlag) {
        setAddressFlag(!addressFlag);
        return;
      }
      try {
        values?.tenantAddresses?.forEach((obj, index) => {
          for (const key in obj) {
            if (obj[key] !== "") {
              if (obj[key] === "primary" || obj[key] === "secondary") {
              } else {
                isEmpty = false;
                break;
              }
            }
          }
        });

        if (values?.tenantAddresses?.length > 2) {
          isEmpty = false;
        }

        let addresValue: any = { tenantAddresses: [] };
        if (
          (values?.tenantAddresses[0].currency ||
            values?.tenantAddresses[0]?.locale ||
            values?.tenantAddresses[0]?.country ||
            values?.tenantAddresses[0]?.state ||
            values?.tenantAddresses[0]?.city ||
            values?.tenantAddresses[0]?.street1) &&
          values?.tenantAddresses?.length === 2
        ) {
          addresValue.tenantAddresses = [values?.tenantAddresses[0]];
          isEmpty = false;
          if (
            (values?.tenantAddresses[1].currency ||
              values?.tenantAddresses[1]?.locale ||
              values?.tenantAddresses[1]?.country ||
              values?.tenantAddresses[1]?.state ||
              values?.tenantAddresses[1]?.city ||
              values?.tenantAddresses[1]?.street1) &&
            values?.tenantAddresses?.length === 2
          ) {
            addresValue = values;
            isEmpty = false;
          } else {
            addresValue.tenantAddresses = [values?.tenantAddresses[0]];
            isEmpty = false;
          }
        } else {
          addresValue = values;
          // isEmpty = false;
        }

        !isEmpty && addressschema.parse(addresValue);
      } catch (e) {
        if (e instanceof z.ZodError) {
          const formattedErrors = {};
          e.errors.forEach((error) => {
            const _path = error.path.join(".");
            formattedErrors[_path] = error.message;
          });
          return formattedErrors;
        }
      }
    },
    onSubmit: async (values, formikHelpers) => {
      let temp = [];

      setAddress(values);
      item ? setActiveTab(activeTab + 1) : setActiveTab(activeTab + 2);
    },
  });

  const extraAddress = useMemo(() => {}, [item]);

  const addAddress = (
    <Tooltip placement="top" className="in" id="tooltip-top">
      <div className="text-success">
        {intl.formatMessage({ id: "ADD_SECONDARY_ADDRESS" })}
      </div>
    </Tooltip>
  );

  function compareObjects(obj1, obj2) {
    for (let key in obj1) {
      if (obj1[key] !== obj2[key]) {
        return false;
      }
    }
    return true;
  }
  useEffect(() => {
    if (item) {
      let formik2 = formik.values.tenantAddresses;
      let stateAdrees = item.tenantAddresses;
      if (formik2.length === stateAdrees.length) {
        for (let i = 0; i < formik2.length; i++) {
          const obj1 = formik2[i];
          const obj2 = stateAdrees[i];
          const isEqual = compareObjects(obj1, obj2);
          if (isEqual) {
            setCheckItem((prevState) => ({
              ...prevState,
              "3": true,
            }));
          } else {
            setCheckItem((prevState) => ({
              ...prevState,
              "3": false,
            }));
            return;
          }
        }
      } else {
        setCheckItem((prevState) => ({
          ...prevState,
          "3": false,
        }));
      }
      if (
        formik2.length === 2 &&
        !formik2[0].city &&
        !formik2[0].country &&
        !formik2[0].currency &&
        !formik2[0].locale &&
        !formik2[0].street1 &&
        !formik2[1].city &&
        !formik2[1].country &&
        !formik2[1].currency &&
        !formik2[1].locale &&
        !formik2[1].street1
      ) {
        setCheckItem((prevState) => ({
          ...prevState,
          "3": true,
        }));
      }
    }
  }, [formik.values, activeTab]);
  return (
    <>
      <FormikProvider value={formik}>
        <form onSubmit={formik.handleSubmit}>
          <div className="form-group mx-20">
            <div className="d-flex   flex-wrap">
              {address.tenantAddresses.map((ele, i) => {
                return (
                  <Fragment key={i}>
                    <AddAddress ele={ele} i={i} />
                  </Fragment>
                );
              })}
              {/* <button type="button" onClick={onAddNewAddress}></button> */}

              <div className="col-sm-4 gap-5 col-form-label col-form-label-sm d-inline-flex mt-7 mx-18">
                <h3>{intl.formatMessage({ id: "Address" })}</h3>
                <OverlayTrigger placement="top" overlay={addAddress}>
                  <i
                    onClick={() => {
                      onAddNewAddress(formik.values.tenantAddresses);
                    }}
                    className="bi bi-plus-circle cursor-pointer fs-2 text-success mt-1"
                  ></i>
                </OverlayTrigger>
              </div>
            </div>
            <div className=" d-flex  justify-content-end   gap-20 p-15 m-10">
              <button
                type="button"
                className="btn btn-primary btn-lg px-10"
                onClick={() => setActiveTab(activeTab - 1)}
              >
                {intl.formatMessage({ id: "AUTH.GENERAL.BACK_BUTTON" })}
              </button>
              <button
                type="submit"
                className="btn text-capitalize btn-primary btn-lg px-10"
              >
                {intl.formatMessage({ id: "Next" })}
              </button>
            </div>
          </div>
        </form>
      </FormikProvider>
    </>
  );
}
