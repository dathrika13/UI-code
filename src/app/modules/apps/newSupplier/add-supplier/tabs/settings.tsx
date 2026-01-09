import { FormikInput } from "@/app/components";
import { SingleSelect } from "../../../suppliers/form/utils";
import { useMemo, useState } from "react";
import { useGetCountries, useGetCurrency } from "../../../../../api/lookup/api";
import { useFormContext } from "../formContext";

const CATEGORIES = [
  {
    label: "Manufacturers",
    value: "Manufacturers",
  },
  { label: "Distributor", value: "Distributor" },
  { label: "Transportation", value: "Transportation" },
  { label: "Service Provider", value: "Service Provider" },
  { label: "Consultants", value: "Consultants" },
  { label: "SMB", value: "SMB" },
  { label: "Minority Supplier", value: "Minority Supplier" },

  {
    label: "Other",
    value: "Other",
  },
];
const TYPES = [
  {
    label: "Tier 1",
    value: "Tier 1",
  },
  {
    label: "Tier 2",
    value: "Tier 2",
  },
  {
    label: "Tier 3",
    value: "Tier 3",
  },
  {
    label: "Tier 4",
    value: "Tier 4",
  },
];

export default function Settings() {
  const [selectedFile, setSelectedFile] = useState<File | any>();
  const { activeTab, setActiveTab } = useFormContext();

  const item = "";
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

  const { data, isLoading } = useGetCountries();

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

  const handelSetting = () => {
    setActiveTab(2);
  };

  return (
    <>
      <div className="form-group mx-20 mt-10 ">
        <div className="col-11 mt-5">
          <SingleSelect
            label={
              <div className="fs-4 text-secondary-emphasis">
                Category{" "}
                <i
                  className="bi bi-exclamation-circle text-success-emphasis"
                  style={{ fontSize: "1.5rem" }}
                ></i>
              </div>
            }
            labelclass={"col-lg-3 col-md-3 col-sm-12"}
            options={CATEGORIES ?? []}
            placeholder="Select Category"
            name={"category"}
            error=""
            inpputClass={"col-lg-6 col-md-6 ml-5"}
          />
        </div>
        <div className="col-11 mt-5">
          <SingleSelect
            label={
              <div className="  fs-4 text-secondary-emphasis">
                Tier Type{" "}
                <i
                  className="bi bi-exclamation-circle text-success-emphasis"
                  style={{ fontSize: "1.5rem" }}
                ></i>
              </div>
            }
            labelclass={"col-lg-3 col-md-3 col-sm-12"}
            options={TYPES ?? []}
            placeholder="Select Tier"
            name={"tier"}
            error=""
            inpputClass={"col-lg-6 col-md-6 ml-5"}
          />
        </div>

        <div className="col-11 mt-5">
          <SingleSelect
            label={
              <div className="  fs-4 text-secondary-emphasis">
                Country/Region{" "}
                <i
                  className="bi bi-exclamation-circle text-success-emphasis"
                  style={{ fontSize: "1.5rem" }}
                ></i>
              </div>
            }
            labelclass={"col-lg-3 col-md-3 col-sm-12"}
            options={countryOptions ?? []}
            placeholder="Select country/Region"
            name={"tier"}
            error=""
            inpputClass={"col-lg-6 col-md-6 ml-5"}
          />
        </div>
        <div className="col-11 mt-5">
          <SingleSelect
            label={
              <div className="  fs-4 text-secondary-emphasis">
                Language{" "}
                <i
                  className="bi bi-exclamation-circle text-success-emphasis"
                  style={{ fontSize: "1.5rem" }}
                ></i>
              </div>
            }
            labelclass={"col-lg-3 col-md-3 col-sm-12"}
            options={Language ?? []}
            placeholder="Select Language"
            name={"defLang"}
            error=""
            inpputClass={"col-lg-6 col-md-6 ml-5"}
          />
        </div>

        <div className="col-11 mt-5">
          <SingleSelect
            label={
              <div className="  fs-4 text-secondary-emphasis">
                Currency{" "}
                <i
                  className="bi bi-exclamation-circle text-success-emphasis"
                  style={{ fontSize: "1.5rem" }}
                ></i>
              </div>
            }
            labelclass={"col-lg-3 col-md-3 col-sm-12"}
            options={currencies ?? []}
            placeholder="Select currency"
            name={"defCurrency"}
            error=""
            inpputClass={"col-lg-6 col-md-6 ml-5"}
          />
        </div>

        <div className=" col-11 mt-5">
          <FormikInput
            type="number"
            name="esgScore"
            label={
              <div className="  fs-4 text-secondary-emphasis">
                ESG Score{" "}
                <i
                  className="bi bi-exclamation-circle text-success-emphasis"
                  style={{ fontSize: "1.5rem" }}
                ></i>
              </div>
            }
            labelClassName=" col-sm-12 col-lg-3 col-md-3"
            containerClassName={"row d-flex align-items-center flex-wrap "}
            inputContainer={"col-11 col-md-6 col-lg-6"}
          />
        </div>

        <div className=" col-11 mt-5">
          <FormikInput
            type="text"
            name="badge"
            label={
              <div className="  fs-4 text-secondary-emphasis">
                Badge{" "}
                <i
                  className="bi bi-exclamation-circle text-success-emphasis"
                  style={{ fontSize: "1.5rem" }}
                ></i>
              </div>
            }
            labelClassName=" col-sm-12 col-lg-3 col-md-3"
            containerClassName={"row d-flex align-items-center flex-wrap"}
            inputContainer={"col-12 col-md-6 col-lg-6"}
          />
        </div>
        <div className=" col-11 mt-5">
          <FormikInput
            type="number"
            name="uidType"
            label={
              <div className="  fs-4 text-secondary-emphasis">
                UID Type{" "}
                <i
                  className="bi bi-exclamation-circle text-success-emphasis"
                  style={{ fontSize: "1.5rem" }}
                ></i>
              </div>
            }
            labelClassName=" col-sm-12 col-lg-3 col-md-3"
            containerClassName={"row d-flex align-items-center flex-wrap"}
            inputContainer={"col-11 col-md-6 col-lg-6"}
          />
        </div>
        <div className=" col-11 mt-5">
          <FormikInput
            type="number"
            name="uidValue"
            label={
              <div className="  fs-4 text-secondary-emphasis">
                UID Value{" "}
                <i
                  className="bi bi-exclamation-circle text-success-emphasis"
                  style={{ fontSize: "1.5rem" }}
                ></i>
              </div>
            }
            labelClassName=" col-sm-12 col-lg-3 col-md-3"
            containerClassName={"row d-flex align-items-center flex-wrap"}
            inputContainer={"col-11 col-md-6 col-lg-6"}
          />
        </div>
        <div className=" d-flex  justify-content-end   gap-20 p-15 m-10">
          <button
            type="button"
            className="btn btn-primary btn-lg px-10"
            onClick={() => window.history.back()}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary btn-lg px-10 "
            onClick={handelSetting}
          >
            {activeTab == 6 ? "Submit" : "Next"}
          </button>
        </div>
      </div>
    </>
  );
}
