import { useCallback } from "react";

export const useLogger = (label: string) => {
  const logMessage = useCallback(
    (message: string) => {
      console.groupCollapsed(label);
      console.groupEnd();
    },
    [label],
  );

  return logMessage;
};
