import React, { useEffect, useState } from "react";
import { is } from "bpmn-js/lib/util/ModelUtil";
import "./PropertiesView.scss"; // Import the CSS file
import { useIntl } from "react-intl";

const PropertiesView = ({ modeler }) => {
  const intl = useIntl();
  const [selectedElement, setSelectedElement] = useState(null);
  const [elementName, setElementName] = useState("");

  useEffect(() => {
    if (!modeler) return; // Add null check here

    const handleSelectionChanged = (event) => {
      const newSelection = event.newSelection;
      const newSelectedElement =
        newSelection.length === 1 ? newSelection[0] : null;
      setSelectedElement(newSelectedElement);
    };

    modeler.on("selection.changed", handleSelectionChanged);

    return () => {
      modeler.off("selection.changed", handleSelectionChanged);
    };
  }, [modeler]);

  useEffect(() => {
    updateElementInfo();
  }, [selectedElement]);

  const updateElementInfo = () => {
    if (selectedElement) {
      const newName = selectedElement.businessObject.name || "";
      setElementName(newName);
    }
  };

  const handleNameChange = (event) => {
    const newName = event.target.value;
    setElementName(newName);

    if (selectedElement) {
      const modeling = modeler.get("modeling");
      modeling.updateProperties(selectedElement, {
        name: newName,
      });
    }
  };

  const makeServiceTask = () => {
    // Add functionality for converting to service task
  };

  const attachTimeout = () => {
    // Add functionality for attaching timeout
  };

  return (
    <div className="properties-view">
      {selectedElement ? (
        <div>
          <h3>{intl.formatMessage({ id: "Properties" })}</h3>
          <div className="property-container">
            <label> {intl.formatMessage({ id: "ID:" })}</label>
            <span>{selectedElement.id}</span>
          </div>
          <div className="property-container">
            <label>{intl.formatMessage({ id: "Name: " })}</label>
            <input value={elementName} onChange={handleNameChange} />
          </div>
          {is(selectedElement, "bpmn:Task") && (
            <div className="action-buttons">
              <h4 className="mx-3">
                {intl.formatMessage({ id: "Task Actions" })}{" "}
              </h4>
              <button onClick={makeServiceTask}>
                {intl.formatMessage({ id: "Convert to Service Task" })}
              </button>
              <button onClick={attachTimeout}>
                {intl.formatMessage({ id: " Attach Timeout" })}
              </button>
            </div>
          )}
          {/* Add more conditional rendering based on element type */}
        </div>
      ) : (
        <div>
          <span className="fs-3">
            {intl.formatMessage({ id: "No element selected" })}
          </span>
        </div>
      )}
    </div>
  );
};

export default PropertiesView;
