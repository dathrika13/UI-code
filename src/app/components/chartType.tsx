import { FaChartBar } from "react-icons/fa";
import { useEffect, useState } from "react";
import { useIntl } from "react-intl";
import barGraphIcon from "../../../assets/BarGraphIcon.svg";

const ChartType = ({
  setShowshowTypeChart,
}: {
  setShowshowTypeChart?: any;
}) => {
  const intl = useIntl();
  const [showDropdown, setShowDropdown] = useState(false);

  const selectChart = (item: string) => {
    setShowshowTypeChart(item);
    setShowDropdown(false);
  };

  return (
    <div
      className="container align-items-center "
      style={{ marginLeft: "-6px" }}
    >
      <div
        className="d-inline-block   menu-sub-dropdown form-select-solid "
        onMouseEnter={() => setShowDropdown(true)}
        onMouseLeave={() => setShowDropdown(false)}
        // onClick={openDropDown}
      >
        <div
          className="rounded possition-relative "
          style={Object.assign({
            zIndex: "-10",
          })}
        >
          <img src={barGraphIcon} alt="" height={32} style={{ opacity: 1 }} />
        </div>

        {showDropdown && (
          <div
            className="  position-absolute bg-white border rounded shadow p-2  mt-5"
            style={{ top: "30px", right: "0", zIndex: "1000" }}
          >
            <ul
              className="list-unstyled m-0 bg-white text-center "
              style={{ width: "100px" }}
            >
              <li
                className="p-1 hover-bg fs-6 typechart "
                onClick={() => selectChart("bar")}
              >
                {intl.formatMessage({ id: "Bar Chart" })}
              </li>
              <li
                className="p-1 hover-bg fs-6 typechart "
                onClick={() => selectChart("line")}
              >
                {intl.formatMessage({ id: "Line Chart" })}
              </li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};
export default ChartType;
