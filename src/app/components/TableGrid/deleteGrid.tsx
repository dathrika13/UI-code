import { DeleteProps } from "./types";
import DeleteIcon from "/Delete.svg";
import { useState } from "react";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import { useIntl } from "react-intl";
import share from "/share.svg";

export const DeleteGridComponent = (props: DeleteProps): JSX.Element => {
  const intl = useIntl();
  const { numberOfSelectedData, onDelete } = props;
  const [isHovered, setIsHovered] = useState(false);
  return (
    <div className="d-flex justify-content-end align-items-center">
      <OverlayTrigger
        placement="bottom"
        overlay={
          <Tooltip id="BulkDeleteTooltip">
            {" "}
            {intl.formatMessage({ id: "Delete All" })}
          </Tooltip>
        }
      >
        <button
          // type="button"
          className="btn btn-light-danger global-button import-export-button mx-1 position-relative"
          // className="btn btn-sm mx-1 btn btn-light-danger  btn-sm position-relative "
          style={{ backgroundColor: "#F5707D", color: "white" }}
          onClick={() => onDelete()}
        >
          <span className=" badge position-absolute top-0 start-100 translate-middle p-2 bg-warning border border-light">
            {numberOfSelectedData}
          </span>
          <img
            src={DeleteIcon}
            alt="Trash Icon"
            style={{ height: 23, marginRight: 10 }}
          />
        </button>
      </OverlayTrigger>
    </div>
  );
};

export const NewAssessmentComponent = (props: any): JSX.Element => {
  const intl = useIntl();

  const url = window?.location?.hash;

  const { numberOfSelectedData, onNewAssessment } = props;

  const [isHovered, setIsHovered] = useState(false);

  return (
    <div className="d-flex justify-content-end align-items-center">
      <OverlayTrigger
        placement="bottom"
        overlay={
          <Tooltip id="BulkDeleteTooltip">
            {" "}
            {intl.formatMessage({
              id: url === "#/tenant/suppliers" ? "New Assessment" : "Assign",
            })}
          </Tooltip>
        }
      >
        <div>
          {(window?.location?.hash === "#/tenant/suppliers" ||
            url?.split("?")[1]?.split("=")[0] === "supplierId") && (
            <>
              <button
                // type="button"
                className={`btn btn-${url === "#/tenant/suppliers" ? "primary" : "danger"} global-button import-export-button mx-1 position-relative`}
                // className="btn btn-sm mx-1 btn btn-light-danger  btn-sm position-relative "
                onClick={() => onNewAssessment()}
              >
                <span className=" badge position-absolute top-0 start-100 translate-middle p-2 bg-warning border border-light">
                  {numberOfSelectedData}
                </span>
                {url === "#/tenant/suppliers" ? (
                  <img
                    src={share}
                    alt="Share Icon"
                    style={{ height: 23, marginRight: 10 }}
                  />
                ) : (
                  "Assign"
                )}
              </button>
            </>
          )}
        </div>
      </OverlayTrigger>
    </div>
  );
};
