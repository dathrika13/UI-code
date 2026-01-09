import React from "react";
import "../GHGTabsComponnet.scss";
import { useIntl } from "react-intl";

interface Props {
  onChange: (value: string) => void;
  selectedInterval?: string;
}

const PeriodDropDown: React.FC<Props> = ({ onChange, selectedInterval }) => {
  const intl = useIntl();

  return (
    <select
      className="mx-1 btn btn-light action-button py-5 form-select-sm px-0"
      value={selectedInterval}
      onChange={(e) => onChange(e.target.value)}
    >
      <option className="dropdown-item" value="Custom">
        {intl.formatMessage({ id: "Custom" })}
      </option>
      <option className="dropdown-item" value="Daily">
        {intl.formatMessage({ id: "Daily" })}
      </option>
      <option className="dropdown-item" value="Weekly">
        {intl.formatMessage({ id: "Weekly" })}
      </option>
      <option className="dropdown-item" value="Monthly">
        {intl.formatMessage({ id: "Monthly" })}
      </option>
      <option className="dropdown-item" value="Quarterly">
        {intl.formatMessage({ id: "Quarterly" })}
      </option>
      <option className="dropdown-item" value="Yearly">
        {intl.formatMessage({ id: "Yearly" })}
      </option>
    </select>
  );
};

export default PeriodDropDown;
