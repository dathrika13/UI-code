import { Button } from "react-bootstrap";
import { FormattedMessage, useIntl } from "react-intl";

interface Props {
  onDelete: () => void;
  onEdit: () => void;
  onView: () => void;
}

export const ActionNotification = (props: Props) => {
  const intl = useIntl();

  const { onDelete, onEdit, onView } = props;
  return (
    <div className="m-2 mr-2 cursor-pointer">
      <Button
        className="dropdown-toggle btn btn-light-dark"
        id="dropdownMenuButton1"
        data-bs-toggle="dropdown"
        aria-expanded="false"
        type="button"
      >
        <FormattedMessage id="OPTIONS" />
      </Button>
      <ul className="dropdown-menu" aria-labelledby="dropdownMenuButton1">
        <li>
          <a
            className="dropdown-item fs-6 fw-normal text-gray"
            onClick={onView}
          >
            {" "}
            <FormattedMessage id="VIEW" />
          </a>
        </li>
        <li>
          <a
            className="dropdown-item fs-6 fw-normal text-gray"
            onClick={onEdit}
          >
            <FormattedMessage id="EDIT" />
          </a>
        </li>
        <li>
          <a
            className="dropdown-item fs-6 fw-normal text-gray"
            onClick={onDelete}
          >
            <FormattedMessage id="DELETE" />
          </a>
        </li>
      </ul>
    </div>
  );
};
