import React, { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "react-bootstrap";
import { Formik, Field, ErrorMessage, Form as FormikForm } from "formik";
import { useIntl, FormattedMessage } from "react-intl";
import { FaPaperclip, FaArrowsAlt, FaTimes } from "react-icons/fa";
import * as Yup from "yup";
import toast from "react-hot-toast";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/app/modules/auth";
import {
  AddProjectRowApiCall,
  fetchProjectCategories,
} from "@/app/pages/projecttracker/api";
import "./CustomDraggableModal.css"; // Import the custom CSS file

// Validation Schema
const validationSchema = (intl: any) =>
  Yup.object({
    projectName: Yup.string()
      .min(
        3,
        intl.formatMessage({
          id: "Project name must be at least 3 characters",
        }),
      )
      .required(intl.formatMessage({ id: "Project name is required" })),
    category: Yup.string().required(
      intl.formatMessage({ id: "Category is required" }),
    ),
  });

const ProjectFormModal = ({
  show,
  onHide,
  searchParams,
  setSearchParams,
  projectName,
}) => {
  const intl = useIntl();
  const { currentUser } = useAuth();
  const { mutateAsync: addNewProject } = AddProjectRowApiCall();

  // Draggable modal state
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const modalRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Reset position when modal is opened/closed
  useEffect(() => {
    if (show) {
      setPosition({ x: 0, y: 0 });
      setIsDragging(false);
      // Reset container position immediately
      if (containerRef.current) {
        containerRef.current.style.transform = "translate(-50%, -50%)";
      }
    }
  }, [show]);

  // Update modal position
  useEffect(() => {
    if (containerRef.current && show) {
      if (position.x === 0 && position.y === 0) {
        // Reset to center when no custom position
        containerRef.current.style.transform = "translate(-50%, -50%)";
      } else {
        // Apply custom position when dragging
        const transform = `translate(calc(-50% + ${position.x}px), calc(-50% + ${position.y}px))`;
        containerRef.current.style.transform = transform;
      }
    }
  }, [position, show]);

  // Add/remove dragging class
  useEffect(() => {
    if (modalRef.current) {
      if (isDragging) {
        modalRef.current.classList.add("is-dragging");
      } else {
        modalRef.current.classList.remove("is-dragging");
      }
    }
  }, [isDragging]);

  // Drag handlers
  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        target.closest(".custom-modal-header") &&
        !target.closest(".custom-close-button")
      ) {
        setIsDragging(true);
        setDragStart({
          x: e.clientX - position.x,
          y: e.clientY - position.y,
        });
        e.preventDefault();
        e.stopPropagation();
      }
    },
    [position],
  );

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (isDragging && containerRef.current) {
        const newX = e.clientX - dragStart.x;
        const newY = e.clientY - dragStart.y;

        // Get viewport and modal dimensions
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;
        const modalRect = containerRef.current.getBoundingClientRect();
        const modalWidth = modalRect.width;
        const modalHeight = modalRect.height;

        // Calculate constraints
        const minX = -(modalWidth / 2) + 50; // Keep 50px visible on left
        const maxX = viewportWidth - modalWidth / 2 - 50; // Keep 50px visible on right
        const minY = -(modalHeight / 2) + 50; // Keep 50px visible on top
        const maxY = viewportHeight - 40; // Only keep 40px visible
        // Apply constraints
        const constrainedX = Math.max(minX, Math.min(newX, maxX));
        const constrainedY = Math.max(minY, Math.min(newY, maxY));

        setPosition({ x: constrainedX, y: constrainedY });
      }
    },
    [isDragging, dragStart],
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Add global mouse event listeners
  useEffect(() => {
    if (isDragging) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      document.addEventListener("selectstart", preventDefault); // Prevent text selection

      return () => {
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
        document.removeEventListener("selectstart", preventDefault);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  const preventDefault = (e: Event) => e.preventDefault();

  // Handle ESC key to close modal
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && show) {
        onHide();
      }
    };

    if (show) {
      document.addEventListener("keydown", handleEscape);
      return () => document.removeEventListener("keydown", handleEscape);
    }
  }, [show, onHide]);

  // Handle backdrop click
  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === modalRef.current) {
      onHide();
    }
  };

  // Fetch dynamic project categories
  const {
    data: projectCategoriesData,
    isLoading: categoriesLoading,
    isError: categoriesError,
  } = useQuery({
    queryKey: ["project-categories", currentUser?.tenantId],
    queryFn: () => fetchProjectCategories(currentUser?.tenantId as number),
    enabled: !!currentUser?.tenantId && show, // Only fetch when modal is open
    retry: 0,
  });

  // Map the dynamic categories from the API response
  const dynamicCategories: string[] =
    projectCategoriesData && Array.isArray(projectCategoriesData)
      ? projectCategoriesData.map((item: any) => item.categoryValue)
      : [];

  // Fallback categories if dynamic data is empty
  const fallbackCategories = ["Other"];

  // Use dynamic categories if available, otherwise use fallback
  const knownCategories = dynamicCategories.length
    ? dynamicCategories
    : fallbackCategories;

  const handleSubmitProject = async (values, formikHelpers) => {
    try {
      // Convert date strings to epoch (like in ProjectCreatePage)
      const convertDateToEpoch = (dateString) => {
        return dateString
          ? new Date(dateString).getTime()
          : new Date().getTime();
      };

      // Create payload matching ProjectCreatePage structure
      const payload = {
        title: values.projectName,
        description: values.description || "",
        validFrom: convertDateToEpoch(values.DueDate) || new Date().getTime(),
        validTo:
          convertDateToEpoch(values.DueDate) ||
          new Date(new Date().setMonth(new Date().getMonth() + 1)).getTime(),
        notes: "",
        criticality: "medium", // Default value
        status: "New", // Default value
        category: values.category,
        cost_estimated: values.target ? Number(values.target) : 0,
        cost_actual: 0, // Default value
        imageUrl: null, // Default value
        childTenantId: null,
        tenantId: currentUser?.tenantId,

        // Default stakeholder (current user)
        projectTrackerStakeHolders: [
          {
            userId: currentUser?.userId,
          },
        ],

        // Default empty milestones
        projectTrackerMileStones: [],

        // Default notes structure
        projectTrackerNotes: [
          {
            notes: values.description || "",
            dateTime: new Date().getTime(),
          },
        ],

        // Default references
        projectTrackerReferences: [
          {
            reference: "DOC12345",
            documentType: "Contract",
          },
        ],

        // Default location (you might want to set this based on your needs)
        location: null,
      };

      console.log("Submitting payload:", payload);

      // Call the API
      await addNewProject(payload);

      // Clear the dashboard parameter from URL
      const newSearchParams = new URLSearchParams(searchParams);
      newSearchParams.delete("dashboard");
      setSearchParams(newSearchParams);

      // Reset form and show success message
      formikHelpers.resetForm();
      toast.success(intl.formatMessage({ id: "Project Added Successfully" }));

      // Close modal
      onHide();
    } catch (error) {
      console.error("Error creating project:", error);
      toast.error(intl.formatMessage({ id: "Something went wrong" }));
    }
  };

  // Initial Values
  const initialValues = {
    projectName: projectName || "",
    description: "",
    target: "",
    owner: "",
    DueDate: "",
    category: "",
    tags: "",
  };

  if (!show) return null;

  return (
    <div
      className={`custom-draggable-modal ${show ? "show" : ""}`}
      ref={modalRef}
      onClick={handleBackdropClick}
    >
      <div
        ref={containerRef}
        className="custom-modal-container"
        onClick={(e) => e.stopPropagation()} // Prevent backdrop click when clicking inside modal
        onMouseDown={handleMouseDown}
      >
        {/* Header */}
        <div className={`custom-modal-header ${isDragging ? "dragging" : ""}`}>
          <h4 className="custom-modal-title">
            <FaArrowsAlt className="custom-drag-indicator" />
            {intl.formatMessage({ id: "Create New Project" })}
            <small
              style={{ fontSize: "0.7em", marginLeft: "0.5rem", opacity: 0.75 }}
            >
              ({intl.formatMessage({ id: "Drag to move" })})
            </small>
          </h4>
          <button
            className="custom-close-button"
            onClick={onHide}
            type="button"
            aria-label="Close"
          >
            <FaTimes />
          </button>
        </div>

        <Formik
          initialValues={initialValues}
          validationSchema={validationSchema(intl)}
          onSubmit={(values, formikHelpers) => {
            handleSubmitProject(values, formikHelpers);
          }}
        >
          {({ handleChange, values, submitForm, isSubmitting }) => (
            <>
              {/* Body */}
              <div className="custom-modal-body">
                <FormikForm>
                  <div className="form-group">
                    <label htmlFor="projectName" className="form-label">
                      {intl.formatMessage({ id: "Project Name" })}
                      <span className="required">*</span>
                    </label>
                    <Field
                      type="text"
                      name="projectName"
                      className="form-control"
                      placeholder={intl.formatMessage({
                        id: "Enter project name",
                      })}
                      onChange={handleChange}
                    />
                    <ErrorMessage
                      name="projectName"
                      component="div"
                      className="text-danger"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="description" className="form-label">
                      {intl.formatMessage({ id: "Description" })}
                    </label>
                    <Field
                      as="textarea"
                      className="form-control"
                      name="description"
                      placeholder={intl.formatMessage({
                        id: "Enter project description",
                      })}
                      rows={3}
                      onChange={handleChange}
                    />
                    <ErrorMessage
                      name="description"
                      component="div"
                      className="text-danger"
                    />
                  </div>

                  <div className="row">
                    <div className="col-md-6">
                      <div className="form-group">
                        <label htmlFor="target" className="form-label">
                          {intl.formatMessage({ id: "Target" })}
                        </label>
                        <Field
                          type="number"
                          name="target"
                          className="form-control"
                          placeholder={intl.formatMessage({
                            id: "Enter Project Target",
                          })}
                          onChange={handleChange}
                        />
                        <ErrorMessage
                          name="target"
                          component="div"
                          className="text-danger"
                        />
                      </div>
                    </div>

                    <div className="col-md-6">
                      <div className="form-group">
                        <label htmlFor="owner" className="form-label">
                          {intl.formatMessage({ id: "Owner" })}
                        </label>
                        <Field
                          type="text"
                          name="owner"
                          className="form-control"
                          placeholder={intl.formatMessage({
                            id: "Enter Project Owner",
                          })}
                          onChange={handleChange}
                        />
                        <ErrorMessage
                          name="owner"
                          component="div"
                          className="text-danger"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="row">
                    <div className="col-md-6">
                      <div className="form-group">
                        <label htmlFor="DueDate" className="form-label">
                          {intl.formatMessage({ id: "Due Date" })}
                        </label>
                        <Field
                          type="date"
                          name="DueDate"
                          className="form-control"
                          onChange={handleChange}
                        />
                        <ErrorMessage
                          name="DueDate"
                          component="div"
                          className="text-danger"
                        />
                      </div>
                    </div>

                    <div className="col-md-6">
                      <div className="form-group">
                        <label htmlFor="category" className="form-label">
                          {intl.formatMessage({ id: "Category" })}
                          <span className="required">*</span>
                        </label>
                        <Field
                          as="select"
                          name="category"
                          className="form-control"
                          onChange={handleChange}
                        >
                          <option value="">
                            {intl.formatMessage({ id: "Select Category" })}
                          </option>
                          {categoriesLoading ? (
                            <option disabled>
                              {intl.formatMessage({ id: "Loading..." })}
                            </option>
                          ) : categoriesError ? (
                            <option disabled>
                              {intl.formatMessage({
                                id: "Error loading categories",
                              })}
                            </option>
                          ) : (
                            knownCategories.map((category, index) => (
                              <option key={index} value={category}>
                                {category}
                              </option>
                            ))
                          )}
                        </Field>
                        <ErrorMessage
                          name="category"
                          component="div"
                          className="text-danger"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="fileUpload" className="form-label">
                      {intl.formatMessage({ id: "Attachments" })}
                    </label>
                    <div className="input-group">
                      <span className="input-group-text">
                        <FaPaperclip />
                      </span>
                      <input
                        type="file"
                        className="form-control"
                        placeholder={intl.formatMessage({
                          id: "Choose file...",
                        })}
                        disabled
                      />
                    </div>
                    <small className="text-muted">
                      {intl.formatMessage({
                        id: "File upload functionality to be implemented",
                      })}
                    </small>
                  </div>

                  <div className="form-group">
                    <label htmlFor="Tags" className="form-label">
                      # {intl.formatMessage({ id: "Tags" })}
                    </label>
                    <Field
                      type="text"
                      name="tags"
                      className="form-control"
                      placeholder={intl.formatMessage({
                        id: "#2030; #Scope3",
                      })}
                      onChange={handleChange}
                    />
                    <ErrorMessage
                      name="Tags"
                      component="div"
                      className="text-danger"
                    />
                  </div>
                </FormikForm>
              </div>

              {/* Footer */}
              <div className="custom-modal-footer">
                <Button
                  variant="secondary"
                  onClick={onHide}
                  disabled={isSubmitting}
                  className="btn btn-secondary"
                >
                  {intl.formatMessage({ id: "Cancel" })}
                </Button>
                <Button
                  variant="primary"
                  onClick={submitForm}
                  disabled={isSubmitting || categoriesLoading}
                  className="btn btn-primary"
                >
                  {isSubmitting
                    ? intl.formatMessage({ id: "Adding..." })
                    : intl.formatMessage({ id: "ADD" })}
                </Button>
              </div>
            </>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default ProjectFormModal;
