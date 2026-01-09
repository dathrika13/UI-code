export const formatDate = (dateString) => {
  const date = new Date(dateString);

  // Log the input date string for debugging

  // Extract the timezone name from the input string (e.g., "India Standard Time")
  const timezoneNameMatch = dateString.toString().match(/\(([A-Za-z\s]+)\)/);

  const timezoneName = timezoneNameMatch ? timezoneNameMatch[1].trim() : "GMT";

  // Log the extracted timezone name for debugging

  // Map timezone names to their abbreviations
  const timezoneAbbreviationMap = {
    "India Standard Time": "IST",
    "Eastern Standard Time": "EST",
    "Pacific Standard Time": "PST",
    "Central Standard Time": "CST",
    "Mountain Standard Time": "MST",
    "Atlantic Standard Time": "AST",
    "Newfoundland Standard Time": "NST",
    "Alaska Standard Time": "AKST",
    "Hawaii Standard Time": "HST",
    "Greenwich Mean Time": "GMT",
    "British Summer Time": "BST",
    "Central European Time": "CET",
    "Eastern European Time": "EET",
    "Australian Eastern Standard Time": "AEST",
    "Australian Central Standard Time": "ACST",
    "Australian Western Standard Time": "AWST",
    // Add more mappings as needed
  };

  // Get the timezone abbreviation from the map
  const timezoneAbbreviation = timezoneAbbreviationMap[timezoneName] || "GMT";

  // Log the timezone abbreviation for debugging
  console.log("Timezone Abbreviation:", timezoneAbbreviation);

  // Define months for formatting
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  // Extract date components
  const month = months[date.getMonth()]; // Get month name (e.g., Mar)
  const day = date.getDate().toString().padStart(2, "0"); // Get day (e.g., 13)
  const year = date.getFullYear(); // Get year (e.g., 2025)
  const hours = date.getHours().toString().padStart(2, "0"); // Get hours (e.g., 21)
  const minutes = date.getMinutes().toString().padStart(2, "0"); // Get minutes (e.g., 45)
  const seconds = date.getSeconds().toString().padStart(2, "0"); // Get seconds (e.g., 22)

  // Format the date string as requested
  const formattedDate = `${month}_${day}_${year}_${hours}_${minutes}_${seconds}_${timezoneAbbreviation}`;

  // Log the formatted date for debugging
  console.log("Formatted Date:", formattedDate);

  return formattedDate;
};

// Example usage:
const inputDate1 = "Mon Mar 17 2025 20:48:15 GMT+0530 (India Standard Time)";
console.log(formatDate(inputDate1)); // Output: Mar_17_2025_20_48_15_IST

const inputDate2 = "Mon Jan 11 2024 04:28:55 GMT-0500 (Eastern Standard Time)";
console.log(formatDate(inputDate2)); // Output: Jan_11_2024_04_28_55_EST

const inputDate3 = "Mon Mar 15 2025 13:03:22 GMT-0800 (Pacific Standard Time)";
console.log(formatDate(inputDate3)); // Output: Mar_15_2025_13_03_22_PST
