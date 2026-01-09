export function formatDateWithTimezone(dateString) {
  console.log("dateString..................", dateString);
  // Extract the file name and the date part
  let fileName = dateString.split("_")[0];
  const datePart = dateString.split("_")[1];

  // Check if the datePart is a timestamp (e.g., 1716782755796)
  if (/^\d+$/.test(datePart)) {
    // If it's a timestamp, convert it to a Date object
    const date = new Date(parseInt(datePart, 10));

    // Format the date in UTC (since timestamps are in UTC)
    const formattedDate = new Intl.DateTimeFormat("en-US", {
      timeZone: "UTC",
      weekday: "short", // "Mon"
      year: "numeric", // "2025"
      month: "short", // "Mar"
      day: "numeric", // "17"
      hour: "2-digit", // "16"
      minute: "2-digit", // "47"
      second: "2-digit", // "53"
      hour12: false, // Use 24-hour format
    })?.format(date);

    // Remove commas from the formatted date
    const cleanedFormattedDate = formattedDate?.replace(/,/g, "");

    // Return the formatted date with UTC timezone
    return `${fileName}_${cleanedFormattedDate} (UTC)`;
  }

  // If it's not a timestamp, assume it's a date string (e.g., "Sat Aug 31 2024 22:34:18 GMT+0530")
  const date = new Date(datePart);

  // Extract the timezone offset from the input string (e.g., +0530)
  const timezoneOffset = datePart.match(/GMT([+-]\d{4})/)?.[1];

  // Map the offset to an IANA timezone
  const timezoneMap = {
    "+0530": "Asia/Kolkata", // IST
    "-0800": "America/Los_Angeles", // PST
    "-0700": "America/Los_Angeles", // PDT
    "+0000": "UTC", // GMT
    "-0400": "America/New_York", // EDT
    "-0500": "America/Chicago", // CDT
    "-0600": "America/Denver", // MDT
    "-0900": "America/Anchorage", // AKDT
    "-0300": "America/Argentina/Buenos_Aires", // ART
    "+0100": "Europe/London", // BST
    "+0200": "Europe/Paris", // CEST
    "+0300": "Europe/Moscow", // MSK
    "+0400": "Asia/Dubai", // GST
    "+0800": "Asia/Shanghai", // CST
    "+0900": "Asia/Tokyo", // JST
    "+1000": "Australia/Sydney", // AEST
    "+1030": "Australia/Adelaide", // ACST
    "+1200": "Pacific/Auckland", // NZST
    "-1000": "Pacific/Honolulu", // HST
    // Add more mappings as needed
  };

  const ianaTimeZone = timezoneMap[timezoneOffset] || "UTC";

  // Map IANA timezones to their abbreviations
  const timezoneAbbreviationMap = {
    "Asia/Kolkata": "IST", // Indian Standard Time
    "America/Los_Angeles": timezoneOffset === "-0800" ? "PST" : "PDT", // Pacific Standard Time or Pacific Daylight Time
    "America/New_York": "EDT", // Eastern Daylight Time
    "America/Chicago": "CDT", // Central Daylight Time
    "America/Denver": "MDT", // Mountain Daylight Time
    "America/Phoenix": "MST", // Mountain Standard Time (no DST)
    "America/Anchorage": "AKDT", // Alaska Daylight Time
    "America/Argentina/Buenos_Aires": "ART", // Argentina Time
    "Europe/London": "BST", // British Summer Time
    "Europe/Paris": "CEST", // Central European Summer Time
    "Europe/Berlin": "CEST", // Central European Summer Time
    "Europe/Moscow": "MSK", // Moscow Standard Time
    "Asia/Dubai": "GST", // Gulf Standard Time
    "Asia/Shanghai": "CST", // China Standard Time
    "Asia/Tokyo": "JST", // Japan Standard Time
    "Australia/Sydney": "AEST", // Australian Eastern Standard Time
    "Australia/Adelaide": "ACST", // Australian Central Standard Time
    "Pacific/Auckland": "NZST", // New Zealand Standard Time
    "Pacific/Honolulu": "HST", // Hawaii Standard Time (no DST)
    UTC: "GMT", // Greenwich Mean Time
    // Add more mappings as needed
  };

  const timeZoneAbbreviation = timezoneAbbreviationMap[ianaTimeZone] || "GMT";

  // Format the date and time in the original timezone
  const formattedDate = new Intl.DateTimeFormat("en-US", {
    timeZone: ianaTimeZone,
    weekday: "short", // "Mon"
    year: "numeric", // "2025"
    month: "short", // "Mar"
    day: "numeric", // "17"
    hour: "2-digit", // "16"
    minute: "2-digit", // "47"
    second: "2-digit", // "53"
    hour12: false, // Use 24-hour format
  })?.format(date);

  // Remove commas from the formatted date
  const cleanedFormattedDate = formattedDate?.replace(/,/g, "");

  // Combine the formatted date and timezone abbreviation
  return `${fileName}_${cleanedFormattedDate} (${timeZoneAbbreviation})`;
}
