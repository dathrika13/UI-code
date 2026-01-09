interface Props {
  items: { title: string; onClick?: (props: any) => void }[];
}

export const Action = (props: Props) => {
  return (
    <div className="m-2 mr-2 cursor-pointer">
      <p
        className="dropdown-toggle"
        id="dropdownMenuButton1"
        data-bs-toggle="dropdown"
        aria-expanded="false"
      >
        Actions
      </p>
      <ul className="dropdown-menu" aria-labelledby="dropdownMenuButton1">
        {props.items?.map((item) => {
          return (
            <li key={item.title}>
              <a className="dropdown-item" onClick={item.onClick}>
                {item.title}
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
