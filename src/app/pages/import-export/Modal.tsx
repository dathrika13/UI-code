import { Button, ButtonGroup, Modal } from "react-bootstrap";
import { FormattedMessage, useIntl } from "react-intl";

interface IProps {
  show: boolean;
  onHide: () => void;
}

export const ImportModal = ({ show, onHide }: IProps) => {
  const intl = useIntl();
  return (
    <Modal show={show} onHide={onHide}>
      <Modal.Header>
        <FormattedMessage id="IMPORT_WIZARD" defaultMessage={"Import Wizard"} />
      </Modal.Header>
      <Modal.Body></Modal.Body>
      <Modal.Footer>
        <ButtonGroup>
          <Button variant="secondary">
            {intl.formatMessage({ id: "CANCEL" })}
          </Button>
          <Button> {intl.formatMessage({ id: "SAVE" })}</Button>
        </ButtonGroup>
      </Modal.Footer>
    </Modal>
  );
};
