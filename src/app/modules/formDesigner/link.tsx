import { Link } from "react-router-dom";

export const LinkComponent = ({ linkTo, title, data }): JSX.Element => {
  return (
    <Link to={linkTo} state={{ ...data }}>
      {title}
    </Link>
  );
};
