import React, { Fragment } from "react";
import { Actions, Props } from "./types";

export function ActionsComponent<T>(props: Props<T>) {
  const { actions, isLoading, isError } = props;
  if (!actions) return null;
  return (
    <div className="d-flex flex-wrap align-items-center">
      {actions.map((action: Actions, index: number) => {
        return <React.Fragment key={index}>{action.component}</React.Fragment>;
      })}
    </div>
  );
}
