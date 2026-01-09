import React, { useEffect, useState } from "react";
import { ErrorMessage, Field, Formik, FieldArray } from "formik";
import { Button, Modal, Form, OverlayTrigger, Tooltip } from "react-bootstrap";
// import { Button, Modal } from "react-bootstrap";
import * as yup from "yup";
import { IoArrowBackSharp } from "react-icons/io5";
import Select from "react-select";
import { useGetAllUsers } from "@/app/api/user-management/api";
import { useAuth } from "@/app/modules/auth";
import toast from "react-hot-toast";
import {
  AddProjectRowApiCall,
  getAllProjectsData,
  getAllProjectsImagesData,
  UpdtateProjectRowApiCall,
  useCreateUploadfileAttachments,
  fetchLocationsList,
  fetchProjectCategories,
  getProjectsDocumentData,
} from "./api";
import FileUploadButton from "../notification/FilesUpload/FileUploadButton";

import { useQuery } from "@tanstack/react-query";
import { MdOutlineDelete } from "react-icons/md";
import { fetchSuppliersList } from "@/app/modules/apps/suppliers/api";
import { useLocation, useNavigate } from "react-router-dom";
import { IoMdArrowRoundBack } from "react-icons/io";
import { FormattedMessage, useIntl } from "react-intl";

