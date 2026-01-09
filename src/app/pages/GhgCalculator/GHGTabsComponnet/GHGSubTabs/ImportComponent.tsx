import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Button,
  ButtonGroup,
  Dropdown,
  OverlayTrigger,
  Tooltip,
} from "react-bootstrap";
import toast from "react-hot-toast";
import { FormattedMessage, useIntl } from "react-intl";
import "../../../../../../public/buttonStyles.css";
import { useNavigate } from "react-router-dom";
import { CiImport } from "react-icons/ci";
import importIcon from "../../../../../../assets/Import 1.svg";

interface Props {
  sampleFun: (value: string) => void;
}

export const ImportComponent = ({
  sampleFunxlsx,
  sampleFun,
  calservice,
  calId,
  categotyName,
  genericScope,
}) => {
  const intl = useIntl();

  const importRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>();
  // const { data: NnotificationsTypes, isLoading: NotificationTypesLoading } =
  //   useGetNotificationTypes();
  const navigate = useNavigate();
  //
  const [showDropdown, setShowDropdown] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  const onImport = useCallback(() => {
    importRef.current?.click();
  }, []);

  // const sampleFun = () => {
  //   console.log("Hi sample file")
  //   // window.open("./sample/usermanagement.csv");
  // };

  return (
    <>
      <div
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className="d-flex"
      >
        <input
          type="file"
          name="importFile"
          ref={importRef}
          className="d-none"
          accept=".csv,.pdf"
          multiple={false}
          onChange={(event) => {
            const files = event.target.files;
            if (!files || files.length === 0) {
              toast.error(
                intl.formatMessage({ id: "Please select any file." }),
              );
              return;
            }
            const file = files.item(0);
            setSelectedFile(file);
          }}
        />

        {/* button with icon for hovering */}
        {/* <OverlayTrigger
          placement="bottom"
          overlay={<Tooltip id="NotificationListImportTooltip">Import</Tooltip>}
        > */}
        {/* <div className="global-button px-3 import-export-button-drop import-export-button mb-0">
            <img
              src={importIconsWhite}
              alt="Import Icon"
              style={{ height: "29px" }}
            />
          </div> */}
        {/* </OverlayTrigger> */}
        {/* <CiImport
          className="text-primary mx-3 mb-3"
          onClick={() => {
            navigate("/setup/import-export/process?type=import", {
              state: {
                resourceId: calId,
                service: calservice,
                checkingForNavigation: "true",
                categotyNameService: categotyName,
                resource: calservice,
                path: window.location.hash,
                title: "Calculators",
                genericScope: genericScope,
              },
            });
          }}
          style={{ fontSize: 30 }}
        /> */}

        <div
          className="d-flex align-items-center p-1 mx-1 px-3 mb-2 border border-dark gap-2 cursor-pointer"
          style={{ borderRadius: "3px" }}
          onClick={() => {
            navigate("/setup/import-export/process?type=import", {
              state: {
                resourceId: calId,
                service: calservice,
                checkingForNavigation: "true",
                categotyNameService: categotyName,
                resource: calservice,
                path: window.location.hash,
                title: "Calculators",
                genericScope: genericScope,
              },
            });
          }}
        >
          <img src={importIcon} alt="" height={23} />
          <p className="m-0 text-dark  py-2 px-2 ">
            {intl.formatMessage({ id: "IMPORT" })}
          </p>
        </div>

        {/* <Dropdown
          as={ButtonGroup}
          show={showDropdown}
          onMouseEnter={() => setShowDropdown(true)}
          onMouseLeave={() => setShowDropdown(false)}
        >
          <div className="global-button px-3 import-export-button-drop import-export-button mb-0">
            <CiImport
              className="text-primary mx-3"
              onClick={() => {
                navigate("/setup/import-export/process?type=import", {
                  state: {
                    resourceId: calId,
                    service: calservice,
                    checkingForNavigation: "true",
                    categotyNameService: categotyName,
                    resource: calservice,
                    path: window.location.hash,
                    title: "Calculators",
                    genericScope: genericScope,
                  },
                });
              }}
              style={{ fontSize: 30 }}
            />
          </div>

          <Dropdown.Toggle
            style={{
              // backgroundColor: "#67ADFF",
              // opacity: "70%",
              // height: "49px",
              borderTopRightRadius: "8px ",
              borderBottomRightRadius: "8px",
              width: "24px",
            }}
            id="dropdown-custom-2"
            className="drop-down p-2"
          />

          <Dropdown.Menu
            className="super-colors"
            style={{ width: "150px", height: "100px" }}
          >
            <Dropdown.Item onClick={sampleFun} eventKey="1">
              Sample CSV file
            </Dropdown.Item>
            <Dropdown.Item
              eventKey="2"
              onClick={() => {
                navigate("/setup/import-export/process?type=import", {
                  state: {
                    resourceId: calId,
                    service: calservice,
                    checkingForNavigation: "true",
                    categotyNameService: categotyName,
                    resource: calservice,
                    path: window.location.hash,
                    title: "Calculators",
                    genericScope: genericScope,
                  },
                });
              }}
            >
              <FormattedMessage id="Import" />
            </Dropdown.Item>
          </Dropdown.Menu>
        </Dropdown> */}
      </div>
    </>
  );
};
