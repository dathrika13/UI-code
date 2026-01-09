import { ErrorMessage } from "formik";
import { SupplierCard } from "../Supplier";
import { KTIcon } from "../../../../../_metronic/helpers";
import clsx from "clsx";
import { useEffect, useState } from "react";

export const Step2 = () => {
  const [type, setType] = useState<"grid" | "list">("list");

  const [data, setData] = useState([]);

  useEffect(() => {
    fetch("/json/suppliers.json")
      .then((res) => {
        return res.json();
      })
      .then((data) => {
        setData(data);
      });
  }, []);

  return (
    <div className="w-100">
      <div className="d-flex mt-n10">
        <input
          type="text"
          className="form-control"
          placeholder="Search by Supplier Name"
        />
        <button className="btn btn-outline ms-2" type="button">
          Search
        </button>
        <div className="d-flex bg-white border rounded px-2 align-items-center ms-15">
          <button
            className={clsx("btn btn-sm p-2", {
              "shadow bg-white": type === "grid",
            })}
            onClick={() => setType("grid")}
          >
            <KTIcon iconName="category" />
          </button>
          <button
            className={clsx("btn btn-sm p-2", {
              "shadow bg-white": type === "list",
            })}
            onClick={() => setType("list")}
          >
            <KTIcon iconName="row-horizontal" />
          </button>
        </div>
      </div>
      <div className="row">
        {data?.map((item, index) => (
          <SupplierCard view={type} key={index} data={item} />
        ))}
      </div>
      <ErrorMessage
        name="supplier"
        className="text-danger"
        render={(error) => {
          return <p className="text-danger mt-4 fs-4">{error}</p>;
        }}
      />
    </div>
  );
};
