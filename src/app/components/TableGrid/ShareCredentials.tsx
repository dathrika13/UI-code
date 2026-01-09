import React, { useState } from "react";
import { ShareProps } from "./types";
import share from "/share.svg";
import { FaShareFromSquare } from "react-icons/fa6";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import { useIntl } from "react-intl";

export const ShareCredGridComponent = (props: ShareProps): JSX.Element => {
  const { numberOfSelectedData, onShare } = props;
  const [isHovered, setIsHovered] = useState(false);
  const intl = useIntl();

  return (
    <div className="d-flex justify-content-end align-items-center">
      <OverlayTrigger
        placement="bottom"
        overlay={
          <Tooltip id="ShareCredTooltip">
            {intl.formatMessage({ id: "Share All" })}
          </Tooltip>
        }
      >
        <div
          className="global-button import-export-button mx-1 position-relative"
          onClick={() => onShare()}
        >
          <span className=" badge position-absolute top-0 start-100 translate-middle p-2 bg-warning border border-light ">
            {numberOfSelectedData}
          </span>
          <img
            src={share}
            alt="Share Icon"
            style={{ height: 23, marginRight: 10 }}
          />
        </div>
      </OverlayTrigger>
    </div>
  );
};
