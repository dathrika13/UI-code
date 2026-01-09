import { useCallback } from "react";

const colors = [
  "text-success",
  "text-danger",
  "text-primary",
  "text-warning",
  "text-info",
];

export const useGetColor = () => {
  return useCallback(() => {
    const randomIndex = Math.floor(Math.random() * (5 - 0 + 1) + 0);

    return colors[randomIndex];
  }, []);
};
