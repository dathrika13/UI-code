import { Button, Modal } from "react-bootstrap";
import { FormattedMessage } from "react-intl";

export const PopUpModal = ({
  showModal,
  handleCloseModal,
  setIsChecked,
  isChecked,
}) => {
  const handleCheckboxChange = () => {
    setIsChecked(!isChecked);
  };

  return (
    <Modal
      className="modal-dialog-centered modal-dialog-scrollable modal-lg"
      show={showModal}
      onHide={handleCloseModal}
      scrollable={true} // Set scrollable to true
    >
      <Modal.Header closeButton>
        <Modal.Title>
          <h3> Notification Details</h3>
          <p className="text-primary fs-7">
            Select team lead and add team members below
          </p>
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <p>
          When conducting an investigation into an incident such as product
          damage in production due to power fluctuations, it's essential to
          follow structured guidelines to ensure a thorough and effective
          process. Here are some general steps and guidelines for conducting
          such an investigation:
        </p>
        ``
        <ol>
          <li className="py-2">
            Define Objectives: Clearly define the objectives of the
            investigation, including identifying the root cause of the incident,
            assessing the extent of the damage, and determining corrective
            actions to prevent recurrence.
          </li>
          <li className="py-2">
            Assemble Investigation Team: Select individuals with relevant
            expertise and experience to form an investigation team. This team
            may include personnel from production, maintenance, engineering,
            health and safety, and management.
          </li>
          <li className="py-2">
            Preserve Evidence: Preserve any relevant evidence related to the
            incident, such as damaged products, equipment, and records of power
            supply fluctuations. Ensure that evidence is properly documented,
            photographed, and secured to maintain its integrity.
          </li>
          <li className="py-2">
            Document Information: Gather information about the incident,
            including the time, location, and sequence of events leading up to
            the damage. Interview witnesses and personnel involved in the
            production process to gather their accounts of what occurred.
          </li>
          <li className="py-2">
            Review Procedures and Protocols: Evaluate the company's existing
            procedures and protocols related to production operations, equipment
            maintenance, and power supply management. Identify any gaps or
            deficiencies that may have contributed to the incident.
          </li>
          <li className="py-2">
            Investigate Root Causes: Use tools such as the "5 Whys" technique or
            fault tree analysis to systematically identify and analyze the root
            causes of the incident. Consider factors such as equipment
            malfunction, power supply issues, human error, and organizational
            factors.
          </li>
          <li className="py-2">
            Assess Risk and Impact: Assess the risk and potential impact of the
            incident on production operations, product quality, worker safety,
            and company reputation. Consider both immediate and long-term
            consequences.
          </li>
          <li className="py-2">
            Develop Corrective Actions: Based on the findings of the
            investigation, develop specific corrective actions to address
            identified root causes and prevent similar incidents from occurring
            in the future. These actions may include equipment repairs or
            upgrades, changes to procedures or protocols, training programs, and
            implementation of backup power systems.
          </li>
          <li className="py-2">
            Implement Preventive Measures: Implement the identified corrective
            actions promptly and effectively. Assign responsibilities for
            implementation, establish timelines, and allocate resources as
            needed. Monitor and Follow-Up: Monitor the effectiveness of the
            corrective actions and follow up regularly to ensure their sustained
            implementation. Conduct periodic reviews and audits to assess
            compliance and identify any emerging issues.
          </li>
          <li className="py-2">
            Implement Preventive Measures: Implement the identified corrective
            actions promptly and effectively. Assign responsibilities for
            implementation, establish timelines, and allocate resources as
            needed.
          </li>
          <li className="py-2">
            Monitor and Follow-Up: Monitor the effectiveness of the corrective
            actions and follow up regularly to ensure their sustained
            implementation. Conduct periodic reviews and audits to assess
            compliance and identify any emerging issues.
          </li>
          <li className="py-2">
            Communicate Findings: Communicate the findings of the investigation,
            as well as the corrective actions taken, to relevant stakeholders,
            including management, employees, suppliers, and customers.
            Transparency and communication are essential for maintaining trust
            and accountability.
          </li>
          <li className="py-2">
            Continuous Improvement: Use lessons learned from the investigation
            to improve overall processes, procedures, and systems. Foster a
            culture of continuous improvement and proactive risk management
            within the organization.
          </li>
        </ol>
        <p className="p-2">
          By following these guidelines, companies can conduct thorough and
          effective investigations into incidents such as product damage in
          production due to power fluctuations, identify root causes, and
          implement corrective actions to prevent recurrence and improve overall
          operational resilience.
        </p>
      </Modal.Body>

      <Modal.Footer>
        <div className="col-12 d-flex">
          <div className="col-7 mt-3 ">
            <div className="fs-6">
              <input
                className="form-check-input me-1"
                type="checkbox"
                aria-label="..."
                checked={isChecked}
                onChange={handleCheckboxChange}
              />{" "}
              Ready to Proceed for Investigation
            </div>
          </div>
          <div className="col-4 d-flex gap-10 justify-content-end">
            <Button variant="secondary" onClick={handleCloseModal}>
              <FormattedMessage id="CLOSE" />
            </Button>
            <Button variant="primary" onClick={isChecked && handleCloseModal}>
              <FormattedMessage id="Submit" />
            </Button>
          </div>
        </div>
      </Modal.Footer>
    </Modal>
  );
};
