import { useParser } from "@/app/hooks/useCSVParser";
import { useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import Select from "react-select";

import { Button, Modal, OverlayTrigger, Tooltip } from "react-bootstrap";
import { useCreateTemplate } from "@/app/api/importwizard/templates";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/app/modules/auth";
import { TiDelete } from "react-icons/ti";
import chunk from "lodash/chunk";
import { FormattedMessage, useIntl } from "react-intl";
import {
  IoIosClose,
  IoIosInformationCircleOutline,
  IoMdArrowRoundBack,
} from "react-icons/io";
import { IoCloseCircle } from "react-icons/io5";
import { AiFillLike } from "react-icons/ai";
import exclamationMark from "../../../../../assets/information.png";
interface IProps<T> {
  onTemplateSelect: any;
  setFiles: any;
  selectedTemplate?: Record<string, string> | null;
  file?: File;
  previousStep: Function;
  fields: string[];
  onSave: (template: Record<string, string>, data: T[]) => void;
}

export const ShowTemplatePreview = <T extends Record<string, any>>({
  onTemplateSelect,
  setFiles,
  file,
  selectedTemplate,
  previousStep,
  fields,
  onSave,
}: IProps<T>) => {
  const { state } = useLocation() as {
    state: { resource: string; resourceId: number; categoryName?: string };
  };
  const { currentUser, setIsloader } = useAuth();
  const [showModal, setShowModal] = useState(false);
  const [keyData, setKeyData] = useState<string>("");
  const [showInfo, setShowInfo] = useState<boolean>(false);
  const [showValidation, setShowValidation] = useState(true);

  const intl = useIntl();
  const { mutateAsync } = useCreateTemplate();
  const navigate = useNavigate();

  const { parseCSV, parsedData, meta, invalidCSV, headers } = useParser<T>();

  const handleCloseModal = () => {
    setShowModal(false);
  };

  const [template, setTemplate] = useState({});
  useEffect(() => {
    if (!selectedTemplate) {
      return;
    }
    setTemplate(selectedTemplate);
  }, [selectedTemplate]);

  useEffect(() => {
    if (!meta || !meta.fields) {
      return;
    }
    if (!!selectedTemplate) {
      return;
    }

    const zipObject = {};
    if (!meta?.fields?.includes("co2_emissions")) {
      fields?.includes("co2_emissions") &&
        fields.splice(fields.indexOf("co2_emissions"), 1);
    }
    if (!meta?.fields?.includes("co2_equivalent")) {
      fields?.includes("co2_equivalent") &&
        fields.splice(fields.indexOf("co2_equivalent"), 1);
    }
    if (!meta?.fields?.includes("n2o_emissions")) {
      fields?.includes("n2o_emissions") &&
        fields.splice(fields.indexOf("n2o_emissions"), 1);
    }
    if (!meta?.fields?.includes("ch4_emissions")) {
      fields?.includes("ch4_emissions") &&
        fields.splice(fields.indexOf("ch4_emissions"), 1);
    }

    fields.forEach((field, index) => {
      if (index >= meta.fields.length) {
        return;
      }
      zipObject[field] = meta.fields[index];
    });
    setTemplate(zipObject);
  }, [fields, meta, selectedTemplate]);

  const formRef = useRef<HTMLFormElement | null>(null);

  useEffect(() => {
    if (!invalidCSV) {
      return;
    }

    if (!!file && invalidCSV) {
      previousStep();
    }
  }, [file, invalidCSV, previousStep]);

  const processFile = useCallback(() => {
    if (!file) {
      return;
    }

    parseCSV(file, fields);
  }, [file, parseCSV, fields]);

  useEffect(() => {
    processFile();
  }, [processFile]);

  const compareTemplate = useCallback(() => {
    let changed = false;
    if (!selectedTemplate) {
      return true;
    }
    Object.keys(template).forEach((key) => {
      if (selectedTemplate[key] !== template[key]) {
        changed = true;
      }
    });

    return changed;
  }, [selectedTemplate, template]);

  const onDeleteKey = useCallback(
    (key: string) => {
      const newTemplate = { ...template };
      delete newTemplate[key];

      setTemplate(newTemplate);
      setShowModal(false);
    },
    [template],
  );

  const onSaveTemplate = useCallback(async () => {
    setIsloader(true);
    // if (meta && fields.length > meta?.fields?.length) {
    //   toast.error("Please Remove extra column from your file ");
    //   return;
    // }
    if (!currentUser) {
      return;
    }

    if (!formRef.current) {
      return;
    }
    const formData = new FormData(formRef.current as HTMLFormElement);
    const chunkValues = chunk(Array.from(formData.values()), 2);
    const chunkToTemplate = {};
    chunkValues.forEach((chunk) => {
      chunkToTemplate[chunk[0] as string] = chunk[1];
    });
    setTemplate(chunkToTemplate);
    const isChanged = compareTemplate();

    if (isChanged) {
      await mutateAsync({
        templateData: chunkToTemplate,
        setupId: state.resourceId,
        tenantId: currentUser?.tenantId,
        userId: currentUser?.userId,
        calculatorName: state?.resource,
        categoryName: state?.categoryName,
      });
    }

    onSave(chunkToTemplate, parsedData);
    setIsloader(false);
  }, [
    currentUser,
    compareTemplate,
    onSave,
    parsedData,
    mutateAsync,
    state.resourceId,
    state?.resource,
    state?.categoryName,
  ]);

  if (!file && !selectedTemplate && showValidation) {
    toast.error(intl.formatMessage({ id: "Invalid Details" }));
    previousStep();
    return null;
  }

  const onDeleteKeyData = (key) => {
    setShowModal(true);
    setKeyData(key);
  };

  return (
    <div className="card mx-auto p-10 min-h-300px w-75">
      <div className="d-flex justify-content-between">
        <div className="d-flex align-items-center justify-content-center ">
          <div
            className="d-flex align-items-center justify-content-center"
            style={{
              cursor: "pointer",
              backgroundColor: "#EBEBEB",
              borderRadius: "50%",
              width: "30px",
              height: "30px",
              marginRight: "6px",
            }}
            onClick={() => navigate(-1)}
          >
            <IoMdArrowRoundBack
              className="fs-1 mt-1"
              style={{
                fontSize: "1.5rem",
                color: "#59636E",
              }}
            />
          </div>
          <h3 className="m-0">
            {intl.formatMessage({ id: "Choose Key Mapping" })}
          </h3>
        </div>
        <div className="d-flex justify-content-center">
          {showInfo && (
            <div className="px-5 py-3 bg-white border shadow-sm rounded d-flex align-items-center gap-5  ">
              <img src={exclamationMark} alt="Exclamation mark" height={29} />
              <div>
                <h4>
                  {intl.formatMessage({
                    id: "Map the columns from your CSV file to the system fields below.",
                  })}
                </h4>
                <p className="m-0 text-muted">
                  {intl.formatMessage({
                    id: "Ensure each column is correctly matched to import your data accurately",
                  })}
                </p>
              </div>
            </div>
          )}
          {showInfo ? (
            <>
              <IoCloseCircle
                className="fs-1 cursor-pointer font-weight-bold text-secondary"
                onClick={() => setShowInfo(false)}
              />
            </>
          ) : (
            <IoIosInformationCircleOutline
              onClick={() => setShowInfo(true)}
              className="fs-1 font-weight-bold cursor-pointer"
            />
          )}
        </div>
      </div>

      <form
        ref={formRef}
        onSubmit={(e) => {
          e.preventDefault();
          return;
        }}
      >
        <div className="mt-6">
          <div className="d-flex flex-column justify-content-start">
            <div className="d-flex  w-50 mx-auto">
              <p className="mx-auto fw-bold fs-4 text-center">
                {intl.formatMessage({ id: "CSV Fields" })}
              </p>
              <p className="mx-auto fw-bold fs-4 text-center">
                {intl.formatMessage({ id: "Server Fields" })}
              </p>
            </div>
            {Object.entries(template ?? {}).map(([key, value]) => {
              return (
                <div
                  key={`${key}-${value}-container`}
                  className="d-flex mx-auto align-items-center"
                >
                  {/* <Select
                    className="w-200px my-2 mx-4"
                    isSearchable
                    name="keyField"
                    options={(fields ?? []).map((option) => {
                      return { label: option, value: option };
                    })}
                    defaultValue={{ label: key, value: key }}
                    // isDisabled={true}
                  /> */}

                  {/* CSV Fields */}
                  {/* ------------------------------------------------------- */}
                  <Select
                    className="w-200px my-2 mx-4"
                    isSearchable
                    name="valueField"
                    options={(meta?.fields ?? [])
                      .map((option, index) => ({ option, index })) // Keep track of the original index
                      .filter(({ option }) => option !== "sourceId") // Remove "sourceId"
                      .map(({ option, index }) => ({
                        label: headers[index] || option, // Fallback to option if headers[index] is undefined
                        value: option,
                      }))}
                    defaultValue={{
                      label: selectedTemplate !== undefined ? key : value,
                      value: value,
                    }}
                  />

                  {/* SERVER Fields */}
                  {/* ------------------------------------------------------- */}
                  <Select
                    className="w-200px my-2 mx-4"
                    isSearchable
                    name="keyField"
                    options={(fields ?? []).map((option) => {
                      let label = option; // Default label

                      // Rename specific options
                      if (option === "owner_id") label = "user_name";
                      if (option === "location_id") label = "location_name";

                      return { label, value: option };
                    })}
                    defaultValue={{
                      label:
                        key === "owner_id"
                          ? "user_name"
                          : key === "location_id"
                            ? "location_name"
                            : selectedTemplate === undefined
                              ? key
                              : value,
                      value: key,
                    }}
                  />

                  {/* <Select
                    className="w-200px my-2 mx-4"
                    isSearchable
                    name="valueField"
                    options={(meta?.fields ?? [])
                      .filter((i) => i !== "sourceId")
                      .map((option, index) => {
                        return { label: headers[index], value: option };
                      })}
                    defaultValue={{ label: value, value: value }}
                  /> */}

                  <span
                    onClick={() => onDeleteKeyData(key)}
                    role="button"
                    className="ms-2"
                  >
                    <TiDelete style={{ color: "red" }} size={20} />
                  </span>
                </div>
              );
            })}
          </div>
        </div>
        <Modal show={showModal} onHide={handleCloseModal}>
          <Modal.Header closeButton>
            <></>
          </Modal.Header>
          <Modal.Body>
            <div>
              <div className="fs-1 d-flex  gap-3 text-capitalize">
                <h2>{intl.formatMessage({ id: "Confirm To Remove" })} </h2>
              </div>
              <p>
                {intl.formatMessage({ id: "Are you sure you want to remove" })}{" "}
                <mark className="fs-bold fs-2 text-capitalize">{keyData}</mark>{" "}
                {intl.formatMessage({ id: "?." })}{" "}
              </p>
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button
              className="px-10 btn btn-sm border btn-secondary"
              style={{ paddingLeft: "50px" }}
              onClick={handleCloseModal}
            >
              <FormattedMessage id="CANCEL" />
            </Button>
            <Button
              variant="danger"
              className="px-10 btn btn-sm "
              style={{ paddingLeft: "50px" }}
              onClick={() => onDeleteKey(keyData)}
            >
              <FormattedMessage id="Remove" />
            </Button>
          </Modal.Footer>
        </Modal>
        <div className="d-flex  gap-5 justify-content-end">
          <div>
            <Button
              onClick={() => {
                navigate(-1);
                setFiles(null);
                onTemplateSelect(undefined);
                setShowValidation(false);
              }}
              variant="btn btn-secondary"
              type="submit"
              className=" mx-auto mt-5 "
            >
              {intl.formatMessage({ id: "AUTH.GENERAL.BACK_BUTTON" })}
            </Button>
          </div>
          <div>
            <OverlayTrigger
              placement="top"
              overlay={
                <Tooltip>
                  {intl.formatMessage({
                    id: "A new template will be created upon making any changes to the current one",
                  })}
                </Tooltip>
              }
            >
              <div className="col-12" style={{ textAlign: "right" }}>
                <Button
                  onClick={onSaveTemplate}
                  variant="btn btn-primary"
                  type="submit"
                  className=" mx-auto mt-5 text-capitalize"
                >
                  {intl.formatMessage({ id: "Next" })}
                </Button>
              </div>
            </OverlayTrigger>
          </div>
        </div>
      </form>
    </div>
  );
};
