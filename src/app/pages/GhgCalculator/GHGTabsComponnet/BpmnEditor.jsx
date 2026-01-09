import React, { useEffect, useRef } from "react";
import BpmnModeler from "bpmn-js/lib/Modeler";

const BpmnEditor = () => {
  const containerRef = useRef(null);
  const modelerRef = useRef(null);

  useEffect(() => {
    // Initialize the BPMN modeler
    const modeler = new BpmnModeler({
      container: containerRef.current,
      keyboard: {
        bindTo: document,
      },
      propertiesPanel: {
        parent: "#js-properties-panel",
      },
    });

    modelerRef.current = modeler;

    // Load an initial BPMN diagram
    const xml = `
      <?xml version="1.0" encoding="UTF-8"?>
      <bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL" id="Definitions_0kcl5qs" targetNamespace="http://bpmn.io/schema/bpmn">
        <bpmn:process id="Process_1" isExecutable="true">
          <bpmn:startEvent id="StartEvent_1" />
        </bpmn:process>
      </bpmn:definitions>
    `;

    modeler.importXML(xml, (err) => {
      if (err) {
        console.error("Failed to import BPMN diagram", err);
      } else {
        console.log("BPMN diagram imported successfully");
      }
    });

    // Clean up the modeler instance on component unmount
    return () => {
      modeler.destroy();
    };
  }, []);

  return (
    <div>
      <div className="bpmn-editor" ref={containerRef} />
      <div id="js-properties-panel" className="bpmn-properties-panel" />
    </div>
  );
};

export default BpmnEditor;
