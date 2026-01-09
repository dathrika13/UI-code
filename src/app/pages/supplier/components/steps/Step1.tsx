import { ErrorMessage } from "formik";
import { TemplateCard } from "../Template";

export const Step1 = () => {
  const data = [
    {
      id: "1",
      title: "Carbon emissions and greenhouse gas reduction strategies",
      subTitle: "Description about this template",
      tags: ["oil", "supplier", "gas", "vender"],
    },
    {
      id: "2",
      title: "Energy efficiency and renewable energy use",
      subTitle: "Description about this template",
      tags: ["oil", "supplier", "gas", "vender"],
    },
    {
      id: "3",
      title: "Waste reduction and recycling programs",
      subTitle: "Description about this template",
      tags: ["oil", "supplier", "gas", "vender"],
    },
    {
      id: "4",
      title: "Water management and conservation",
      subTitle: "Description about this template",
      tags: ["oil", "supplier", "gas", "vender"],
    },
  ];

  return (
    <div className="w-100" role="button">
      <div className="d-flex">
        <input type="text" className="form-control" placeholder="Search" />
        <button className="btn btn-outline ms-2" type="button">
          Search
        </button>
      </div>
      <div className="row mt-4">
        {data?.map((item, index) => <TemplateCard {...item} key={index} />)}
      </div>
      <ErrorMessage
        name="template"
        className="text-danger"
        render={(error) => {
          return <p className="text-danger mt-4 fs-4">{error}</p>;
        }}
      />
    </div>
  );
};
