import * as fileType from "file-type";
export const useGenerateImageData = () => {
  return async (data: string) => {
    if (!data) return null;
    const buffer = Buffer.from(data, "base64");

    const _file = await fileType.fileTypeFromBuffer(buffer);

    const decodedData = window.atob(data);

    // Create UNIT8ARRAY of size same as row data length
    const uInt8Array = new Uint8Array(decodedData.length);

    // Insert all character code into uInt8Array
    for (let i = 0; i < decodedData.length; ++i) {
      uInt8Array[i] = decodedData.charCodeAt(i);
    }

    // Return BLOB image after conversion
    return new Blob([uInt8Array], { type: _file?.mime || "image/png" });
  };
};
