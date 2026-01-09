/* eslint-disable @typescript-eslint/no-unused-expressions */
// Import necessary dependencies
import React, { useEffect, useRef, useState } from "react";
import BpmnModeler from "bpmn-js/lib/Modeler";
import {
  BpmnPropertiesPanelModule,
  BpmnPropertiesProviderModule,
} from "bpmn-js-properties-panel";
// @ts-ignore
import BpmnColorPickerModule from "bpmn-js-color-picker";
import EmbeddedComments from "bpmn-js-embedded-comments";

import "bpmn-js/dist/assets/bpmn-font/css/bpmn.css";
import "bpmn-js/dist/assets/diagram-js.css";
import "bpmn-js-color-picker/colors/color-picker.css";
import "bpmn-js-embedded-comments/assets/comments.css";

import "bpmn-js/dist/assets/bpmn-font/css/bpmn-embedded.css";
import "@bpmn-io/properties-panel/assets/properties-panel.css";
import { useIntl } from "react-intl";

const BpmnModelerComponent = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const modelerRef = useRef<BpmnModeler | null>(null);
  const [xml, setXml] = useState("");
  const intl = useIntl();

  const [show, setShow] = useState<boolean>();

  const panelRef = useRef();

  useEffect(() => {
    modelerRef.current = new BpmnModeler({
      container: containerRef.current!,
      propertiesPanel: { parent: panelRef.current },
      additionalModules: [
        BpmnPropertiesPanelModule,
        BpmnPropertiesProviderModule,
        BpmnColorPickerModule,
        EmbeddedComments,
      ],
    });

    modelerRef.current.on("element.click", (event) => {
      setShow(true);
    });

    modelerRef;
    containerRef;

    // Import an empty diagram on initialization
    modelerRef.current.createDiagram();

    return () => {
      // Cleanup on component unmount
      modelerRef.current?.destroy();
    };
  }, []);

  const handleExportXml = async () => {
    try {
      const result = await modelerRef.current?.saveXML({ format: true });
      console.log("BPMN XML:", result?.xml);

      if (!result?.xml) {
        console.error("No BPMN XML content received.");
        return;
      }

      setXml(result.xml);
      downloadXml(result.xml);
    } catch (err) {
      console.error("Error exporting BPMN XML:", err);
    }
  };

  const downloadXml = (xmlString) => {
    const blob = new Blob([xmlString], { type: "application/xml" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "bpmn.xml";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <>
      <h3>{intl.formatMessage({ id: "Workflows" })}</h3>
      <div className="d-flex align-items-start">
        <div className="w-100">
          <br />
          <div
            ref={containerRef}
            style={{ height: "60vh" }}
            className="w-100 border border-primary"
          />
          <br />
          <div className="d-flex">
            <button className="btn btn-success " onClick={handleExportXml}>
              {intl.formatMessage({ id: "Save Diagram" })}
            </button>
          </div>
        </div>
        {/* <div className="w-25">
          <div
            className="ms-2 mt-6 border border-primary"
            ref={panelRef}
            id="panel-ref"
          />
        </div> */}

        {/* Render PropertiesView and pass the modeler instance */}
        {/* <PropertiesView modeler={modelerRef.current} /> */}
      </div>
    </>
  );
};

export default BpmnModelerComponent;
