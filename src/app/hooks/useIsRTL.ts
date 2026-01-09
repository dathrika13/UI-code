export const useIsRTL = () => {
  const documentElement = document.documentElement;
  const directionAttribute = documentElement.getAttribute("dir");

  if (directionAttribute && directionAttribute.toLocaleLowerCase() === "rtl") {
    return true;
  }
  return false;
};
