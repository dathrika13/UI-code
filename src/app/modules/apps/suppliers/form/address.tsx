import { useFormikContext } from "formik";
import {
  RenderTextInputComponent,
  SingleSelect,
  TextArea,
} from "../form/utils";
import { useMemo } from "react";
import { useGetStates } from "../../../../api/lookup/api";
import { useIntl } from "react-intl";

interface Props {
  numberOfAddress: number;
  onAddressDelete: (id: string) => void;
  countryOptions: any;
  currencyOptions: any;
}

const ADDRESS_TYPE_OPTIONS = [
  { label: "Primary", value: "primary" },
  { label: "Secondary", value: "secondary" },
];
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

export const SuppliersAddress = (props: Props): JSX.Element => {
  const { numberOfAddress, onAddressDelete, countryOptions, currencyOptions } =
    props;
  const { values, setFieldValue } = useFormikContext();

  const address = useMemo(
    () => (values as any).tenantAddresses?.[numberOfAddress] ?? {},
    [values, numberOfAddress],
  );
  const intl = useIntl();

  const { street1, street2, country, id } = address ?? {};

  const countryValue = useMemo(() => {
    if (typeof country === "object" || !country) {
      return country;
    }
    return countryOptions?.find(
      (_item) =>
        Number(_item.value) === Number(country) || _item.label === country,
    );
  }, [country, countryOptions]);

  const { data } = useGetStates(countryValue?.categoryValue);

  const states = useMemo(() => {
    if (!data) {
      return [];
    }
    return data.map((state) => ({
      ...state,
      label: state.categoryValue,
      value: state.categoryValue,
    }));
  }, [data]);

  return (
    <>
      <div className="form-group row">
        <div className="col-sm-1" />
        <label
          htmlFor={numberOfAddress.toString()}
          className="col-sm-4 col-form-label fs col-form-label-sm fw-bolder"
        >
          Address {numberOfAddress + 1}
        </label>
        <div className="col-sm-6" />
        <div className="col-sm-1">
          <i
            onClick={() => onAddressDelete(id)}
            className="bi bi-dash-circle fs-3 cursor-pointer text-danger"
          ></i>
        </div>
      </div>
      <SingleSelect
        label={"Address type"}
        options={[
          { label: "Primary", value: "primary" },
          { label: "Secondary", value: "secondary" },
        ]}
        name={`tenantAddresses.${numberOfAddress}.addressType`}
        placeholder={intl.formatMessage({ id: "Select address type" })}
      />
      <br />
      <SingleSelect
        label={""}
        options={countryOptions}
        placeholder={intl.formatMessage({ id: "Select country/Region" })}
        name={`tenantAddresses.${numberOfAddress}.country`}
      />
      <br />
      <TextArea
        label={"Address"}
        handleChange={(event) => {
          setFieldValue(
            `tenantAddresses.${numberOfAddress}.street1`,
            event.target.value,
          );
        }}
        value={street1}
        placeholder={intl.formatMessage({ id: "Street 1" })}
        name={`tenantAddresses.${numberOfAddress}.street1`}
        error={""}
      />
      <br />
      <TextArea
        handleChange={(event) => {
          setFieldValue(
            `tenantAddresses.${numberOfAddress}.street2`,
            event.target.value,
          );
        }}
        value={street2}
        placeholder={intl.formatMessage({ id: "Street 2" })}
        name={`tenantAddresses.${numberOfAddress}.street2`}
        error={""}
      />
      <br />
      <RenderTextInputComponent
        label={"City"}
        name={`tenantAddresses.${numberOfAddress}.city`}
      />
      <br />
      <SingleSelect
        label={"State"}
        options={states ?? []}
        placeholder={intl.formatMessage({ id: "Select state" })}
        name={`tenantAddresses.${numberOfAddress}.state`}
      />
      <br />
      {/* <RenderTextInputComponent
        label={"Language"}
        name={`tenantAddresses.${numberOfAddress}.locale`}
      /> */}
      <SingleSelect
        label={"Language"}
        options={Language}
        placeholder={intl.formatMessage({ id: "Select Language" })}
        name={`tenantAddresses.${numberOfAddress}.locale`}
        error=""
      />
      <br />
      <SingleSelect
        label={"Currency"}
        options={currencyOptions}
        placeholder={intl.formatMessage({ id: "Select currency" })}
        name={`tenantAddresses.${numberOfAddress}.currency`}
      />
    </>
  );
};
