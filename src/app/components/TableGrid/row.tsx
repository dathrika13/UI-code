// @ts-nocheck
import clsx from "clsx";
import { FC } from "react";
import { User } from "../../core/_models";
import { Row, flexRender } from "@tanstack/react-table";

type Props = {
  row: Row<User>;
};

export const CustomRow: FC<Props> = ({ row }) => (
  <tr>
    {row.getVisibleCells().map((cell) => {
      return (
        <td
          key={cell.id}
          className={clsx({
            "text-end min-w-100px": cell.column.id === "actions",
          })}
        >
          {flexRender(cell.column.columnDef.cell, cell.getContext())}
        </td>
      );
    })}
  </tr>
);
