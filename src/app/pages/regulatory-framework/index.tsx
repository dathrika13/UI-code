/* eslint-disable jsx-a11y/anchor-is-valid */
import { FC } from "react";
import { Route, Routes } from "react-router-dom";
import { RegulatoryList } from "./components/RegulatoryList";
import clsx from "clsx";
import { UnderConstruction } from "../../modules/errors/components/Building";

const CARD_DATA = [
  { title: "Regulatory", value: 8, color: "primary" },
  { title: "Controls", value: 489, color: "success" },
  { title: "Pending Review", value: 13, color: "warning" },
  { title: "Risks", value: 12, color: "danger" },
];

const RegulatoryFramework: FC = () => {
  return (
    <Routes>
      <Route
        index
        element={
          <>
            <div className="d-flex flex-md-row flex-column h-100 mb-10">
              {CARD_DATA.map((item, index) => {
                return (
                  <div
                    key={index}
                    className={clsx(
                      "col-12 mb-4 mb-md-0 col-md-3 px-3 mt-md-n15 text-white"
                    )}
                  >
                    <div
                      className={clsx(
                        "card shadow-md px-3 pt-2 d-flex justify-content-between",
                        `bg-${item.color}`
                      )}
                    >
                      <p className="fs-4 fw-bold text-black">{item.title}</p>
                      <p className="fs-1 fw-bold text-black">{item.value}</p>
                    </div>
                  </div>
                );
              })}
            </div>
            <RegulatoryList />
          </>
        }
      />
      <Route element={<UnderConstruction />} path="new" />
    </Routes>
  );
};
export default RegulatoryFramework;
