import clsx from "clsx";
import React, { CSSProperties, forwardRef, useState } from "react";
import { Button, OverlayTrigger, Tooltip } from "react-bootstrap";
import { RiDragMoveFill } from "react-icons/ri";
import DropAndDragIcon from "../../../../../assets/DragAndDrop.svg";
import { useIntl } from "react-intl";
interface Props {
  title: string;
  subtitle?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  subTitleStyle?: string;
  showMenu?: boolean;
  onMenuClick?: () => void;
  containerStyle?: CSSProperties;
  innerClass?: string;
  id?: string;
  onDragStart?: (event: React.DragEvent<HTMLDivElement>) => void;
  onDragEnd?: (event: React.DragEvent<HTMLDivElement>) => void;
  isDragging?: boolean;
  showDrag?: boolean;
  menu?: React.ReactNode;
  selectChart?: React.ReactNode;
  dualList?: React.ReactNode;
  locationFilter?: React.ReactNode;
}

export const DashboardCard = forwardRef<HTMLDivElement, Props>(
  (
    {
      title,
      subtitle,
      children,
      className,
      subTitleStyle,
      showMenu = false,
      onMenuClick,
      containerStyle,
      innerClass,
      id,
      onDragStart,
      isDragging,
      onDragEnd,
      showDrag,
      menu,
      selectChart,
      dualList,
      locationFilter,
    },
    ref,
  ) => {
    const intl = useIntl();
    const [draggable, setDraggable] = useState(false);

    return (
      <div
        className={clsx(
          "mh-500px my-6 position-relative ",
          className ?? "col-12 col-md-6 min-h-400px",
        )}
        ref={ref}
        id={id}
        draggable={draggable}
        onDrag={(event) => {
          if (!draggable) {
            return;
          }
          event.dataTransfer.effectAllowed = "move";
          event.dataTransfer.setData("text/plain", id ?? "");
          event.dataTransfer.dropEffect = "move";
          onDragStart?.(event);
        }}
        onDragStart={(event) => {
          event.dataTransfer.effectAllowed = "move";
          event.dataTransfer.setData("text/plain", id ?? "");
        }}
        onDragEnd={(event) => {
          onDragEnd?.(event);
        }}
      >
        <div
          style={containerStyle}
          className="mx-1 border p-4 h-100 rounded card"
        >
          <div className="d-flex justify-content-between align-items-center flex-sm-column flex-lg-row">
            <p
              className={clsx(
                ` fs-4 fw-bold  ${title === "CEO's Pledge for 2030" && "text-white"}`,
                { "mb-1": !!subtitle },
              )}
            >
              {title}
            </p>
            <div className="d-flex align-items-center">
              {showMenu && !!menu && menu}
              {dualList}
              {showDrag && (
                <>
                  {selectChart}
                  {/* <div
                    onMouseDown={() => setDraggable(true)}
                    onMouseUp={() => setDraggable(true)}
                    onMouseEnter={() => setDraggable(true)}
                    className="cursor-pointer p-1 rounded "
                   
                    id="ib"
                    title={intl.formatMessage({ id: "Drag & Drop" })}
                  >
                    <img
                      src={DropAndDragIcon}
                      style={{ width: "32px", height: "32.5px" }}
                      alt="Refresh Icon"
                    />
                  </div> */}
                  <OverlayTrigger
                    placement="top"
                    overlay={
                      <Tooltip id="drag-drop-tooltip">
                        {intl.formatMessage({ id: "Drag & Drop" })}
                      </Tooltip>
                    }
                  >
                    <div
                      onMouseDown={() => setDraggable(true)}
                      onMouseUp={() => setDraggable(true)}
                      onMouseEnter={() => setDraggable(true)}
                      // onMouseLeave={() => setDraggable(false)}
                      className="cursor-pointer p-1 rounded"
                      // style={{
                      //   color: "rgb(161, 165, 183)",
                      //   background: "rgb(240, 246, 255)",
                      // }}
                      id="ib"
                    >
                      <img
                        src={DropAndDragIcon}
                        style={{ width: "32px", height: "32.5px" }}
                        alt="Refresh Icon"
                      />
                    </div>
                  </OverlayTrigger>
                </>
              )}
              {locationFilter && locationFilter}
            </div>
          </div>
          {subtitle &&
            (typeof subtitle === "string" ? (
              <p className={clsx("fs-5 m-0", subTitleStyle)}>{subtitle}</p>
            ) : (
              subtitle
            ))}
          <div
            className={clsx(
              "overflow-y-auto overflow-x-hidden py-4 h-100",
              innerClass,
              "mh-400px",
            )}
          >
            {children}
          </div>
        </div>
        {isDragging && (
          <div
            className="position-absolute z-3 opacity-50 h-100 w-100 top-0"
            data-id={id}
          />
        )}
      </div>
    );
  },
);
