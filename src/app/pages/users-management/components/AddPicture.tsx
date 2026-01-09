export const AddPicture = (values) => {
  const validTo = new Date(values?.validTo).getTime();
  const validFrom = new Date(values?.validFrom).getTime();
  const picture = Array.isArray(values.picture)
    ? converttofile(
        values.picture[0]?.content,
        values.picture[0]?.name,
        values.picture[0]?.type,
      )
    : typeof values?.picture === "string"
      ? blobToFile(values?.picture, "avatar")
      : new Blob();
  //convert this base64 images to file type
  const userRoles =
    values.userRoles &&
    values.userRoles.map(
      (el: string): { roleName: string; userRoleStatus: string } => {
        return { roleName: el, userRoleStatus: "Active" };
      },
    );
  const userData = [
    { dataKey: "Details1", dataValue: "Info1", dataType: "String" },
  ];

  const payload = {
    firstName: values?.firstName,
    lastName: values?.lastName,
    middleName: values?.middleName,
    email: values?.email,
    language: values?.language,
    mobilePhone: values?.mobilePhone,
    password: values?.password,
    userName: values?.userName,
    workPhone: values?.workPhone,
    picture: null,
    userStatus: values?.userStatus ? values?.userStatus : "Active",
    validFrom,
    validTo,
    id: values?.id,
    userRoles,
    userData: values?.userData?.length === 0 ? userData : values?.userData,
    userLogin: values?.userLogin?.length === 0 ? [] : values?.userLogin,
    tenantId: values?.tenantId,
  };
  const data = new FormData();
  data.append(
    "userData",
    new Blob([JSON.stringify(payload)], { type: "application/json" }),
  );
  data.append("photo", picture);

  return data;
};

function blobToFile(theBlob: Blob, fileName: string): File {
  var file = new File([theBlob], fileName);
  //Cast to a File() type
  return file as File;
}

function converttofile(base64data: any, name: string, types: string) {
  const base64 = base64data.split(";base64,").pop();
  const binaryData = atob(base64);
  const arrayBuffer = new ArrayBuffer(binaryData.length);
  const uint8Array = new Uint8Array(arrayBuffer);
  for (let i = 0; i < binaryData.length; i++) {
    uint8Array[i] = binaryData.charCodeAt(i);
  }
  const blob = new Blob([uint8Array]);
  const file = new File([blob], name, { type: types });
  return file;
}
