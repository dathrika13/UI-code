import { Link } from "react-router-dom";

const data = [
  {
    title: "GHG Calculator for  Scope 1, Scope 2, and Scope 3 emissions",
    status: "Active",
    created: "11/10/22",
  },
  {
    title: "EPA - Air Quality Index (AQI) Calculator:",
    status: "Active",
    created: "11/10/22",
  },
  {
    title: "Water Footprint Calculators	",
    status: "Active",
    created: "11/10/22",
  },
  {
    title: "Waste Reduction Model (WARM)	",
    status: "Active",
    created: "10/13/23",
  },
  {
    title: "Agricultural Emissions Calculators	",
    status: "Active",
    created: "10/13/23",
    link: "/setup/survey/123",
  },
  {
    title: "ESG Score Calculator	",
    status: "Active",
    created: "10/01/24",
    link: "/esg-score-calculator",
  },
];

const CalculatorList = () => {
  return (
    <div className="col-xl-12">
      <div className="card card-flush h-md-100">
        <div className="card-header pt-7">
          <h3 className="card-title align-items-start flex-column">
            <span className="card-label fw-bold text-gray-800">Calculator</span>
            <span className="text-gray-400 mt-1 fw-semibold fs-6">
              Updated 37 minutes ago
            </span>
          </h3>
        </div>
        <div className="card-body pt-6">
          <div className="table-responsive">
            <table className="table table-row-dashed align-middle gs-0 gy-3 my-0">
              <thead>
                <tr className="fs-7 fw-bold text-gray-400 border-bottom-0">
                  <th className="p-0 pb-3 min-w-175px text-start">TITLE</th>
                  {/* <th className="p-0 pb-3 min-w-100px text-end">PROGRESS</th> */}
                  <th className="p-0 pb-3 min-w-100px text-end pe-12">
                    STATUS
                  </th>
                  <th className="p-0 pb-3 min-w-100px text-end">CREATED</th>
                  <th className="p-0 pb-3 w-100px text-end">VIEW</th>
                </tr>
              </thead>
              <tbody>
                {data?.map((data) => {
                  return (
                    <tr>
                      <td>
                        <div className="d-flex align-items-center">
                          <p className="fw-bold">{data.title}</p>
                        </div>
                      </td>
                      <td className="text-end">
                        <span className="badge py-3 px-4 fs-7 badge-light-primary">
                          {data.status}
                        </span>
                      </td>
                      <td className="text-end">
                        <p className="fw-bold text-gray-800 fs-6">
                          {data.created}
                        </p>
                      </td>
                      <td className="text-end">
                        <Link
                          to={data?.link ?? ""}
                          className="btn btn-sm btn-icon btn-bg-light btn-active-color-primary w-30px h-30px"
                        >
                          <i className="ki-duotone ki-black-right fs-2 text-gray-500"></i>
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalculatorList;
