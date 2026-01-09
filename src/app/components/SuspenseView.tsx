import { FC, Suspense } from "react";
import TopBarProgress from "react-topbar-progress-indicator";
import { getCSSVariableValue } from "../../_metronic/assets/ts/_utils";
import { WithChildren } from "../../_metronic/helpers";
import Loaders from "./loader/Loaders";

export const SuspensedView: FC<WithChildren> = ({ children }) => {
  const baseColor = getCSSVariableValue("--bs-success");
  TopBarProgress.config({
    barColors: {
      "0": baseColor,
    },
    barThickness: 0,
    shadowBlur: 0,
  });
  // return <Suspense fallback={<TopBarProgress />}>{children}</Suspense>;
  return <Suspense fallback={<Loaders />}>{children}</Suspense>;
};
