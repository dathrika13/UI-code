export const formatNumbers = (value: number): string => {
  if (!isFinite(value)) {
    return "1"; // Handle Infinity and NaN cases
  }

  if (value >= 1000) {
    return Math.floor(value / 1000) + "k"; // Convert to "k" format
  }

  return Math.floor(value).toString(); // Remove decimal part
};
