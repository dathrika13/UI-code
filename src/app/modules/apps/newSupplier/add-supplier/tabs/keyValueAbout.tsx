import React, { useEffect, useState } from "react";
import { useFormik, FieldArray, FormikProvider, FormikErrors } from "formik";
import * as Yup from "yup";
import { useField } from "formik";
import ReactQuill from "react-quill";
import { Editor } from "@/app/pages/notification/Editor";
import { ImCancelCircle } from "react-icons/im";
import { IoMdAddCircleOutline } from "react-icons/io";
import FileUpload from "./component/FileUpload";
import {
  useAddKeysValuePair,
  useAllGetKeysValuePair,
  useUpdateKeysValuePair,
} from "../../api";
import { useAuth } from "@/app/modules/auth";
import toast from "react-hot-toast";
import { useIntl } from "react-intl";
// Types for the form values
type FormItem = {
  key: string;
  textValue: string | null;
  imageValue: File | string | null | undefined;
  id: null;
  tenantId: null | undefined;
};

type FormValues = {
  items: FormItem[];
};
// Validation Schema with Yup
const validationSchema = Yup.object({
  items: Yup.array().of(
    Yup.object({
      key: Yup.string().required("Keyname is required"),
      textValue: Yup.string()
        .nullable()
        .test("text-required", "Text is required", function (value) {
          // Remove HTML tags and trim spaces
          const cleanedText = value
            ? value.replace(/<\/?[^>]+(>|$)/g, "").trim()
            : "";
          return cleanedText.length > 0; // Ensure text has meaningful content
        }),
      imageValue: Yup.mixed().nullable(),
    }),
  ),
  // .test(
  //     "text-or-image",
  //     "At least one of text or image is required",
  //     function (value) {
  //       if (!Array.isArray(value)) return false;

  //       return value.every((item) => {
  //         if (!item) return false;

  //         // Strip HTML tags from text and check for meaningful content
  //         const cleanedText = item.text
  //           ? item.text.replace(/<\/?[^>]+(>|$)/g, "").trim()
  //           : "";

  //         const hasValidText = cleanedText.length > 0;
  //         const hasValidImage =
  //           item.image &&
  //           typeof item.image === "object" &&
  //           Object.keys(item.image).length > 0;

  //         console.log("Validation Item:", JSON.stringify(item, null, 2));
  //         console.log("Cleaned Text:", cleanedText);
  //         console.log("Has Image:", hasValidImage);

  //         return hasValidText || hasValidImage;
  //       });
  //     }
  //   )
});
const KeyValueAbout = ({ isedit }: { isedit: boolean }) => {
  const intl = useIntl();
  const { setIsloader, currentUser } = useAuth();
  const { mutateAsync: addKeys } = useAddKeysValuePair();
  const { mutateAsync: updateKeys } = useUpdateKeysValuePair();
  const {
    data: getKeys,
    isLoading,
    refetch,
  } = useAllGetKeysValuePair(currentUser?.tenantId, isedit);
  useEffect(() => {
    setIsloader(isLoading);
  }, [isLoading]);
  const formik = useFormik<FormValues>({
    initialValues: {
      items:
        isedit && getKeys?.data?.length > 0
          ? getKeys?.data
          : [
              {
                key: "",
                textValue: "",
                imageValue: null,
                id: null,
                tenantId: currentUser?.tenantId,
              },
            ],
    },
    validationSchema,
    enableReinitialize: true,
    validateOnBlur: true, // Show errors when leaving a field
    validateOnChange: false, // Don't show errors while typing
    onSubmit: async (values) => {
      console.log("Formik Values Before Submit:", values);
      const filesAdd: File[] = [];
      const filesUpdate: File[] = [];
      const payload = values.items.map((el) => {
        const data = { ...el };
        if (el?.imageValue instanceof File) {
          if (el?.id) {
            filesUpdate.push(el?.imageValue);
          } else {
            filesAdd.push(el?.imageValue);
          }
          data.imageValue = el?.imageValue?.name;
        }
        return data;
      });
      try {
        let res;
        setIsloader(true);
        const addPayload = payload?.filter((el) => !el?.id);
        const updatePayload = payload?.filter((el) => el?.id);
        const addWithFilesPayload = new FormData();
        const updateWithFilesPayload = new FormData();
        addWithFilesPayload.append(
          "tenantReportKey",
          new Blob([JSON.stringify(addPayload)], { type: "application/json" }),
        );
        updateWithFilesPayload.append(
          "tenantReportKey",
          new Blob([JSON.stringify(updatePayload)], {
            type: "application/json",
          }),
        );
        // Append each file separately
        filesAdd.forEach((file, index) => {
          addWithFilesPayload.append(`files`, file);
        });
        filesUpdate.forEach((file, index) => {
          updateWithFilesPayload.append(`files`, file);
        });
        if (isedit && getKeys?.data?.length > 0) {
          res = await updateKeys({
            data: updateWithFilesPayload,
            id: currentUser?.tenantId,
          });
          if (addPayload?.length > 0) {
            res = await addKeys(addWithFilesPayload);
          }
          toast.success(
            intl.formatMessage({ id: "Keys updated Successfully" }),
          );
        } else {
          res = await addKeys(addWithFilesPayload);
          toast.success(intl.formatMessage({ id: "Keys added Successfully" }));
        }
        refetch();
      } catch (error) {
        console.log(error);
      } finally {
        setIsloader(false);
      }
    },
  });

  return (
    <FormikProvider value={formik}>
      <form onSubmit={formik.handleSubmit}>
        <div className="px-10">
          <FieldArray name="items">
            {({ push, remove }) => (
              <>
                {formik.values.items?.map((item, index) => {
                  const errors = formik.errors.items?.[index] as
                    | Partial<FormItem>
                    | undefined;
                  const touched = formik.touched.items?.[index] as
                    | Partial<FormItem>
                    | undefined;
                  console.log(errors, "errors");
                  return (
                    <div key={index} className="card px-10 pt-3 pb-3 mt-2">
                      <div className="d-flex justify-content-between align-items-center">
                        <h5>
                          {" "}
                          {intl.formatMessage({ id: "Keys" })} {index + 1}
                        </h5>
                        {index > 0 && (
                          <span
                            onClick={() => {
                              if (index > 0) {
                                remove(index);
                              }
                            }}
                            title="Cancel"
                            className="text-danger cursor-pointer"
                          >
                            <ImCancelCircle size={25} />
                          </span>
                        )}
                      </div>
                      <div>
                        <input
                          name={`items.${index}.key`}
                          placeholder={intl.formatMessage({ id: "Keyname" })}
                          className="form-control mt-2"
                          value={formik.values.items[index]?.key || ""}
                          onChange={formik.handleChange}
                          onBlur={formik.handleBlur} // Mark field as touched when blurred
                        />
                        {formik.touched.items?.[index]?.key &&
                          formik.errors.items?.[index] &&
                          typeof formik.errors.items[index] === "object" &&
                          "key" in formik.errors.items[index] && (
                            <p className="text-danger m-0">
                              {
                                (
                                  formik.errors.items[
                                    index
                                  ] as FormikErrors<FormItem>
                                ).key
                              }
                            </p>
                          )}
                      </div>
                      <div
                        className="pt-3"
                        style={{
                          display: "flex",
                          flexDirection: "column",
                        }}
                      >
                        <Editor
                          name={`items.${index}.textValue`}
                          isEditMode={false}
                        />
                        {formik.touched.items?.[index]?.textValue &&
                          typeof formik.errors.items?.[index] === "object" &&
                          formik.errors.items[index]?.textValue && (
                            <p className="text-danger m-0">
                              {formik.errors.items[index]?.textValue}
                            </p>
                          )}
                      </div>
                      <div className="pt-3">
                        <FileUpload
                          name="items"
                          index={index}
                          initialBase64={(() => {
                            console.log(
                              `Item ${index} Image Value:`,
                              item?.imageValue,
                            );
                            return item?.imageValue;
                          })()}
                        />

                        {/* {touched?.image &&
                          typeof errors?.image === "string" && (
                            <p className="text-danger m-0">{errors.image}</p>
                          )} */}

                        {/* {formik.touched.items?.[index]?.image &&
                          formik.errors.items?.[index] &&
                          typeof formik.errors.items[index] === "object" &&
                          "image" in formik.errors.items[index] && (
                            <p className="text-danger m-0">
                              {
                                (
                                  formik.errors.items[
                                    index
                                  ] as FormikErrors<FormItem>
                                ).image
                              }
                            </p>
                          )} */}
                      </div>
                    </div>
                  );
                })}
                <div className="d-flex flex-end px-10 align-items-center pb-3 gap-3 mt-3">
                  <button type="submit" className="btn btn-sm btn-primary">
                    {intl.formatMessage({
                      id: "SAVE",
                    })}
                  </button>
                  <span
                    onClick={() =>
                      push({
                        key: "",
                        textValue: "",
                        imageValue: null,
                        id: null,
                        tenantId: currentUser?.tenantId,
                      })
                    }
                    className="text-primary cursor-pointer"
                    title={intl.formatMessage({ id: "ADD MORE" })}
                  >
                    <IoMdAddCircleOutline size={40} />
                  </span>
                </div>
              </>
            )}
          </FieldArray>
        </div>
      </form>
    </FormikProvider>
  );
};

export default KeyValueAbout;
