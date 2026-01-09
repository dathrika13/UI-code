import { FormikInput } from "@/app/components";
import { SingleSelect } from "../../../suppliers/form/utils";
import { useEffect, useMemo, useState } from "react";
import {
  useGetCountries,
  useGetCurrency,
  useGetStates,
} from "@/app/api/lookup/api";
import { Formik, useFormikContext } from "formik";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import { useFormContext } from "../formContext";
import { useIntl } from "react-intl";

const Language = [
  {
    label: "English",
    value: "English",
  },
  {
    label: "Hindi",
    value: "Hindi",
  },
  {
    label: "French",
    value: "French",
  },
  {
    label: "German",
    value: "German",
  },
  {
    label: "Dutch",
    value: "Dutch",
  },
  {
    label: "Spanish",
    value: "Spanish",
  },
  {
    label: "Mandarin",
    value: "Mandarin",
  },
  {
    label: "Arabic",
    value: "Arabic",
  },
  {
    label: "Japanese",
    value: "Japanese",
  },
  {
    label: "Portuguese",
    value: "Portuguese",
  },
];

export default function AddAddress({ ele, i }) {
  const { data, isLoading } = useGetCountries();
  const { values, setFieldValue }: { values: any; setFieldValue: any } =
    useFormikContext();
  const { onRemoveAddress, address } = useFormContext();
  const [removeadd, setRemoceadd] = useState(0);
  const intl = useIntl();
  useEffect(() => {
    setFieldValue(`tenantAddresses.${i}`, ele);
    setFieldValue(`tenantAddresses.${i}.addressType`, "secondary");
  }, [i]);

  useEffect(() => {
    setFieldValue(`tenantAddresses`, address.tenantAddresses);
  }, [address.tenantAddresses]);

  const countryOptions = useMemo(() => {
    if (!data) {
      return;
    }

    return data.map((item) => ({
      ...item,
      label: item.categoryValue,
      value: item.categoryValue,
    }));
  }, [data]);

  const { data: currencyData } = useGetCurrency();

  const currencies = useMemo(() => {
    if (!currencyData) {
      return [];
    }

    return currencyData.map((currency) => ({
      ...currency,
      value: currency.categoryValue,
      label: currency.categoryValue,
    }));
  }, [currencyData]);

  const primaryStates2 = useGetStates(
    (values as any)?.tenantAddresses[i]?.country,
  );

  const states2 = useMemo(() => {
    if (!primaryStates2.data) {
      return [];
    }
    return primaryStates2.data.map((state) => ({
      ...state,
      label: state.categoryValue,
      value: state.categoryValue,
    }));
  }, [primaryStates2]);

  const tooltip = (
    <Tooltip placement="top" className="in" id="tooltip-top">
      <div className="text-primary">Copy Primary Address</div>
    </Tooltip>
  );

  const removetip = (
    <Tooltip placement="top" className="in" id="tooltip-top">
      <div className="text-danger">Remove Secondary Address</div>
    </Tooltip>
  );

  const copyAddress = async () => {
    let seconderyAddress = (values as any)?.tenantAddresses[0];
    console.log("irshad..");

    await setFieldValue("tenantAddresses.[1].city", seconderyAddress.city);
    await setFieldValue(
      "tenantAddresses.[1].country",
      seconderyAddress.country,
    );
    await setFieldValue(
      "tenantAddresses.[1].currency",
      seconderyAddress.currency,
    );
    await setFieldValue("tenantAddresses.[1].state", seconderyAddress.state);
    await setFieldValue("tenantAddresses.[1].locale", seconderyAddress.locale);
    await setFieldValue(
      "tenantAddresses.[1].street1",
      seconderyAddress.street1,
    );
    await setFieldValue(
      "tenantAddresses.[1].street2",
      seconderyAddress.street2,
    );
  };

  useEffect(() => {
    if (!(values as any)?.tenantAddresses[i]?.country) {
      setFieldValue(`tenantAddresses.${i}.state`, "");
    }
  }, [(values as any)?.tenantAddresses[i]]);
  return (
    <>
      <div className="col-sm-12 col-md-5  col-lg-4  mx-20  mt-10  ">
        <h3 className="col-lg-12 md-5 d-flex pb-1 justify-content-between">
          {intl.formatMessage({
            id:
              ele.addressType.charAt(0).toUpperCase() +
              ele.addressType.slice(1),
          })}{" "}
          {intl.formatMessage({ id: "ADDRESS" })}{" "}
          {i > 1 && (
            <OverlayTrigger placement="top" overlay={removetip}>
              <div className="col-sm-1 mt-0">
                <i
                  onClick={() => onRemoveAddress(i)}
                  className="bi bi-trash fs-6 cursor-pointer text-white bg-danger p-2  rounded-2"
                ></i>
              </div>
            </OverlayTrigger>
          )}
          {i == 1 && (
            <OverlayTrigger placement="top" overlay={tooltip}>
              <div className="col-sm-1 mt-0">
                <i
                  onClick={copyAddress}
                  className="btn-link bi bi-copy fs-6 cursor-pointer text-white bg-primary p-2  rounded-2"
                ></i>
              </div>
            </OverlayTrigger>
          )}
        </h3>
        <div className="border border-3 p-3 px-0  rounded-3">
          <div className="mt-10">
            <SingleSelect
              label={
                <div className="  fs-5 text-secondary-emphasis">
                  {intl.formatMessage({ id: "COUNTRY_REGION" })}{" "}
                </div>
              }
              options={countryOptions}
              name={`tenantAddresses.${i}.country`}
              placeholder={intl.formatMessage({ id: "SELECT_COUNTRY_REGION" })}
            />
          </div>
          <br />
          <div className="row mt-0">
            <FormikInput
              addesslebel={"addesslebel"}
              type="text"
              name={`tenantAddresses.${i}.street1`}
              label={
                <div className=" fs-4  text-secondary-emphasis">
                  {intl.formatMessage({ id: "ADDRESS" })}{" "}
                </div>
              }
              labelClassName=" fs-4 col-sm-12 col-lg-4 col-md-4"
              containerClassName={"col-12 d-flex align-items-center flex-wrap"}
              inputContainer={"col-12 col-md-6 col-lg-6"}
              as={"textarea"}
              placeHolder={intl.formatMessage({ id: "STREET_1" })}
            />
          </div>
          <div className="row mt-5">
            <FormikInput
              addesslebel={"addesslebel"}
              type="text"
              name={`tenantAddresses.${i}.street2`}
              label={<div className=" fs-4 text-secondary-emphasis"> </div>}
              labelClassName="fs-4 col-sm-12 col-lg-4 col-md-4"
              containerClassName={"col-12 d-flex align-items-center flex-wrap"}
              inputContainer={"col-12 col-md-6 col-lg-6"}
              as={"textarea"}
              placeHolder={intl.formatMessage({ id: "STREET_2" })}
            />
          </div>

          <div className="row mt-6 ">
            <FormikInput
              addesslebel={"addesslebel"}
              type="text"
              name={`tenantAddresses.${i}.city`}
              label={
                <div className=" fs-4 text-secondary-emphasis">
                  {intl.formatMessage({ id: "City" })}{" "}
                </div>
              }
              labelClassName=" col-sm-12 col-lg-4 col-md-4"
              containerClassName={"col-12 d-flex align-items-center flex-wrap"}
              inputContainer={"col-12 col-md-6 col-lg-6"}
            />
          </div>
          <br />
          <SingleSelect
            label={intl.formatMessage({ id: "State" })}
            options={states2}
            placeholder={intl.formatMessage({ id: "Select State" })}
            name={`tenantAddresses.${i}.state`}
          />
          <div className="mt-5">
            <SingleSelect
              label={intl.formatMessage({ id: "LANGUAGE" })}
              options={Language}
              placeholder={intl.formatMessage({ id: "SELECT_LANGUAGE" })}
              name={`tenantAddresses.${i}.locale`}
            />
          </div>
          <br />
          <SingleSelect
            label={intl.formatMessage({ id: "CURRENCY" })}
            options={currencies}
            placeholder={intl.formatMessage({ id: "SELECT_CURRENCY" })}
            name={`tenantAddresses.${i}.currency`}
          />
          <br />
        </div>
      </div>
    </>
  );
}
