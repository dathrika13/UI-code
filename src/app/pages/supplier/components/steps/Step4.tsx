import { useFormikContext } from "formik";
import { TemplateCard } from "../Template";
import get from "lodash.get";
import { useEffect, useMemo, useState } from "react";

export const Step4 = () => {
  const { values } = useFormikContext();

  const [data, setData] = useState<any[]>([]);

  useEffect(() => {
    fetch("/json/suppliers.json")
      .then((res) => {
        return res.json();
      })
      .then((data) => {
        setData(data);
      });
  }, []);

  const item = {
    id: "11231",
    title: "Gas & Oil Supplier Self Assessment Template",
    subTitle: "Description about this template",
    tags: ["oil", "supplier", "gas", "vender"],
  };

  const selectedSuppliers: string[] = get(values, "supplier", []);
  const suppliers = useMemo(() => {
    return data.filter((item) => selectedSuppliers.includes(item.key));
  }, [data, selectedSuppliers]);

  const [itemsToShow] = useState(4);

  return (
    <div className="w-100 mt-n20">
      <TemplateCard {...item} isPreview={true} />
      {suppliers.map((supplier, index) => {
        return (
          index < itemsToShow && (
            <div key={index} className="card mt-4 shadow rounded p-6">
              <div className="d-flex justify-content-between">
                <div className="p-3 bg-gray-200 rounded">
                  <img
                    src={supplier.logo}
                    alt="Logo"
                    className="w-100px rounded-circle"
                  />
                </div>
                <div className="ms-8">
                  <p className="fs-3 fw-bold mb-2">{supplier.title}</p>
                  <span className="text-muted">{supplier.subTitle}</span>
                  <div className="border border-dashed rounded mt-8 mw-75 py-1 px-4 d-flex align-items-center flex-column">
                    <p className="fw-bold mb-1">{supplier.dueDate}</p>
                    <span className="text-muted">Supplier since</span>
                  </div>
                </div>
                <div className="border ms-auto p-4 w-40 border-dashed rounded ">
                  <span className="fw-bold fs-4">Address</span>
                  <div className="mt-1 text-gray-600">
                    <p className="m-0">Ap #285-7193 Ullamcorper Avenue</p>
                    <p className="m-0">Amesbury HI 93373</p>
                    <p className="m-0">United States</p>
                  </div>
                </div>
              </div>
            </div>
          )
        );
      })}
      <div className="card shadow mt-4 rounded p-6">
        <h3>Assessment Settings</h3>
        <div className="mt-2">
          <p className="fw-bold fs-4 mb-0">Name</p>
          <p className="text-muted fw-bold">
            {get(values, "firstName", "")} {get(values, "lastName", "")}
          </p>
        </div>
        <div>
          <p className="fw-bold fs-4 mb-0">Primary Email</p>
          <p className="text-muted fw-bold">
            {get(values, "primaryEmail", "")}{" "}
          </p>
        </div>
        <div>
          <p className="fw-bold fs-4 mb-0">Phone Number</p>
          <p className="text-muted fw-bold">
            {get(values, "phoneNumber", "NA")}{" "}
          </p>
        </div>
        <div>
          <p className="fw-bold fs-4 mb-0">Communication</p>
          <p className="text-muted fw-bold">
            {get(values, "communication", []).join(", ")}{" "}
          </p>
        </div>
        <div>
          <p className="fw-bold fs-4 mb-0">Due date</p>
          <p className="text-muted fw-bold">
            {get(values, "dueDate", new Date()).toString()}{" "}
          </p>
        </div>
      </div>
    </div>
  );
};