const ProjectCreatePage = ({
  setListAndCreate,
  editProjectForm,
  refetch,
  setEditProjectForm,
  viewProjectForm,
  setViewProjectForm,
  supplierModal,
  setShowSupplierModal,
}) => {
  console.log(editProjectForm, "editProjectForm");
  const { currentUser } = useAuth();
  const intl = useIntl();
  const [mileStoneUi, setMileStoneUi] = useState<Boolean>(
    editProjectForm === null ? false : true,
  );
  const { state } = useLocation();
  const navigate = useNavigate();
  // const [supplierModal, setShowSupplierModal] = useState<boolean>(false);
  const [selectedValue, setSelectedValue] = useState<any>(null);
  const [selectedRowValueDta, setSelectedRowValueDta] = useState<any>(null);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [showAttachmentsModal, setShowAttachmentsModal] = useState(false);
  const [showAttachmentsProjectData, setShowAttachmentsProjectData] =
    useState<any>(null);

  const [selectedImage, setSelectedImage] = useState<null | string>(
    editProjectForm !== null ? editProjectForm?.imageUrl : null,
  );
  const { mutateAsync: addNewProject } = AddProjectRowApiCall();
  const { mutateAsync: UpdateNewProject } = UpdtateProjectRowApiCall();

  const { mutateAsync: projectFilesUploaded, isPending } =
    useCreateUploadfileAttachments();

  const epochToDate = (epoch) => {
    if (!epoch) return "";
    const date = new Date(epoch);
    return date.toISOString().split("T")[0];
  };
  const {
    data: locationsData,
    isLoading: locationsLoading,
    isError: locationsError,
  } = useQuery({
    queryKey: ["all-locations", currentUser?.tenantId],
    queryFn: () => fetchLocationsList(currentUser!.tenantId),
    enabled: !!currentUser?.tenantId,
  });

  // New query to fetch dynamic project categories
  const {
    data: projectCategoriesData,
    isLoading: categoriesLoading,
    isError: categoriesError,
    error: categoriesErrorInfo,
  } = useQuery({
    queryKey: ["project-categories", currentUser?.tenantId],
    queryFn: () => fetchProjectCategories(currentUser?.tenantId as number),
    enabled: !!currentUser?.tenantId,
    retry: 0,
    // onError: (error) => {
    //   console.error("Error fetching project categories:", error);
    // },
  });

  const {
    data: attachmentsData,
    isLoading: attachmentsLoading,
    refetch: attachmentsRefetch,
    isError: attachmentsError,
  } = useQuery({
    queryKey: ["get-all-attachments-data", showAttachmentsProjectData?.id],
    queryFn: () =>
      getProjectsDocumentData({
        tenantId: currentUser?.tenantId,
        projectTrackerId: showAttachmentsProjectData?.id,
      }),
    refetchOnWindowFocus: false,
    retry: 0,
  });

  // Debug logs
  console.log("Current tenantId:", currentUser?.tenantId);
  console.log("Project categories response:", projectCategoriesData);
  // Map the dynamic categories from the API response using "categoryValue"

  const dynamicCategories: string[] =
    projectCategoriesData && Array.isArray(projectCategoriesData)
      ? projectCategoriesData.map((item: any) => item.categoryValue)
      : [];

  // Fallback categories if dynamic data is empty
  const fallbackCategories = ["Other"];

  // Use dynamic labels if available, otherwise use fallback
  const knownCategories = dynamicCategories.length
    ? dynamicCategories
    : fallbackCategories;

  console.log(knownCategories, "knownCategories");

  const {
    data: users,
    isLoading,
    isError,
  } = useGetAllUsers(currentUser?.tenantId);
  // Utility function to flatten hierarchical locations
  const flattenLocations = (
    locations: Location[],
  ): { id: number; locationName: string }[] => {
    let flat: { id: number; locationName: string }[] = [];
    locations.forEach((loc) => {
      flat.push({ id: loc.id, locationName: loc.locationName });
      if (loc.children && loc.children.length > 0) {
        flat = flat.concat(flattenLocations(loc.children));
      }
    });
    return flat;
  };
  const flattenedLocations = locationsData
    ? flattenLocations(locationsData)
    : [];

  const initialLocation =
    editProjectForm?.location && flattenedLocations.length > 0
      ? flattenedLocations.find(
          (loc) =>
            loc.locationName ===
            (typeof editProjectForm.location === "object"
              ? editProjectForm.location.locationName
              : editProjectForm.location),
        ) || null
      : null;

  const validationSchema = (intl: any) =>
    yup.object({
      title: yup
        .string()
        .required(intl?.formatMessage({ id: "Project Title is required" })),
      description: yup
        .string()
        .required(intl?.formatMessage({ id: "Description is required" })),
      validFrom: yup
        .date()
        .required(intl?.formatMessage({ id: "Start Date is required" })),
      validTo: yup
        .date()
        .required(intl?.formatMessage({ id: "End Date is required" }))
        .min(yup.ref("validFrom"), "End Date must be later than Start Date"),
      criticality: yup
        .string()
        .required(intl?.formatMessage({ id: "Priority is required" })),
      category: yup
        .string()
        .required(intl?.formatMessage({ id: "Category is required" })),
      projectTrackerStakeHolders: yup
        .array()
        .of(
          yup.object().shape({
            userId: yup
              .number()
              .required(intl?.formatMessage({ id: "Owner is required" })),
          }),
        )
        .min(1, intl?.formatMessage({ id: "Select at least one Owner" }))
        .required(intl?.formatMessage({ id: "Owner is required" })),
      // projectTrackerMileStones: yup.array().of(
      //   yup.object().shape({
      //     milestoneDescription: yup
      //       .string()
      //       .required(
      //         intl?.formatMessage({ id: "Milestone Description is required" })
      //       ),
      //     start_date: yup
      //       .date()
      //       .required(
      //         intl?.formatMessage({ id: "Milestone Start Date is required" })
      //       ),
      //     end_date: yup
      //       .date()
      //       .required(
      //         intl?.formatMessage({ id: "Milestone End Date is required" })
      //       ),
      //     priority: yup
      //       .string()
      //       .required(
      //         intl?.formatMessage({ id: "Milestone Priority is required" })
      //       ),
      //     status: yup
      //       .string()
      //       .required(
      //         intl?.formatMessage({ id: "Milestone Status is required" })
      //       ),
      //     budget: yup
      //       .number()
      //       .required(
      //         intl?.formatMessage({ id: "Milestone Budget is required" })
      //       )
      //       .min(0),
      //     duration: yup
      //       .number()
      //       .required(
      //         intl?.formatMessage({ id: "Milestone Duration is required" })
      //       )
      //       .min(0),
      //   })
      // ),
      projectTrackerMileStones: yup.array().of(
        yup.object().shape({
          milestoneDescription: yup
            .string()
            .required(
              intl?.formatMessage({ id: "Milestone Description is required" }),
            ),
          start_date: yup
            .date()
            .required(
              intl?.formatMessage({ id: "Milestone Start Date is required" }),
            ),
          end_date: yup
            .date()
            .required(
              intl?.formatMessage({ id: "Milestone End Date is required" }),
            )
            .min(
              yup.ref("start_date"),
              intl?.formatMessage({ id: "Milestone End Date is required" }),
            ),
          priority: yup
            .string()
            .required(
              intl?.formatMessage({ id: "Milestone Priority is required" }),
            ),
          duration: yup
            .number()
            .required(
              intl?.formatMessage({ id: "Milestone Duration is required" }),
            ),
          status: yup
            .string()
            .required(
              intl?.formatMessage({ id: "Milestone Status is required" }),
            ),
          budget: yup
            .number()
            .required(
              intl?.formatMessage({ id: "Milestone Duration is required" }),
            ),
        }),
      ),
      location: yup
        .object()
        .nullable()
        .required(intl?.formatMessage({ id: "Location is required" })),
    });
  const initialValues: FormValues = {
    title: editProjectForm?.title || "",
    description: editProjectForm?.description || "",
    validTo:
      epochToDate(editProjectForm?.validTo) ||
      epochToDate(new Date().toISOString().split("T")[0]),
    validFrom:
      epochToDate(editProjectForm?.validFrom) ||
      epochToDate(new Date(new Date().setMonth(new Date().getMonth() + 1))),
    notes: editProjectForm?.projectTrackerNotes?.[0]?.notes || "",
    criticality: editProjectForm?.criticality?.toLowerCase() || "high",
    status: editProjectForm?.status.split(" ").join("") || "New",
    category: editProjectForm?.category || "",
    projectTrackerStakeHolders:
      editProjectForm?.projectTrackerStakeHolders?.map((stakeholder) => ({
        userId: stakeholder.userId,
      })) || [{ userId: currentUser?.userId }],
    cost_estimated: editProjectForm?.cost_estimated || "",
    cost_actual: editProjectForm?.cost_actual || "",
    projectTrackerMileStones:
      editProjectForm?.projectTrackerMileStones?.map((milestone) => ({
        milestoneDescription: milestone?.milestoneDescription || "",
        start_date: epochToDate(milestone?.start_date),
        end_date: epochToDate(milestone?.end_date),
        priority: milestone?.priority || "",
        status: milestone?.status || "",
        budget: milestone?.budget || "",
        dateTime: milestone?.dateTime || new Date().getTime(),
        duration: milestone?.duration || 0,
        plannedEffort: milestone?.plannedEffort || 0.0,
        spentEffort: milestone?.spentEffort || 0.0,
      })) || [],
    //location: editProjectForm?.location || null,
    location: initialLocation || flattenedLocations[0],
  };
  const { data: allProjectTrackerImages } = useQuery({
    queryKey: ["get-all-projects-images"],
    queryFn: () =>
      getAllProjectsImagesData({
        tenantId: currentUser?.tenantId,
      }),
  });

  console.log(allProjectTrackerImages, "allProjectTrackerImages");

  const {
    data: allProjectsData,
    // isLoading,
    refetch: allProjectsRefetchData,
    // isError,
  } = useQuery({
    queryKey: ["get-all-projects-data", uploadedFiles],
    queryFn: () =>
      getAllProjectsData({
        tenantId: currentUser?.tenantId,
      }),
  });

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      // Spread files and update the state
      setUploadedFiles((prevFiles) => [...prevFiles, ...Array.from(files)]);
    }
  };

  const {
    data,
    isLoading: supplierLoading,
    isError: SupplierError,
    refetch: supplierRefetch,
  } = useQuery({
    queryKey: [`${"suppliers" + currentUser?.email}`],
    queryFn: () => fetchSuppliersList("suppliers"),
  });

  const handleSubmit = async (values, { resetForm }) => {
    try {
      const payload1 = {
        ...values,
        childTenantId: null,
        tenantId: state ? (state as any)?.tenantId : currentUser?.tenantId,
        imageUrl: selectedImage,
        projectTrackerNotes: [
          {
            notes: values?.notes,
            dateTime: new Date().getTime(),
          },
        ],
        projectTrackerMileStones: values?.projectTrackerMileStones,
        projectTrackerReferences: [
          {
            reference: "DOC12345",
            documentType: "Contract",
          },
        ],
      };

      const formData = new FormData();
      formData.append("description", "");
      formData.append("entityId", "5");
      formData.append("entityType", "Document");
      formData.append("tenantId", currentUser?.tenantId.toString() || "");
      formData.append("userName", currentUser?.userName || "");
      uploadedFiles.forEach((file) => {
        formData.append("file", file);
      });

      const payload2 = {
        ...values,
        id: editProjectForm?.id,
        childTenantId: selectedRowValueDta?.id,
        tenantId: currentUser?.tenantId,
        imageUrl: selectedImage,

        projectTrackerNotes: [
          {
            notes: values?.notes,
            dateTime: new Date().getTime(),
          },
        ],
        projectTrackerMileStones: values?.projectTrackerMileStones,
        projectTrackerReferences: [
          {
            reference: "DOC12345",
            documentType: "Contract",
          },
        ],
      };
      // Function to recursively convert date strings to epoch
      function convertDatesToEpoch(obj) {
        const dateFields = ["validTo", "validFrom", "start_date", "end_date"];
        const isDateField = (key) => dateFields.includes(key);
        Object.keys(obj).forEach((key) => {
          if (isDateField(key) && typeof obj[key] === "string") {
            obj[key] = new Date(obj[key]).getTime();
          } else if (Array.isArray(obj[key])) {
            obj[key].forEach((item) => convertDatesToEpoch(item)); // Recursively handle arrays
          } else if (typeof obj[key] === "object" && obj[key] !== null) {
            convertDatesToEpoch(obj[key]); // Recursively handle nested objects
          }
        });

        return obj;
      }

      // Convert the payload
      const updatedPayload1 = convertDatesToEpoch(payload1);
      const updatedPayload2 = convertDatesToEpoch(payload2);

      if (editProjectForm !== null) {
        await UpdateNewProject(updatedPayload2);

        if (uploadedFiles.length > 0) {
          uploadedFiles.forEach((file) => {
            const formData = new FormData();
            formData.append("description", "");
            formData.append("entityId", "5");
            formData.append("entityType", "Document");
            formData.append("tenantId", currentUser?.tenantId.toString() || "");
            formData.append("userName", currentUser?.userName || "");
            formData.append("projectTrackerId", payload2?.id);
            formData.append("file", file);

            projectFilesUploaded(formData)
              .then(() => {
                setTimeout(() => {
                  toast.success(
                    intl.formatMessage({ id: "Attachment Added Successfully" }),
                  );
                }, 3000);
              })
              .catch((error) => {
                toast.error(
                  `${intl.formatMessage({ id: "Failed to upload file: " })}${file.name}`,
                );
              });
          });
        }
      } else {
        await addNewProject(updatedPayload1);

        await allProjectsRefetchData();
        // debugger;
        console.log("allProjectsData", allProjectsData);

        const reverselistProjects = allProjectsData?.projectTrackers.reverse();
        const lastOneProject = reverselistProjects[0];
        const addingOneToLastOne = lastOneProject?.id + 1;
        console.log(allProjectsData, "allProjectsData");
        if (uploadedFiles.length > 0) {
          uploadedFiles.forEach((file) => {
            const formData = new FormData();
            formData.append("description", "");
            formData.append("entityId", "5");
            formData.append("entityType", "Document");
            formData.append("tenantId", currentUser?.tenantId.toString() || "");
            formData.append("userName", currentUser?.userName || "");
            formData.append("projectTrackerId", addingOneToLastOne);
            formData.append("file", file);

            projectFilesUploaded(formData)
              .then(() => {
                setTimeout(() => {
                  toast.success(
                    intl.formatMessage({ id: "Attachment Added Successfully" }),
                  );
                }, 3000);
              })
              .catch((error) => {
                toast.error(
                  `${intl.formatMessage({ id: "Failed to upload file: " })}${file.name}`,
                );
              });
          });
        }
      }
      // eslint-disable-next-line no-lone-blocks
      {
        if (state) {
          backToProjectsList();
        }
        editProjectForm?.id == null ? (
          <>
            {toast.success(
              intl.formatMessage({ id: "Project Added Successfully" }),
            )}
          </>
        ) : (
          <>
            {toast.success(
              intl.formatMessage({ id: "Project Updated Successfully" }),
            )}
          </>
        );
      }
      resetForm();
      setEditProjectForm(null);
      setListAndCreate(false);
      refetch();
    } catch (error) {
      console.error(
        intl.formatMessage({ id: "Error during mutation:" }),
        error,
      );
      toast.error(intl.formatMessage({ id: "Something went wrong" }));
    }
  };

  const handleCloseModalSupplier = () => {
    setShowSupplierModal(false);
    setListAndCreate(false);
  };

  const handleSelectChange = (e) => {
    const selectedId = parseInt(e.target.value);

    const selectedRow = data?.data?.find(
      (item) => Number(item?.id) === Number(selectedId),
    );
    setSelectedRowValueDta(selectedRow);
    setSelectedValue(e.target.value);
  };

  const backToProjectsList = () => {
    console.log(state);
    if (state) {
      navigate("/tenant/suppliers");
      return;
    }
    setListAndCreate(false);
    setEditProjectForm(null);
    setViewProjectForm(null);
  };

  const selectedSupplierToUpdate = async () => {
    try {
      if (selectedRowValueDta !== null) {
        const payload2 = {
          ...editProjectForm,
          childTenantId: selectedRowValueDta?.id,
        };
        await UpdateNewProject(payload2);
        toast.success(
          intl.formatMessage({ id: "Project Assigned Successfully" }),
        );
        setEditProjectForm(null);
        setListAndCreate(false);
        setShowSupplierModal(false);
        refetch();
      } else {
        toast.error(intl.formatMessage({ id: "Please select a supplier" }));
      }
    } catch (err) {
      toast.error(intl.formatMessage({ id: "Something went wrong" }));
      setEditProjectForm(null);
      setListAndCreate(false);
      setShowSupplierModal(false);
    }
  };

  const showingAttachments = (item) => {
    setShowAttachmentsModal(true);
    setShowAttachmentsProjectData(item);
  };

  const handleClick = (e, editProjectForm) => {
    e.preventDefault();
    showingAttachments(editProjectForm);
  };

  const handleCloseModal = () => {
    setShowAttachmentsModal(false);
    setShowAttachmentsProjectData(null);
  };

  return (
    <>
      <Formik<FormValues>
        enableReinitialize
        initialValues={initialValues}
        validationSchema={validationSchema(intl)}
        onSubmit={handleSubmit}
      >
        {({ setFieldValue, resetForm, handleSubmit, values }) => (
          <>
            <Form onSubmit={handleSubmit}>
              <div className="w-100 d-flex">
                {/* ----------------------------------------------------------------------1 */}
                <div className="w-50">
                  <div className="card my-1 rounded p-4 px-6 d-flex justify-content-start align-items-start">
                    <div className="d-flex">
                      <div
                        className="d-flex align-items-center justify-content-center"
                        style={{
                          cursor: "pointer",
                          backgroundColor: "#EBEBEB",
                          borderRadius: "50%",
                          width: "30px",
                          height: "30px",
                          marginRight: "6px",
                        }}
                        onClick={() => backToProjectsList()}
                      >
                        <IoMdArrowRoundBack
                          className="fs-1 mt-1"
                          style={{
                            fontSize: "1.5rem",
                            color: "#59636E",
                          }}
                        />
                      </div>
                      <h2 className="my-1 text-normal">
                        {/* <IoArrowBackSharp
                      className="cursor-pointer mx-3"
                    
                    />{" "} */}
                        {editProjectForm === null
                          ? `${intl.formatMessage({ id: "New Project" })}`
                          : editProjectForm !== null && viewProjectForm !== null
                            ? `${intl.formatMessage({ id: "View Project" })}`
                            : `${intl.formatMessage({ id: "Edit Project" })}`}
                        {/* {editProjectForm !== null &&
                      viewProjectForm !== null &&
                      "View Project"} */}
                      </h2>
                    </div>
                  </div>
                  <div className=" d-flex justify-content-between rounded p-5 shadow-sm bg-white">
                    <div className="w-100 m-1">
                      {/* Text Field */}
                      <div className="d-flex flex-column">
                        <label htmlFor="title" className=" fw-bold text-dark">
                          {intl.formatMessage({ id: "Project Title" })}
                        </label>
                        <Field
                          type="text"
                          id="title"
                          name="title"
                          className="p-3 rounded my-2  bg-light px-4 border-0"
                          placeholder={intl.formatMessage({
                            id: "Title..",
                          })}
                          disabled={!!viewProjectForm}
                        />
                        <ErrorMessage
                          name="title"
                          component="div"
                          className="text-danger"
                        />
                      </div>
                      {/* Textarea Field */}
                      <div>
                        <label
                          htmlFor="description"
                          className="text-dark fw-bold mt-2   my-2 "
                        >
                          {intl.formatMessage({ id: "Description" })}
                        </label>
                        <Field
                          as="textarea"
                          id="description"
                          name="description"
                          className="bg-light p-4 border-0 w-100 px-4"
                          style={{ height: "280px" }}
                          placeholder={intl.formatMessage({
                            id: "Type description about project....",
                          })}
                          disabled={!!viewProjectForm}
                        />
                        <ErrorMessage
                          name="description"
                          component="div"
                          className="text-danger"
                        />
                      </div>
                    </div>
                  </div>
                </div>
                {/* ----------------------------------------------------------------------2 */}
                <div className="w-50">
                  <div className="card  mx-3 my-1 rounded p-4 px-6 d-flex justify-content-start">
                    <div className="d-flex justify-content-between">
                      <h2 className="m-0 text-normal">
                        {intl.formatMessage({ id: "INFO" })}
                      </h2>
                      {/* <div className=" text-end ">
                      <div
                        className="  text-decoration-none  text-center  btn px-1 "
                        style={{ padding: "0px" }}
                      >
                        <div
                          className="mx-5  btn btn-light text-center  px-2 fs-6"
                          style={{ margin: "-10px" }}
                          onClick={() =>
                            navigate(
                              `/history?id=${editProjectForm.id}&name=${"ProjectTracker"}`,
                            )
                          }
                        >
                          Timelines
                        </div>
                      </div>
                    </div> */}
                    </div>
                  </div>
                  <div className="card p-4 mx-3">
                    <div className="d-flex w-100">
                      <div className="w-50 mb-3">
                        <label
                          htmlFor="projectTrackerStakeHolders"
                          className="fw-bold text-dark"
                        >
                          {intl.formatMessage({ id: "Owner" })}
                        </label>
                        {viewProjectForm ? (
                          <div className="mt-4 p-2 bg-light">
                            {users?.data
                              .filter((user) =>
                                values.projectTrackerStakeHolders.some(
                                  (option) =>
                                    String(option.userId) === String(user.id),
                                ),
                              )
                              .map((user) => user.userName)
                              .join(", ")}
                          </div>
                        ) : (
                          <Select
                            isMulti
                            name="projectTrackerStakeHolders"
                            placeholder={intl.formatMessage({
                              id: "Select owners....",
                            })}
                            options={users?.data.map((user) => ({
                              label: user?.userName, // Map the ID to the label

                              value: String(user?.id), // Map created_by to the value
                            }))}
                            id="projectTrackerStakeHolders"
                            className="basic-multi-select  p-1 rounded my-2 bg-light-secondary px-1 border-none border-primary"
                            classNamePrefix="select"
                            onChange={(selectedOptions) => {
                              const updatedValues = selectedOptions.map(
                                (option) => ({
                                  userId: String(option?.value),
                                }),
                              );
                              setFieldValue(
                                "projectTrackerStakeHolders",
                                updatedValues,
                              );
                            }}
                            value={users?.data
                              .filter((user) =>
                                values.projectTrackerStakeHolders.some(
                                  (option) =>
                                    String(option?.userId) === String(user?.id),
                                ),
                              )
                              .map((user) => ({
                                label: user?.userName,
                                value: String(user?.id),
                              }))}
                          />
                        )}
                        <ErrorMessage
                          name="projectTrackerStakeHolders"
                          component="div"
                          className="text-danger"
                        />
                      </div>
                      <div className="w-50 mb-3 mx-3">
                        <label htmlFor="location" className="fw-bold text-dark">
                          {intl.formatMessage({ id: "Location" })}
                        </label>
                        {viewProjectForm ? (
                          <div className="mt-4 p-2 bg-light">
                            {values.location
                              ? values.location.locationName
                              : ""}
                          </div>
                        ) : (
                          <Select
                            name="location"
                            placeholder={intl.formatMessage({
                              id: "Select location...",
                            })}
                            options={flattenedLocations.map((loc) => ({
                              label: loc.locationName,
                              value: String(loc.id),
                            }))}
                            onChange={(selectedOption) => {
                              if (selectedOption) {
                                setFieldValue("location", {
                                  id: Number(selectedOption.value),
                                  locationName: selectedOption.label,
                                });
                              } else {
                                setFieldValue("location", null);
                              }
                            }}
                            value={
                              values.location
                                ? {
                                    value: String(values.location.id),
                                    label: values.location.locationName,
                                  }
                                : null
                            }
                            className="basic-multi-select p-1 rounded my-2 bg-light px-1"
                            classNamePrefix="select"
                          />
                        )}
                        <ErrorMessage
                          name="location"
                          component="div"
                          className="text-danger"
                        />
                      </div>
                    </div>
                    <div className="row">
                      {/* Priority (Left) */}
                      <div className="col-md-6 mb-3">
                        <label
                          htmlFor="criticality"
                          className="fw-bold text-dark"
                        >
                          {intl.formatMessage({ id: "Priority" })}
                        </label>
                        <Field
                          as="select"
                          id="criticality"
                          name="criticality"
                          disabled={!!viewProjectForm}
                          className="form-select p-2 rounded my-2 bg-light border-0"
                        >
                          <option value="">
                            {intl.formatMessage({ id: "select" })}
                          </option>
                          <option value="high">
                            {intl.formatMessage({ id: "high" })}
                          </option>
                          <option value="medium">
                            {intl.formatMessage({ id: "medium" })}
                          </option>
                          <option value="low">
                            {intl.formatMessage({ id: "low" })}
                          </option>
                        </Field>
                        <ErrorMessage
                          name="criticality"
                          component="div"
                          className="text-danger"
                        />
                      </div>

                      {/* Status (Right) */}
                      <div className="col-md-6 mb-3">
                        <label htmlFor="status" className="fw-bold text-dark">
                          {intl.formatMessage({ id: "Status" })}
                        </label>
                        <Field
                          as="select"
                          id="status"
                          name="status"
                          disabled={!!viewProjectForm}
                          className="form-select p-2 rounded my-2 bg-light border-0"
                        >
                          <option value="">
                            {intl.formatMessage({ id: "select" })}
                          </option>
                          <option value="New">
                            {intl.formatMessage({ id: "New" })}
                          </option>
                          <option value="Planned">
                            {intl.formatMessage({ id: "Planned" })}
                          </option>
                          <option value="Inactive">
                            {intl.formatMessage({ id: "Inactive" })}
                          </option>
                          <option value="Ongoing">
                            {intl.formatMessage({ id: "Ongoing" })}
                          </option>
                          <option value="InProgress">
                            {intl.formatMessage({ id: "InProgress" })}
                          </option>
                          <option value="Active">
                            {intl.formatMessage({ id: "Active" })}
                          </option>
                          <option value="Done">
                            {intl.formatMessage({ id: "Done" })}
                          </option>
                        </Field>
                        <ErrorMessage
                          name="status"
                          component="div"
                          className="text-danger"
                        />
                      </div>
                    </div>
                    <div className="row">
                      {/* Start Date (Left) */}
                      <div className="col-md-6 mb-3">
                        <label
                          htmlFor="validFrom"
                          className="fw-bold text-dark"
                        >
                          {intl.formatMessage({ id: "Start Date" })}
                        </label>
                        <Field
                          type="date"
                          id="validFrom"
                          name="validFrom"
                          disabled={!!viewProjectForm}
                          className="form-control p-2 rounded my-2 bg-light border-0"
                        />
                        <ErrorMessage
                          name="validFrom"
                          component="div"
                          className="text-danger"
                        />
                      </div>

                      {/* End Date (Right) */}
                      <div className="col-md-6 mb-3">
                        <label htmlFor="validTo" className="fw-bold text-dark">
                          {intl.formatMessage({ id: "End Date" })}
                        </label>
                        <Field
                          type="date"
                          id="validTo"
                          name="validTo"
                          disabled={!!viewProjectForm}
                          className="form-control p-2 rounded my-2 bg-light border-0"
                        />
                        <ErrorMessage
                          name="validTo"
                          component="div"
                          className="text-danger"
                        />
                      </div>
                    </div>
                    <div className="row">
                      {/* Estimated Budget (Left) */}
                      <div className="col-md-6 mb-3">
                        <label
                          htmlFor="cost_estimated"
                          className="fw-bold text-dark"
                        >
                          {intl.formatMessage({ id: "Estimated Budget" })}
                        </label>
                        <Field
                          type="number"
                          id="cost_estimated"
                          name="cost_estimated"
                          placeholder={intl.formatMessage({
                            id: "Estimated budget...",
                          })}
                          disabled={!!viewProjectForm}
                          className="form-control p-2 rounded my-2 bg-light border-0"
                        />
                        <ErrorMessage
                          name="cost_estimated"
                          component="div"
                          className="text-danger"
                        />
                      </div>

                      {/* Actual Budget (Right) */}
                      <div className="col-md-6 mb-3">
                        <label
                          htmlFor="cost_actual"
                          className="fw-bold text-dark"
                        >
                          {intl.formatMessage({ id: "Actual Budget" })}
                        </label>
                        <Field
                          type="number"
                          id="cost_actual"
                          name="cost_actual"
                          placeholder={intl.formatMessage({
                            id: "Actual budget...",
                          })}
                          disabled={!!viewProjectForm}
                          className="form-control p-2 rounded my-2 bg-light border-0"
                        />
                        <ErrorMessage
                          name="cost_actual"
                          component="div"
                          className="text-danger"
                        />
                      </div>
                    </div>

                    {/* Notes Field */}
                    <div className="d-flex flex-column mb-3">
                      <label htmlFor="notes" className=" fw-bold text-dark">
                        {intl.formatMessage({ id: "Notes" })}
                      </label>
                      <Field
                        placeholder={intl.formatMessage({ id: "." })}
                        as="textarea"
                        id="notes"
                        disabled={!!viewProjectForm}
                        name="notes"
                        className="bg-light p-2 border-0 w-100 px-4"
                        style={{ height: "75px" }}
                      />

                      {/* <ErrorMessage
                      name="notes"
                      component="div"
                      className="text-danger"
                    /> */}
                    </div>

                    <div className="d-flex">
                      {/* Attachments */}
                      <div className="d-flex flex-column m-1 col-6">
                        <label htmlFor="notes" className=" fw-bold text-dark">
                          {intl.formatMessage({ id: "Attachments" })}
                        </label>
                        <div className="bg-light-secondary p-3 ">
                          <input
                            type="file"
                            multiple
                            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                            onChange={handleFileChange}
                          />
                        </div>
                        {editProjectForm !== null && (
                          <button
                            className="btn btn-primary text-white rounded p-2 text-bold cursor-pointer my-1"
                            // onClick={() => showingAttachments(editProjectForm)}

                            onClick={(e) => handleClick(e, editProjectForm)}
                          >
                            {intl.formatMessage({
                              id: "View Current Attachments",
                            })}
                          </button>
                        )}
                      </div>
                      {/* Attachments */}

                      <div className="d-flex flex-column m-1 col-6">
                        <label htmlFor="category" className="fw-bold text-dark">
                          {intl.formatMessage({ id: "Category" })}
                        </label>
                        <Field
                          as="select"
                          id="category"
                          name="category"
                          disabled={!!viewProjectForm}
                          className="form-select p-2 rounded my-2 bg-light border-0"
                        >
                          <option value="">
                            {intl.formatMessage({ id: "Select Category" })}
                          </option>
                          {knownCategories
                            .reverse()
                            ?.map((i) => <option value={i}>{i}</option>)}
                        </Field>
                        <ErrorMessage
                          name="category"
                          component="div"
                          className="text-danger"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              {/* ---------------------------------------------------------------------3 milestone */}
              {!mileStoneUi ? (
                <>
                  <div className="">
                    <div
                      className="d-flex  justify-content-between my-1  gap-3 overflow-auto  p-1"
                      // style={{ height: 250 }}
                    >
                      {/* <img
                        src={"Ai%20Brain.jpg"}

                        alt="none"
                        height={60}
                        width={50}
                        className="shadow-sm rounded p-2"
                      /> */}
                      <div
                        className={`d-flex justify-content-center align-items-center shadow-sm shadow-sm rounded p-2 ${
                          selectedImage === null ? "border border-success" : ""
                        }`}
                        style={{ width: 50, height: 50 }}
                        onClick={() => setSelectedImage(null)}
                      >
                        <i
                          className="bi bi-ban-fill text-gray fs-1"
                          style={{
                            cursor: "pointer", // Make it clear the images are clickable
                            transform:
                              selectedImage === null
                                ? "scale(1.1)"
                                : "scale(1)", // Slight zoom effect
                            transition: "transform 0.2s ease", // Smooth transition
                          }}
                        >
                          {" "}
                        </i>
                      </div>

                      {allProjectTrackerImages?.map((item, index) => {
                        return (
                          <img
                            key={index} // Use unique id as the key
                            width={50}
                            height={50}
                            src={item}
                            alt="map"
                            onClick={() => setSelectedImage(item)} // Use item.id to set selected image
                            className={`shadow-sm rounded p-2 ${
                              selectedImage === item
                                ? "border border-success"
                                : ""
                            }`} // Highlight if selected
                            style={{
                              cursor: "pointer", // Make it clear the images are clickable
                              transform:
                                selectedImage === item
                                  ? "scale(1.1)"
                                  : "scale(1)", // Slight zoom effect
                              transition: "transform 0.2s ease", // Smooth transition
                            }}
                          />
                        );
                      })}
                      <FileUploadButton
                        name={"Upload project image"}
                        component={"projectTracker"}
                      />
                    </div>
                    <div
                      onClick={() => setMileStoneUi(true)}
                      className="bg-light-success shadow-sm border-dashed border-2 rounded justify-content-center d-flex align-item-center p-4 my-3 "
                    >
                      <h2 className="text-primary fw-bold cursor-pointer ">
                        {" "}
                        {intl.formatMessage({ id: "+ Add Milestone" })}
                      </h2>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <FieldArray name="projectTrackerMileStones">
                    {({ push, remove }) => (
                      <div>
                        <div className="d-flex justify-content-between">
                          <button
                            className="btn btn-dark text-white rounded p-2 px-5 text-bold cursor-pointer my-3"
                            onClick={() => setMileStoneUi(false)}
                          >
                            {intl.formatMessage({ id: "Back" })}
                          </button>
                          <div className="bg-light p-1 rounded d-flex flex-column justify-content-between ">
                            <div
                              className="d-flex  my-1  gap-3 overflow-auto  p-1"
                              // style={{ height: 250 }}
                            >
                              {/* <img
                        src={"Ai%20Brain.jpg"}

                        alt="none"
                        height={60}
                        width={50}
                        className="shadow-sm rounded p-2"
                      /> */}
                              <div
                                className={`d-flex justify-content-center align-items-center shadow-sm shadow-sm rounded p-2 ${
                                  selectedImage === null
                                    ? "border border-success"
                                    : ""
                                }`}
                                style={{ width: 50, height: 50 }}
                                onClick={() => setSelectedImage(null)}
                              >
                                <i
                                  className="bi bi-ban-fill text-gray fs-1"
                                  style={{
                                    cursor: "pointer", // Make it clear the images are clickable
                                    transform:
                                      selectedImage === null
                                        ? "scale(1.1)"
                                        : "scale(1)", // Slight zoom effect
                                    transition: "transform 0.2s ease", // Smooth transition
                                  }}
                                >
                                  {" "}
                                </i>
                              </div>

                              {allProjectTrackerImages?.map((item, index) => {
                                return (
                                  <img
                                    key={index} // Use unique id as the key
                                    width={50}
                                    height={50}
                                    src={item}
                                    alt="map"
                                    onClick={() => setSelectedImage(item)} // Use item.id to set selected image
                                    className={`shadow-sm rounded p-2 ${
                                      selectedImage === item
                                        ? "border border-success"
                                        : ""
                                    }`} // Highlight if selected
                                    style={{
                                      cursor: "pointer", // Make it clear the images are clickable
                                      transform:
                                        selectedImage === item
                                          ? "scale(1.1)"
                                          : "scale(1)", // Slight zoom effect
                                      transition: "transform 0.2s ease", // Smooth transition
                                    }}
                                  />
                                );
                              })}
                              <FileUploadButton
                                name={"Upload project image"}
                                component={"projectTracker"}
                              />
                            </div>

                            {/* <label htmlFor="fileField" className=" fw-bold text-dark">
                        File Upload
                      </label> */}
                            {/* <Field type="file" id="fileField" name="fileField" />
                      <ErrorMessage
                        name="fileField"
                        component="div"
                        className="text-danger"
                      /> */}
                            {/* <Button className="btn btn-primary w-100">
                        Upload your img
                      </Button> */}
                          </div>
                          <button
                            disabled={!!viewProjectForm}
                            type="button"
                            className="btn btn-success text-white rounded p-2 text-bold cursor-pointer my-3"
                            onClick={() =>
                              push({
                                milestoneDescription: "",
                                start_date: "",
                                end_date: "",
                                priority: "",
                                status: "",
                                category: "",
                                budget: "",
                                dateTime: new Date().getTime(),
                                duration: 0,
                                plannedEffort: 0.0,
                                spentEffort: 0.0,
                              })
                            }
                          >
                            {intl.formatMessage({ id: "+ Add Milestone" })}
                          </button>
                        </div>
                        <table className="w-100 rounded my-1 shadow-lg">
                          <thead>
                            <tr className="bg-light-primary text-primary rounded p-3">
                              <th
                                style={{ padding: "15px", textAlign: "left" }}
                              >
                                {intl.formatMessage({ id: "Milestone Name" })}
                              </th>
                              <th
                                style={{ padding: "15px", textAlign: "left" }}
                              >
                                {intl.formatMessage({ id: "From Date" })}
                              </th>
                              <th
                                style={{ padding: "15px", textAlign: "left" }}
                              >
                                {intl.formatMessage({ id: "End Date" })}
                              </th>
                              <th
                                style={{ padding: "15px", textAlign: "left" }}
                              >
                                {intl.formatMessage({ id: "Priority" })}
                              </th>
                              <th
                                style={{
                                  padding: "15px",
                                  textAlign: "left",
                                  width: "40px",
                                }}
                              >
                                {intl.formatMessage({ id: "Duration" })}
                              </th>
                              <th
                                style={{ padding: "10px", textAlign: "left" }}
                              >
                                {intl.formatMessage({ id: "Status" })}
                              </th>
                              <th
                                style={{ padding: "10px", textAlign: "left" }}
                              >
                                {intl.formatMessage({ id: "Budget" })}
                              </th>
                              <th
                                style={{ padding: "10px", textAlign: "left" }}
                              >
                                {intl.formatMessage({ id: "Actions" })}
                              </th>
                            </tr>
                          </thead>

                          <tbody>
                            {values?.projectTrackerMileStones.map(
                              (_, index) => (
                                <tr key={index}>
                                  <td style={{ padding: "10px" }}>
                                    <Field
                                      name={`projectTrackerMileStones[${index}].milestoneDescription`}
                                      placeholder={intl.formatMessage({
                                        id: "Milestone Name",
                                      })}
                                      className="p-2 rounded my-2  bg-light px-1 border-0 w-100"
                                      disabled={!!viewProjectForm}
                                      id="milestoneDescription"
                                    />
                                    <ErrorMessage
                                      name={`projectTrackerMileStones[${index}].milestoneDescription`}
                                      component="div"
                                      className="text-danger small"
                                    />
                                  </td>
                                  <td style={{ padding: "10px" }}>
                                    <Field
                                      name={`projectTrackerMileStones[${index}].start_date`}
                                      type="date"
                                      className="p-2 rounded my-2  bg-light px-1 border-0 w-100"
                                      disabled={!!viewProjectForm}
                                      placeholder={intl.formatMessage({
                                        id: "Start date",
                                      })}
                                      id="start_date"
                                    />

                                    <ErrorMessage
                                      name={`projectTrackerMileStones[${index}].start_date`}
                                      component="div"
                                      className="text-danger small"
                                    />
                                  </td>
                                  <td style={{ padding: "10px" }}>
                                    <Field
                                      name={`projectTrackerMileStones[${index}].end_date`}
                                      type="date"
                                      className="p-2 rounded my-2  bg-light px-1 border-0 w-100"
                                      disabled={!!viewProjectForm}
                                      id="end_date"
                                    />

                                    <ErrorMessage
                                      name={`projectTrackerMileStones[${index}].end_date`}
                                      component="div"
                                      className="text-danger small"
                                    />
                                  </td>
                                  <td style={{ padding: "10px" }}>
                                    {/* <Field

                                  name={`projectTrackerMileStones[${index}].priority`}

                                  type="number"
                                  className="p-2 px-2 rounded my-2  bg-light px-1 border-0 w-100"
                                /> */}
                                    <Field
                                      as="select"
                                      id="priority"
                                      name={`projectTrackerMileStones[${index}].priority`}
                                      disabled={!!viewProjectForm}
                                      placeholder={intl.formatMessage({
                                        id: "Select Priority....",
                                      })}
                                      className="p-2 px-2 rounded my-2  bg-light px-1 border-0 w-100"
                                    >
                                      <option value="">
                                        {intl.formatMessage({ id: "select" })}
                                      </option>
                                      <option value="high">
                                        {intl.formatMessage({ id: "high" })}
                                      </option>
                                      <option value="medium">
                                        {intl.formatMessage({ id: "medium" })}
                                      </option>
                                      <option value="low">
                                        {intl.formatMessage({ id: "low" })}
                                      </option>
                                    </Field>

                                    <ErrorMessage
                                      name={`projectTrackerMileStones[${index}].priority`}
                                      component="div"
                                      className="text-danger small"
                                    />
                                  </td>
                                  <td style={{ padding: "10px" }}>
                                    <Field
                                      name={`projectTrackerMileStones[${index}].duration`}
                                      type="number"
                                      placeholder={intl.formatMessage({
                                        id: "Duration",
                                      })}
                                      disabled={!!viewProjectForm}
                                      className="p-2 rounded my-2  bg-light px-1 border-0 w-100"
                                      id="duration"
                                    />

                                    <ErrorMessage
                                      name={`projectTrackerMileStones[${index}].duration`}
                                      component="div"
                                      className="text-danger small"
                                    />
                                  </td>
                                  <td style={{ padding: "10px" }}>
                                    <Field
                                      as="select"
                                      id="status"
                                      name={`projectTrackerMileStones[${index}].status`}
                                      disabled={!!viewProjectForm}
                                      className="p-2 px-2 rounded my-2  bg-light px-1 border-0 w-100"
                                      placeholder={intl.formatMessage({
                                        id: "Select Progress...",
                                      })}
                                    >
                                      <option value="">
                                        {intl.formatMessage({ id: "select" })}
                                      </option>
                                      <option value="New">
                                        {intl.formatMessage({ id: "New" })}
                                      </option>
                                      <option value="Planned">
                                        {intl.formatMessage({ id: "Planned" })}
                                      </option>
                                      <option value="Inactive">
                                        {intl.formatMessage({ id: "Inactive" })}
                                      </option>
                                      <option value="Ongoing">
                                        {intl.formatMessage({ id: "Ongoing" })}
                                      </option>
                                      <option value="InProgress">
                                        {intl.formatMessage({
                                          id: "InProgress",
                                        })}
                                      </option>
                                      <option value="Active">
                                        {intl.formatMessage({ id: "Active" })}
                                      </option>
                                      <option value="Done">
                                        {intl.formatMessage({ id: "Done" })}
                                      </option>
                                    </Field>

                                    <ErrorMessage
                                      name={`projectTrackerMileStones[${index}].status`}
                                      component="div"
                                      className="text-danger small"
                                    />
                                  </td>

                                  <td style={{ padding: "10px" }}>
                                    <Field
                                      disabled={!!viewProjectForm}
                                      name={`projectTrackerMileStones[${index}].budget`}
                                      type="number"
                                      placeholder={intl.formatMessage({
                                        id: "Budget",
                                      })}
                                      className="p-2 rounded my-2  bg-light px-1 border-0 w-100"
                                      id="budget"
                                    />

                                    <ErrorMessage
                                      name={`projectTrackerMileStones[${index}].budget`}
                                      component="div"
                                      className="text-danger small"
                                    />
                                  </td>
                                  <td style={{ padding: "10px" }}>
                                    <button
                                      type="button"
                                      disabled={!!viewProjectForm}
                                      onClick={() => remove(index)}
                                      className="btn btn-danger text-white rounded p-2 text-bold cursor-pointer"
                                    >
                                      <MdOutlineDelete />
                                    </button>
                                  </td>
                                </tr>
                              ),
                            )}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </FieldArray>
                </>
              )}

              {viewProjectForm === null && (
                <>
                  <div className="bg-white shadow-sm   mt-4 rounded w-100 d-flex justify-content-end p-3 align-item-end ">
                    {/* Submit Button */}
                    <Button
                      className="btn btn-secondary mx-2"
                      onClick={() => resetForm()}
                    >
                      {intl?.formatMessage({ id: "Clear" })}
                    </Button>
                    <Button
                      className="btn btn-primary "
                      type="submit"
                      disabled={!!viewProjectForm}
                    >
                      {intl?.formatMessage({ id: "Submit" })}
                    </Button>
                  </div>
                </>
              )}
            </Form>
          </>
        )}
      </Formik>
      <Modal show={supplierModal} onHide={handleCloseModalSupplier}>
        <Modal.Header closeButton>
          <Modal.Title>
            {intl.formatMessage({ id: "Please select a supplier" })}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group controlId="selectField">
              <Form.Select
                value={selectedValue || ""}
                onChange={handleSelectChange}
              >
                <option value="">
                  {intl.formatMessage({ id: "Select an option" })}
                </option>
                {data?.data?.map((item) => (
                  <option key={item?.id} value={item?.id}>
                    {item?.displayName}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseModalSupplier}>
            {intl.formatMessage({ id: "Close" })}
          </Button>
          <Button
            variant="primary"
            // onClick={() => alert(`Selected: ${selectedValue}`)}
            onClick={() => {
              selectedSupplierToUpdate();
            }}
            // type="submit"
          >
            Submit
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal show={showAttachmentsModal} onHide={handleCloseModal}>
        <Modal.Header closeButton>
          <Modal.Title>
            <FormattedMessage id="PROJECT_NAME" /> :{" "}
            {showAttachmentsProjectData?.title}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="d-flex flex-wrap align-items-start justify-content-center">
            {attachmentsData?.length === 0 ? (
              <div>
                <h3>
                  <FormattedMessage id="No Documents Available" />
                </h3>
                <p></p>
                <FormattedMessage id="Add documents to show here" />
              </div>
            ) : (
              <>
                {attachmentsData?.map((item, index) => (
                  <a
                    key={index}
                    href={item}
                    download={`attachment-${index}.jpg`}
                  >
                    <img
                      width={100}
                      height={100}
                      src={item}
                      alt="attachment"
                      className="shadow-sm rounded p-2 m-3"
                    />
                  </a>
                ))}
              </>
            )}
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseModal}>
            <FormattedMessage id="CLOSE" />
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default ProjectCreatePage;
