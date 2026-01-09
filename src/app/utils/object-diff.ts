export const objectDiff = <T extends object>(obj1: T, obj2: T) => {
  let isValid = false;
  for (const [key, value] of Object.entries(obj1)) {
    const _valueOfObj2 = obj2[key];
    if (!_valueOfObj2 || _valueOfObj2 !== value) {
      isValid = false;
      return;
    }
  }

  return isValid;
};
