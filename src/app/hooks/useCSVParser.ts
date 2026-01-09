import { useCallback, useMemo, useState } from "react";
import { parse } from "papaparse";
import snakeCase from "lodash/snakeCase";

export const useParser = <T extends Record<string, any>>() => {
  const [data, setData] = useState<T[]>([]);

  const [invalidCSV, setInvalidCSV] = useState<boolean | null>(null);

  const [headers, setHeaders] = useState<string[]>([]);

  // const [meta, setMeta] = useState<ParseMeta>();

  const parseCSV = useCallback((file: File, headers: string[]) => {
    const BATCH_SIZE = 1000000;
    let batch: T[] = [];
    setInvalidCSV(false);
    const parser = parse<T>(file as any, {
      delimiter: ",",
      header: true,
      skipEmptyLines: true,
      // worker: true,
      dynamicTyping: false, // Keeps values as strings, preventing unexpected conversions
      transformHeader(header, index) {
        header.trim();
        setHeaders((headers) => [...headers, header]);
        return header;
      },
      transform: (value) => {
        if (value == "null") {
          return "";
        }
        if (typeof value === "string" && value.match(/_\d+$/)) {
          const parts = value.split("_");
          const lastPart = +parts[parts.length - 1];

          if (parts[0] == "null") {
            return "";
          }
          // Check if the last part is only a number (added by PapaParse)
          if (!isNaN(lastPart)) {
            return parts.slice(0, -1).join("_"); // Remove only the last _n
          }
        }
        return value.trim();
      },

      step(results, parser) {
        console.log(results);
        batch.push(results["data"]);
        // if (batch.length >= BATCH_SIZE) {
        //   console.log(batch,"batch")
        //   setData((data) => [...data, ...batch]); // Update in batches
        //   batch = []; // Clear the batch
        // }
      },
      complete() {
        if (batch.length > 0) {
          setData((data) => [...data, ...batch]); // Push remaining data
        }
      },
    });

    return parser;
  }, []);

  const meta = useMemo(
    () => data.length > 0 && { fields: Object.keys(data[0]) },
    [data],
  );

  return {
    parseCSV,
    parsedData: data,
    meta: meta ? meta : null,
    invalidCSV,
    headers,
  };
};
