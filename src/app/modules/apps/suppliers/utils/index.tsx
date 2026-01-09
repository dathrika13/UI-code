//convert number to  millions

export function formatNumber(input: string) {
  // Parse the string into a number
  if (Number.isNaN(input)) {
    return input;
  }

  const number = parseFloat(input);

  if (number >= 1000000) {
    // Convert to millions, round it, and append "M"
    return (number / 1000000).toFixed(2) + "M";
  } else {
    // Return the number without decimals
    return Math.round(number).toString();
  }
}
export const downloadFile = (
  fileContent: string,
  itemName: string,
  extension: string,
) => {
  // Assuming fileContent is base64 encoded
  const byteCharacters = atob(fileContent); // Decode base64
  const byteNumbers = new Array(byteCharacters.length);
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }
  const byteArray = new Uint8Array(byteNumbers);
  const blob = new Blob([byteArray], { type: "application/octet-stream" });
  const url = URL.createObjectURL(blob);

  // Create a link element
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `${itemName}${extension}`);

  // Append link to the body
  document.body.appendChild(link);

  // Trigger the download by programmatically clicking the link
  link.click();

  // Cleanup
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
export function updateKpiDetails(apiResponse: KpiData): KpiDetails {
  return {
    id: apiResponse.id!,
    kpiId: apiResponse.kpiId,
    tenantId: apiResponse?.tenantId,
    kpiName: apiResponse.name,
    kpiIndicator: apiResponse.kpiIndicator,
    kpiCategory: apiResponse.category,
    kpiShortName: apiResponse.kpiShortname,
    kpiType: apiResponse.kpiType,
    rwKpiUnits: apiResponse.rwKpiUnits,
    recommendation: "", // Empty, as there is no equivalent field in the provided object
    tags: apiResponse.tags || null,
    color: apiResponse.color || null,
    isKeyMetric: apiResponse.isKeyMetrics ?? true,
    value: apiResponse.value,
  };
}

export const getTagColor = (tag) => {
  let hash = 0;
  for (let i = 0; i < tag.length; i++) {
    hash = tag.charCodeAt(i) + ((hash << 5) - hash);
  }
  const r = (hash & 0xff0000) >> 16;
  const g = (hash & 0x00ff00) >> 8;
  const b = hash & 0x0000ff;
  return `rgb(${r}, ${g}, ${b})`;
  // return `#3e97ff`;
};
