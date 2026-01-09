function isValueMissing(value) {
  return (
    value === null || value === undefined || value === false || value === true
  );
}

export function filterObject(obj: { [x: string]: any }) {
  return Object.keys(obj)
    .filter((key) => !isValueMissing(obj[key]))
    .reduce((newObj, key) => {
      newObj[key] = obj[key];
      return newObj;
    }, {});
}
