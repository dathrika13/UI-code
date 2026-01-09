import { ReminderProps } from "./types";
import ReminderIcon from "/Reminder.svg";
import { useState } from "react";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import { useIntl } from "react-intl";

export const ReminderGridComponent = (props: ReminderProps): JSX.Element => {
  const intl = useIntl();

  const { numberOfSelectedData, onRemminder } = props;
  const [isHovered, setIsHovered] = useState(false);
  return (
    <div className="d-flex justify-content-end align-items-center">
      <OverlayTrigger
        placement="bottom"
        overlay={
          <Tooltip id="RemainderAllTooltip">
            {intl.formatMessage({ id: "Reminder All" })}
          </Tooltip>
        }
      >
        <button
          className="btn btn-light-warning global-button import-export-button mx-1 position-relative"
          style={{ backgroundColor: "#FFD333", color: "white" }}
          onClick={() => onRemminder()}
        >
          <span className=" badge position-absolute top-0 start-100 translate-middle p-2 bg-warning border border-light">
            {numberOfSelectedData}
          </span>
          <img
            src={ReminderIcon}
            alt="Reminder Icon"
            style={{ height: 23, marginRight: 10 }}
          />
        </button>
      </OverlayTrigger>
    </div>
  );
};
