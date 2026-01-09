import React, { useEffect, useMemo, useState } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as yup from "yup";
import "../GHGTabsComponnet.scss";
import { useGetAllLeafNodes } from "@/app/pages/Organisation-setup/api/api";
import { useAuth } from "@/app/modules/auth";
import { FaXmark } from "react-icons/fa6";

import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import toast from "react-hot-toast";
import {
  AddANewGenericRowApiCall,
  CategroyNames,
  getCategorysData,
  getScopesData,
  ScopeNames,
  useCreateNewGenericRowDataCalculator,
} from "../../api";
import { IoMdArrowRoundBack, IoMdCheckmark } from "react-icons/io";
import Modal from "react-bootstrap/Modal";
import { Response } from "../../../../../_metronic/helpers/crud-helper/models";
import { MdOutlineKeyboardDoubleArrowRight, MdYard } from "react-icons/md";
import { useIntl } from "react-intl";
import { TbTableFilled } from "react-icons/tb";
import { value } from "valibot";
import graphIcon from "../../../../../../assets/bar-graph.png";
import { FaCalculator } from "react-icons/fa";
import { useQuery } from "@tanstack/react-query";

const GenericCalculatorsForm = ({
  selectedRows,
  onAddRow,
  generic,
  editData,
  genericScope,
  refetechGenericData,
  addComeBackToGrid,
  setIsForm,
  refetchGenericDashboardJobTrigger,
}) => {
  const intl = useIntl();

  console.log(editData, "editData");

  const { currentUser, setIsloader } = useAuth();
  const [showInput, setShowInput] = useState(false);
  const [showInputScope, setShowInputScope] = useState(false);

  const [showInputSub, setShowInputSub] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [inputValueScope, setInputValueScope] = useState("");

  const [inputValueSub, setInputValueSub] = useState("");

  const [mTvalueAfterCal, setMTvalueAfterCal] = useState(0);
  const [ownStateForCalEdit, setOwnStateForCalEdit] = useState(false);
  const [isDropdownClicked, setIsDropdownClicked] = useState(false);
  const [locationDescription, setLocationDescription] = useState("");
  const [subcategoryCreateState, setSubCategoryCreateState] = useState(null);
  const [emCreateState, setEmCreateState] = useState(null);
  const [unitsCreateState, setUnitsCreateState] = useState(null);
  const [saveContinueState, setSaveContinueState] = useState("");
  const [approachDiff, setApproachDiff] = useState(
    editData != null ? editData?.approach : "Mass Based",
  );

  console.log(subcategoryCreateState, "subcategoryCreateState");
  const [show, setShow] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState(
    editData != null ? editData?.category : "",
  );

  const [selectedScope, setSelectedScope] = useState(
    editData != null ? editData?.scopeType : "scope1",
  );

  const [selectedCategoryuniqValue, setSelectedCategoryUniqValue] = useState(
    editData != null ? editData?.subCategory : "",
  );

  const validationSchema = yup.object().shape({
    sourceId: yup
      .string()
      .required(intl.formatMessage({ id: "SOURCE_ID_REQUIRED" }))
      .trim(intl.formatMessage({ id: "WHITESPACE_NOT_ALLOWED" })),

    sourceDescription: yup
      .number()
      .required(intl.formatMessage({ id: "LOCATION_REQUIRED" })),

    year: yup.date().required(intl.formatMessage({ id: "YEAR_REQUIRED" })),
    month: yup.string().required(intl.formatMessage({ id: "MONTH_REQUIRED" })),
    approach: yup
      .string()
      .required(intl.formatMessage({ id: "APPROACH_REQUIRED" })),
    scopeType: yup
      .string()
      .required(intl.formatMessage({ id: "SCOPE_REQUIRED" })),
    units: yup.string().required(intl.formatMessage({ id: "UNITS_REQUIRED" })),
    subCategoryValue: yup
      .number()
      .required(intl.formatMessage({ id: "VALUE_REQUIRED" })),
    emissionFactor: yup
      .number()
      .required(intl.formatMessage({ id: "EMISSION_FACTOR_REQUIRED" })),
  });

  const validationSchemaSubCategory = yup.object({
    subCategory: yup
      .string()
      .trim(intl.formatMessage({ id: "WHITESPACE_NOT_ALLOWED" }))
      .required(intl.formatMessage({ id: "SUBCATEGORY_REQUIRED" }))
      .min(1, intl.formatMessage({ id: "SUBCATEGORY_CANNOT_BE_WHITESPACE" })),
    units: yup.string().required(intl.formatMessage({ id: "UNITS_REQUIRED" })),
    emissionFactor: yup
      .number()
      .required(intl.formatMessage({ id: "EMISSION_FACTOR_REQUIRED" })),
  });

  console.log(emCreateState, unitsCreateState, "kook");

  const { data: orgTenantData } = useGetAllLeafNodes(
    currentUser?.tenantId,
    currentUser?.userId,
  );

  const { data: categoryAllData, refetch: categoryAllDataRefetch } = useQuery({
    queryKey: ["genericCategory", selectedScope, currentUser?.tenantId],
    queryFn: () =>
      getCategorysData({
        tenantId: String(currentUser?.tenantId),
        scope: selectedScope,
      }),
    refetchOnWindowFocus: false,
    staleTime: 1000000,
  });

  const { data: scopeAllData, refetch: scopeAllDataRefetch } = useQuery({
    queryKey: ["genericScope", selectedScope, currentUser?.tenantId],
    queryFn: () =>
      getScopesData({
        tenantId: String(currentUser?.tenantId),
      }),
    refetchOnWindowFocus: false,
    staleTime: 1000000,
  });

  console.log("scopeAllData", scopeAllData);

  const { mutateAsync, isError, error } = CategroyNames();
  const {
    mutateAsync: addScopeName,
    isError: scopeError,
    error: ScopeE,
  } = ScopeNames();

  const { mutateAsync: addANewGenericRow } = AddANewGenericRowApiCall();
  const { mutateAsync: claculateNewGenericRow, isPending } =
    useCreateNewGenericRowDataCalculator();

  useEffect(() => {
    if (isError) {
      if (error.message == "Request failed with status code 409") {
        toast.error(intl.formatMessage({ id: "ERROR_CANNOT_ADD_SAME_UNIT" }));
      }
    }
  }, [isError, error]);

  const handleSelectChangeSubcategory = (e, form) => {
    setShow(true);
    const subCategory = e.target.value;
    const emissionFactor = e.target.selectedOptions[0].getAttribute(
      "data-emissionfactor",
    );
    const units = e.target.selectedOptions[0].getAttribute("data-units");

    setSubCategoryCreateState(subCategory);
    setEmCreateState(emissionFactor);
    setUnitsCreateState(units);

    if (subCategory === "add-new") {
      setShowInputSub(true);
      form.setFieldValue("subCategory", "");
      form.setFieldValue("emissionFactor", "");
      form.setFieldValue("units", "");
    } else {
      setShowInputSub(false);
      if (subCategory && units && emissionFactor) {
        form.setFieldValue("subCategory", subCategory);
        form.setFieldValue("emissionFactor", emissionFactor);
        form.setFieldValue("units", units);
      } else {
        form.setFieldValue("subCategory", "");
        form.setFieldValue("emissionFactor", "");
        form.setFieldValue("units", "");
      }
    }
  };

  const handleInputChange = (e) => {
    setInputValue(e.target.value);
  };
  const handleInputChangeScope = (e) => {
    setInputValueScope(e.target.value);
  };

  const handleInputChangeSub = (e) => {
    setInputValueSub(e.target.value);
  };

  const handleSaveClick = async (form) => {
    try {
      if (inputValue.trimStart().length > 0) {
        const result = await mutateAsync({
          category: inputValue,
          tenantId: currentUser?.tenantId,
          scope: selectedScope,
        });
        console.log("Mutation result:", result);
        toast.success(intl.formatMessage({ id: "New category is saved" }));
        categoryAllDataRefetch();
        setInputValue("");
        setShowInput(false);
        setSelectedCategory(inputValue);
        form.setFieldValue("category", inputValue);
      } else {
        toast.error(intl.formatMessage({ id: "Please Type Category Name" }));
      }
    } catch (e) {
      console.error("Error during mutation:", e);
    }
  };

  const handleSaveClickScope = async (form) => {
    try {
      if (inputValueScope.trimStart().length > 0) {
        const result = await addScopeName({
          tenantId: currentUser?.tenantId,
          category: "CALCULATOR_SCOPE",
          categoryValue: inputValueScope,
        });
        console.log("Mutation result:", result);
        toast.success(intl.formatMessage({ id: "New Scope is saved" }));
        scopeAllDataRefetch();
        setInputValueScope("");
        setShowInputScope(false);
        setSelectedScope(inputValueScope);
        form.setFieldValue("scopeType", inputValueScope);
      } else {
        toast.error(intl.formatMessage({ id: "Please Type Scope Name" }));
      }
    } catch (e) {
      console.error("Error during mutation:", e);
    }
  };

  useEffect(() => {
    if (editData) {
      setSubCategoryCreateState(editData.subCategory || "");
      setEmCreateState(editData.emissionFactor || "");
      setUnitsCreateState(editData.units || "");
      setSelectedCategory(editData.category || "");
      setSelectedScope(editData.scopeType || "scope1");
    }
  }, [editData]);

  const handleSaveClickSub = async (values, { resetForm }) => {
    try {
      if (selectedCategory !== "" && selectedCategory !== "add-new") {
        if (values?.subCategory !== selectedCategory) {
          if (values?.subCategory.trimStart().length > 0) {
            const result = await mutateAsync({
              ...values,
              category: selectedCategory,
              tenantId: currentUser?.tenantId,
              scope: selectedScope,
            });
            toast.success(
              intl.formatMessage({ id: "New Subcategory is saved" }),
            );
            categoryAllDataRefetch();
            setInputValueSub("");
            setShowInputSub(false);
            setSubCategoryCreateState(values?.subCategory);
            setEmCreateState(values?.emissionFactor);
            setUnitsCreateState(values?.units);
            setIsDropdownClicked(false);
            resetForm();
          } else {
            toast.error(
              intl.formatMessage({ id: "Please Type All Values Correctly " }),
            );
          }
        } else {
          toast.error(
            intl.formatMessage({
              id: "category and subCategory both should not be same",
            }),
          );
        }
      } else {
        toast.error(
          intl.formatMessage({ id: "Please Select Category Value " }),
        );
      }
    } catch (error) {
      console.error("Error during mutation:", error);
      toast.error(intl.formatMessage({ id: "Something went wrong" }));
    }
  };

  const handleCancelClick = () => {
    setInputValueSub("");
    setShowInput(false);
    setShowInputScope(false);
    setInputValue("");
    setShowInputSub(false);
    setIsDropdownClicked(false);
    setInputValueScope("");
  };

  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().toLocaleString("default", { month: "long" });

  const leafElementsData = useMemo(() => {
    if (!orgTenantData) {
      return [];
    }

    return orgTenantData?.map((data) => ({
      id: data.id,
      description: data.locationName,
    }));
  }, [orgTenantData]);
  console.log(orgTenantData, "orgData");

  const capitalizeMonth = (month) => {
    if (month) {
      return month.charAt(0).toUpperCase() + month.slice(1).toLowerCase();
    }
    return "";
  };

  const initialValues = {
    sourceId: editData?.sourceId || "123",
    sourceDescription:
      editData?.sourceDescription ||
      (leafElementsData && leafElementsData.length > 0)
        ? leafElementsData[0].id
        : "",
    year: editData?.year || currentYear,
    month: capitalizeMonth(editData?.month) || currentMonth,
    approach: editData?.approach || approachDiff,
    mtOfCo2Equivalent: editData?.mtOfCo2Equivalent || undefined,
    scopeType: editData?.scopeType || selectedScope,
    category: editData?.category || selectedCategory,
    subCategory: editData?.subCategory || "",
    units: editData?.units || "",
    emissionFactor: editData?.emissionFactor || "",
    subCategoryValue: editData?.subCategoryValue || undefined,
  };

  const handleSelectChange = (e, form) => {
    setShowInputScope(false);
    const uniqValueForDiff =
      e.target.selectedOptions[0].getAttribute("data-units");
    const value = e.target.value;
    setSelectedCategoryUniqValue(uniqValueForDiff);
    setSelectedCategory(value);
    form.setFieldValue("category", value);
    if (value === "add-new") {
      setShowInput(true);
      form.setFieldValue("category", "");
    } else {
      setShowInput(false);
      form.setFieldValue("units", "");
      form.setFieldValue("emissionFactor", "");
    }
  };

  const handleSelectChangeScope = (e, form) => {
    console.log(selectedScope);
    setShowInput(false);
    const value = e.target.value;
    setSelectedScope(value);
    form.setFieldValue("scopeType", value);
    if (value === "add-new-scope") {
      setShowInputScope(true);
      form.setFieldValue("scopeType", "");
    } else {
      setShowInputScope(false);
    }
  };

  const newListZero: any[] = [];
  const newListNonZero: any[] = [];

  const categoriesOuterKeys = categoryAllData
    ? Object.keys(categoryAllData)
    : [];

  for (const outerKey in categoryAllData) {
    if (outerKey === "0") {
      const nestedKeys = Object?.keys(categoryAllData[outerKey]);
      newListZero.push(...nestedKeys);
    } else {
      const nestedKeys = Object?.keys(categoryAllData[outerKey]);
      newListNonZero.push(...nestedKeys);
    }
  }

  const newListZeroScope: any[] = [];
  const newListNonZeroScope: any[] = [];

  const scopeOuterKeys = scopeAllData?.lookupData
    ? Object.keys(scopeAllData?.lookupData)
    : [];

  console.log(scopeOuterKeys, "scopeOuterKeys");

  for (const outerKey in scopeAllData?.lookupData) {
    if (outerKey === "0") {
      const nestedKeys = Object?.values(scopeAllData?.lookupData[outerKey]);
      newListZeroScope.push(nestedKeys);
    } else {
      const nestedKeys = Object?.values(scopeAllData?.lookupData[outerKey]);
      newListNonZeroScope.push(nestedKeys);
    }
  }
  console.log(newListZero, "newListZeroScope");
  console.log(newListNonZero, "newListNonZeroScope");

  console.log(newListZeroScope[0], "newListZeroScope");
  console.log(newListNonZeroScope[0], "newListZeroScope1");

  const YearPicker = ({ field, form }) => {
    return (
      <DatePicker
        selected={field.value ? new Date(field.value, 0) : null}
        onChange={(date) => form.setFieldValue(field.name, date?.getFullYear())}
        showYearPicker
        dateFormat="yyyy"
        placeholderText={intl.formatMessage({ id: "SELECT_YEAR_PLACEHOLDER" })}
        className="w-100"
      />
    );
  };

  const MonthPicker = ({ field, form }) => {
    const selectedDate = field.value
      ? new Date(new Date().getFullYear(), field.value)
      : null;

    return (
      <DatePicker
        selected={selectedDate}
        onChange={(date) => form.setFieldValue(field.name, date?.getUTCMonth())}
        showMonthYearPicker
        dateFormat="MMMM"
        placeholderText={intl.formatMessage({ id: "SELECT_MONTH_PLACEHOLDER" })}
        className="w-100"
      />
    );
  };

  const saveAndContinueSateFunction = () => {
    setSaveContinueState(editData == null ? "saveAndContinue" : "");
  };
  const saveAndExitSateFunction = () => {
    setSaveContinueState("");
  };

  const onSubmit = async (values, { resetForm, setFieldValue }) => {
    let idForEdit = editData?.id;
    try {
      const payload2 = {
        ...values,
        id: idForEdit,
        location: leafElementsData.find(
          (option) => Number(option?.id) == Number(values?.sourceDescription),
        )?.description,
        tenantId: currentUser?.tenantId,
        sourceDescription: Number(values?.sourceDescription),
        mtOfCo2Equivalent: mTvalueAfterCal,
      };

      await addANewGenericRow(payload2);

      if (editData?.id == null) {
        toast.success(intl.formatMessage({ id: "Row Added Successfully" }));
      } else {
        toast.success(intl.formatMessage({ id: "Row Updated Successfully" }));
      }

      resetForm();
      setFieldValue("subCategory", "");
      setFieldValue("units", "");
      setFieldValue("subCategoryValue", "");
      setFieldValue("emissionFactor", "");
      setSelectedCategory(editData != null ? editData?.category : "");

      saveContinueState === "" &&
        (editData?.id == null
          ? addComeBackToGrid("add")
          : addComeBackToGrid("edit"));

      setMTvalueAfterCal(0);
      setSaveContinueState("");
      refetchGenericDashboardJobTrigger();
      refetechGenericData();
    } catch (error) {
      console.error("Error during mutation:", error);
      toast.error(intl.formatMessage({ id: "Something went wrong" }));
    }
  };

  const initialValuesSubCategory = {
    subCategory: "",
    units: approachDiff === "Spend Based" ? "Dollars" : "",
    emissionFactor: undefined,
  };

  const calculateTheValue = async (values) => {
    if (
      values?.emissionFactor !== undefined &&
      values?.category !== "" &&
      values?.units !== "" &&
      values?.subCategory !== undefined &&
      values?.subCategoryValue !== undefined
    ) {
      const payload = {
        emissionFactor: Number(values?.emissionFactor),
        ...values,
      };
      try {
        const result = await claculateNewGenericRow(payload);
        setOwnStateForCalEdit(true);
        setMTvalueAfterCal(result?.data?.mtOfCo2Equivalent);
      } catch (error) {
        console.log(error);
      }
    } else {
      toast.error(
        intl.formatMessage({
          id: "PLEASE_FILL_ALL_REQUIRED_FIELDS_FOR_CALCULATION",
        }),
      );
    }
  };

  const categoryFunctionForShowingThreeValues = () => {
    setIsDropdownClicked(false);
  };

  const handleDropdownClick = () => {
    setIsDropdownClicked((prev) => !prev);
  };
  const handleDropdownClick2 = () => {
    setIsDropdownClicked(false);
  };

  const sortCategoriesByTenantId = (data) => {
    const categories = Object.keys(data);

    const tenantIdZero: any[] = [];
    const otherTenants: any[] = [];

    categories.forEach((key) => {
      const hasTenantIdZero = data[key]?.some((item) => item.tenantId === "0");

      if (hasTenantIdZero) {
        tenantIdZero.push(key);
      } else {
        otherTenants.push(key);
      }
    });

    const sortedTenantIdZero = tenantIdZero.sort((a, b) => a.localeCompare(b));
    const sortedOtherTenants = otherTenants.sort((a, b) => a.localeCompare(b));

    return [...sortedTenantIdZero, ...sortedOtherTenants];
  };

  const renderCategoryNames = (sortedKeys) => {
    return sortedKeys.map((key) => (
      <option key={key} value={key}>
        {key}
      </option>
    ));
  };

  return (
    <>
      <div className="d-flex w-100 mt-3 flex-sm-column flex-md-column flex-lg-row justify-content-between">
        <div className="w-sm-100 w-md-100 w-lg-100">
          <div className="card  justify-content-start align-items-start shadow-sm p-4">
            <div className="d-flex gap-1 justify-content-center align-items-center ">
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
                onClick={() => setIsForm(false)}
              >
                <IoMdArrowRoundBack
                  className="fs-1 mt-1"
                  style={{
                    fontSize: "1.5rem",
                    color: "#59636E",
                  }}
                />
              </div>
              <div
                className="text-muted  fs-6 generictext p-2"
                onClick={() => setIsForm(false)}
              >
                <TbTableFilled />
                {intl.formatMessage({ id: "Generic Calculator Table" })}
              </div>
              <div className="arrows m-0">
                <MdOutlineKeyboardDoubleArrowRight />
              </div>
              {editData !== null ? (
                <div className=" m-0 newrecord fs-6  ">
                  {intl.formatMessage({ id: "Edit Record" })}
                </div>
              ) : (
                <div className=" m-0 newrecord fs-6 text-capitalize ">
                  {intl.formatMessage({ id: "Add New Record" })}
                </div>
              )}
            </div>
          </div>
          <div className="form-card shadow-sm">
            <Formik
              initialValues={initialValues}
              validationSchema={validationSchema}
              onSubmit={onSubmit}
            >
              {({ values, setFieldValue }) => (
                <Form>
                  <div className="d-flex justify-content-around">
                    <div className="first">
                      <div className="form-field">
                        <label htmlFor="scopeType">
                          {intl.formatMessage({ id: "Scope" })}
                        </label>

                        <Field as="select" name="scopeType">
                          {({ field, form }) => (
                            <>
                              {!showInputScope && (
                                <>
                                  <select
                                    {...field}
                                    value={selectedScope || ""}
                                    onChange={(e) =>
                                      handleSelectChangeScope(e, form)
                                    }
                                    onKeyDown={(e) => {
                                      if (
                                        e.key === "ArrowUp" ||
                                        e.key === "ArrowDown"
                                      ) {
                                        e.preventDefault();
                                      }
                                    }}
                                  >
                                    <option value="">
                                      {intl.formatMessage({
                                        id: "Please Select",
                                      })}
                                    </option>
                                    {newListZeroScope[0]?.length !== 0 &&
                                      newListZeroScope[0]?.map((key) => (
                                        <option
                                          key={key}
                                          value={key}
                                          data-units={"zero"}
                                          className="text-success-for-mac"
                                        >
                                          {key}
                                        </option>
                                      ))}
                                    {newListNonZeroScope[0]?.length !== 0 &&
                                      newListNonZeroScope[0]?.map((key) => (
                                        <option
                                          key={key}
                                          value={key}
                                          data-units={"nonzero"}
                                          className="text-dark"
                                        >
                                          {key}
                                        </option>
                                      ))}
                                    <option
                                      className="text-primary text-capitalize"
                                      value="add-new-scope"
                                    >
                                      {intl.formatMessage({ id: "+ Add New" })}
                                    </option>
                                  </select>
                                </>
                              )}
                              {showInputScope && (
                                <div className="w-75 d-flex">
                                  <input
                                    type="text"
                                    value={inputValueScope}
                                    onChange={handleInputChangeScope}
                                    placeholder={intl.formatMessage({
                                      id: "Type new scope...",
                                    })}
                                    className="w-75 mx-4"
                                  />
                                  <div className="d-flex justify-content-end my-1 gap-2">
                                    <button
                                      type="button"
                                      onClick={handleSaveClickScope}
                                      className="btn1"
                                    >
                                      <IoMdCheckmark />
                                    </button>
                                    <button
                                      type="button"
                                      className="btn2"
                                      onClick={handleCancelClick}
                                    >
                                      <FaXmark onClick={handleCancelClick} />
                                    </button>
                                  </div>
                                </div>
                              )}
                            </>
                          )}
                        </Field>
                      </div>
                      <ErrorMessage
                        name="scopeType"
                        component="div"
                        className="error-message"
                      />

                      <div className="form-field my-6">
                        <label> {intl.formatMessage({ id: "Approach" })}</label>
                        <Field
                          as="select"
                          name="approach"
                          onChange={(e) => {
                            setApproachDiff(e.target.value);
                            values.approach = e.target.value;
                            setSelectedCategory("");
                            setFieldValue("category", "");
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                              e.preventDefault();
                            }
                          }}
                        >
                          <option value="">
                            {intl.formatMessage({ id: "Please Select" })}
                          </option>
                          <option value="Mass Based">
                            {intl.formatMessage({ id: "Mass Based" })}
                          </option>
                          <option value="Spend Based">
                            {intl.formatMessage({ id: "Spend Based" })}
                          </option>
                        </Field>
                      </div>
                      <ErrorMessage
                        name="approach"
                        component="div"
                        className="error-message"
                      />

                      <div className="form-field">
                        <label>{intl.formatMessage({ id: "Month" })}</label>
                        <Field
                          as="select"
                          name="month"
                          onKeyDown={(e) => {
                            if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                              e.preventDefault();
                            }
                          }}
                        >
                          <option value="">
                            {intl.formatMessage({ id: "Please Select" })}
                          </option>
                          <option value="January">
                            {intl.formatMessage({ id: "January" })}
                          </option>
                          <option value="February">
                            {intl.formatMessage({ id: "February" })}
                          </option>
                          <option value="March">
                            {intl.formatMessage({ id: "March" })}
                          </option>
                          <option value="April">
                            {intl.formatMessage({ id: "April" })}
                          </option>
                          <option value="May">
                            {intl.formatMessage({ id: "May" })}
                          </option>
                          <option value="June">
                            {intl.formatMessage({ id: "June" })}
                          </option>
                          <option value="July">
                            {intl.formatMessage({ id: "July" })}
                          </option>
                          <option value="August">
                            {intl.formatMessage({ id: "August" })}
                          </option>
                          <option value="September">
                            {intl.formatMessage({ id: "September" })}
                          </option>
                          <option value="October">
                            {intl.formatMessage({ id: "October" })}
                          </option>
                          <option value="November">
                            {intl.formatMessage({ id: "November" })}
                          </option>
                          <option value="December">
                            {intl.formatMessage({ id: "December" })}
                          </option>
                        </Field>
                      </div>
                      <ErrorMessage
                        name="month"
                        component="div"
                        className="error-message"
                      />

                      <ErrorMessage
                        name="category"
                        component="div"
                        className="error-message"
                      />

                      <div className="form-field">
                        <label>
                          {" "}
                          {intl.formatMessage({ id: "Subcategory" })}
                        </label>
                        <Field as="select" name="subCategory">
                          {({ field, form }) => (
                            <>
                              {!showInputSub && (
                                <>
                                  <select
                                    {...field}
                                    value={form.values.subCategory}
                                    onChange={(e) =>
                                      handleSelectChangeSubcategory(e, form)
                                    }
                                    onClick={() => handleDropdownClick()}
                                    onBlur={() => handleDropdownClick2()}
                                    onKeyDown={(e) => {
                                      if (
                                        e.key === "ArrowUp" ||
                                        e.key === "ArrowDown"
                                      ) {
                                        e.preventDefault();
                                      }
                                    }}
                                  >
                                    <option value="">
                                      {" "}
                                      {intl.formatMessage({
                                        id: "Please Select",
                                      })}
                                    </option>
                                    <option
                                      value=""
                                      className="text-info bg-secondary font-weight-bold"
                                    >
                                      <b>
                                        {" "}
                                        {intl.formatMessage({
                                          id: "S-Category | E-Factor | Units",
                                        })}
                                      </b>
                                    </option>

                                    {selectedCategory &&
                                      selectedCategory !== "add-new" &&
                                      categoryAllData?.[
                                        selectedCategoryuniqValue === "zero" ||
                                        currentUser?.tenantId == 0
                                          ? categoriesOuterKeys[0]
                                          : categoriesOuterKeys[1]
                                      ]?.[selectedCategory]
                                        ?.filter(
                                          (item) =>
                                            (approachDiff === "Spend Based" &&
                                              item?.units === "Dollars") ||
                                            (approachDiff !== "Spend Based" &&
                                              item?.units !== "Dollars"),
                                        )
                                        ?.map((item, index) => (
                                          <option
                                            key={index}
                                            value={item?.subCategory}
                                            data-emissionfactor={
                                              item?.emissionFactor
                                            }
                                            data-units={item?.units}
                                          >
                                            {isDropdownClicked
                                              ? `${item?.subCategory} | ${item?.emissionFactor} | ${item?.units}`
                                              : `${item?.subCategory}`}{" "}
                                          </option>
                                        ))}

                                    {selectedCategory && !showInput && (
                                      <option
                                        className="m-3 text-primary text-capitalize font-weight-bold"
                                        value="add-new"
                                      >
                                        {intl.formatMessage({
                                          id: "+ Add New",
                                        })}
                                      </option>
                                    )}
                                  </select>
                                </>
                              )}
                              {selectedCategory && showInputSub && (
                                <div>
                                  <Modal
                                    show={show}
                                    onHide={() => handleCancelClick()}
                                    dialogClassName="modal-90w"
                                    aria-labelledby="example-custom-modal-styling-title"
                                    backdrop="static"
                                    keyboard={false}
                                  >
                                    <Modal.Header closeButton>
                                      <Modal.Title id="example-custom-modal-styling-title">
                                        {intl.formatMessage({
                                          id: "CATEGORY_MODAL_TITLE",
                                        })}
                                        : {selectedCategory}
                                      </Modal.Title>
                                    </Modal.Header>
                                    <Modal.Body>
                                      <Formik
                                        initialValues={initialValuesSubCategory}
                                        validationSchema={
                                          validationSchemaSubCategory
                                        }
                                        onSubmit={handleSaveClickSub}
                                      >
                                        <Form className="form-container">
                                          <div className="form-group1">
                                            <label
                                              htmlFor="subCategory"
                                              className="form-label1"
                                            >
                                              {intl.formatMessage({
                                                id: "Subcategory",
                                              })}
                                            </label>
                                            <Field
                                              name="subCategory"
                                              type="text"
                                              className="form-input1"
                                            />
                                          </div>
                                          <ErrorMessage
                                            name="subCategory"
                                            component="div"
                                            className="error-message"
                                          />

                                          <div className="form-group1">
                                            <label
                                              htmlFor="emissionFactor"
                                              className="form-label1"
                                            >
                                              {intl.formatMessage({
                                                id: "Emission Factor",
                                              })}
                                            </label>
                                            <Field
                                              name="emissionFactor"
                                              type="number"
                                              className="form-input1"
                                            />
                                          </div>
                                          <ErrorMessage
                                            name="emissionFactor"
                                            component="div"
                                            className="error-message"
                                          />

                                          <div className="form-group1">
                                            <label
                                              htmlFor="units"
                                              className="form-label1"
                                            >
                                              {intl.formatMessage({
                                                id: "SubCategory Units",
                                              })}
                                            </label>
                                            {approachDiff === "Spend Based" ? (
                                              <>
                                                <Field
                                                  as="select"
                                                  name="units"
                                                  className="form-select1"
                                                >
                                                  <option value="Dollars">
                                                    {intl.formatMessage({
                                                      id: "Dollars",
                                                    })}
                                                  </option>
                                                </Field>
                                              </>
                                            ) : (
                                              <>
                                                <Field
                                                  as="select"
                                                  name="units"
                                                  className="form-select1"
                                                  onKeyDown={(e) => {
                                                    if (
                                                      e.key === "ArrowUp" ||
                                                      e.key === "ArrowDown"
                                                    ) {
                                                      e.preventDefault();
                                                    }
                                                  }}
                                                >
                                                  <>
                                                    <option value="">
                                                      {intl.formatMessage({
                                                        id: "Please Select",
                                                      })}
                                                    </option>
                                                    <option value="Therm">
                                                      {intl.formatMessage({
                                                        id: "Therm",
                                                      })}
                                                    </option>
                                                    <option value="Gallons">
                                                      {intl.formatMessage({
                                                        id: "Gallons",
                                                      })}
                                                    </option>
                                                    <option value="Barrels">
                                                      {intl.formatMessage({
                                                        id: "Barrels",
                                                      })}
                                                    </option>
                                                    <option value="KG">
                                                      {intl.formatMessage({
                                                        id: "Kilo Grams",
                                                      })}
                                                    </option>
                                                    <option value="vehicle-miles">
                                                      {intl.formatMessage({
                                                        id: "vehicle-miles",
                                                      })}
                                                    </option>
                                                    <option value="passenger-miles">
                                                      {intl.formatMessage({
                                                        id: "passenger-miles",
                                                      })}
                                                    </option>
                                                    <option value="ton-miles">
                                                      {intl.formatMessage({
                                                        id: "ton-miles",
                                                      })}
                                                    </option>
                                                    <option value="g">
                                                      {intl.formatMessage({
                                                        id: "g",
                                                      })}
                                                    </option>
                                                    <option value="lb">
                                                      {intl.formatMessage({
                                                        id: "lb",
                                                      })}
                                                    </option>
                                                    <option value="mt">
                                                      {intl.formatMessage({
                                                        id: "mt",
                                                      })}
                                                    </option>
                                                    <option value="T">
                                                      {intl.formatMessage({
                                                        id: "T",
                                                      })}
                                                    </option>
                                                    <option value="pt">
                                                      {intl.formatMessage({
                                                        id: "pt",
                                                      })}
                                                    </option>
                                                    <option value="MMBtu">
                                                      {intl.formatMessage({
                                                        id: "MMBtu",
                                                      })}
                                                    </option>
                                                    <option value="gram">
                                                      {intl.formatMessage({
                                                        id: "gram",
                                                      })}
                                                    </option>
                                                    <option value="Metricton">
                                                      {intl.formatMessage({
                                                        id: "Metricton",
                                                      })}
                                                    </option>
                                                    <option value="ton-miles">
                                                      {intl.formatMessage({
                                                        id: "ton-miles",
                                                      })}
                                                    </option>
                                                    <option value="gal">
                                                      {intl.formatMessage({
                                                        id: "gal",
                                                      })}
                                                    </option>
                                                    <option value="SCF">
                                                      {intl.formatMessage({
                                                        id: "SCF",
                                                      })}
                                                    </option>

                                                    <option value="Short Ton">
                                                      {intl.formatMessage({
                                                        id: "Short Ton",
                                                      })}
                                                    </option>
                                                    <option value="kilogram (kg)">
                                                      {intl.formatMessage({
                                                        id: "kilogram (kg)",
                                                      })}
                                                    </option>
                                                    <option value="pounds (lb)">
                                                      {intl.formatMessage({
                                                        id: "pounds (lb)",
                                                      })}
                                                    </option>
                                                    <option value="gram (g)">
                                                      {intl.formatMessage({
                                                        id: "gram (g)",
                                                      })}
                                                    </option>
                                                    <option value="metric ton">
                                                      {intl.formatMessage({
                                                        id: "metric ton",
                                                      })}
                                                    </option>
                                                    <option value="metric ton">
                                                      {intl.formatMessage({
                                                        id: "kWh",
                                                      })}
                                                    </option>
                                                  </>
                                                </Field>
                                              </>
                                            )}
                                          </div>
                                          <ErrorMessage
                                            name="units"
                                            component="div"
                                            className="error-message"
                                          />
                                          <div className="d-flex justify-content-end my-1">
                                            <button
                                              type="submit"
                                              className="form-submit-btn mx-1"
                                            >
                                              {intl.formatMessage({
                                                id: "Submit",
                                              })}
                                            </button>
                                            <button
                                              type="button"
                                              className="form-cancel-btn"
                                              onClick={handleCancelClick}
                                            >
                                              {intl.formatMessage({
                                                id: "CANCEL",
                                              })}
                                            </button>
                                          </div>
                                        </Form>
                                      </Formik>
                                    </Modal.Body>
                                  </Modal>
                                </div>
                              )}
                            </>
                          )}
                        </Field>
                      </div>
                      <ErrorMessage
                        name="subCategory"
                        component="div"
                        className="error-message"
                      />

                      <div className="form-field">
                        <label>{intl.formatMessage({ id: "Units" })}</label>
                        <Field name="units" />
                      </div>
                      <ErrorMessage
                        name="units"
                        component="div"
                        className="error-message"
                      />
                    </div>
                    <div className="second">
                      <div className="form-field">
                        <label>{intl.formatMessage({ id: "Location" })}</label>
                        <Field
                          as="select"
                          name="sourceDescription"
                          onChange={(e) => {
                            const selectedOptionId = e.target.value;
                            setFieldValue(
                              "sourceDescription",
                              selectedOptionId,
                            );
                            const selectedOption = leafElementsData?.find(
                              (option) =>
                                parseInt(option?.id) ===
                                parseInt(selectedOptionId),
                            );
                            setLocationDescription(selectedOption?.description);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                              e.preventDefault();
                            }
                          }}
                        >
                          <option value="">
                            {intl.formatMessage({ id: "Please Select" })}
                          </option>
                          {leafElementsData?.map((option) => (
                            <option key={option?.id} value={option?.id}>
                              {option?.description}
                            </option>
                          ))}
                        </Field>
                      </div>
                      <ErrorMessage
                        name="sourceDescription"
                        component="div"
                        className="error-message"
                      />

                      <div className="form-field">
                        <label>{intl.formatMessage({ id: "Year" })}</label>
                        <Field name="year" component={YearPicker} />
                      </div>
                      <ErrorMessage
                        name="year"
                        component="div"
                        className="error-message"
                      />

                      <div className="form-field">
                        <label>{intl.formatMessage({ id: "CATEGORY" })}</label>

                        <Field as="select" name="category">
                          {({ field, form }) => (
                            <>
                              {!showInput && (
                                <>
                                  <select
                                    {...field}
                                    value={selectedCategory || ""}
                                    onChange={(e) =>
                                      handleSelectChange(e, form)
                                    }
                                    onClick={
                                      categoryFunctionForShowingThreeValues
                                    }
                                    onKeyDown={(e) => {
                                      if (
                                        e.key === "ArrowUp" ||
                                        e.key === "ArrowDown"
                                      ) {
                                        e.preventDefault();
                                      }
                                    }}
                                  >
                                    <option value="">
                                      {intl.formatMessage({
                                        id: "Please Select",
                                      })}
                                    </option>

                                    {newListZero.length !== 0 &&
                                      newListZero?.map((key) => (
                                        <option
                                          key={key}
                                          value={key}
                                          data-units={"zero"}
                                          className="text-success-for-mac"
                                        >
                                          {key.replace(
                                            /([a-z])([A-Z])/g,
                                            "$1 $2",
                                          )}
                                        </option>
                                      ))}
                                    {newListNonZero.length !== 0 &&
                                      newListNonZero?.map((key) => (
                                        <option
                                          key={key}
                                          value={key}
                                          data-units={"nonzero"}
                                          className="text-dark"
                                        >
                                          {key.replace(
                                            /([a-z])([A-Z])/g,
                                            "$1 $2",
                                          )}
                                        </option>
                                      ))}
                                    {categoryAllData && (
                                      <>
                                        <option
                                          className="text-primary font-weight-bold"
                                          value="add-new"
                                        >
                                          <p className=" font-weight-bold">
                                            {" "}
                                            {intl.formatMessage({
                                              id: "+ Add New",
                                            })}
                                          </p>
                                        </option>
                                      </>
                                    )}
                                  </select>
                                </>
                              )}
                              {showInput && (
                                <div className="w-75 d-flex">
                                  <input
                                    type="text"
                                    value={inputValue}
                                    onChange={handleInputChange}
                                    placeholder={intl.formatMessage({
                                      id: "TYPE_NEW_CATEGORY_PLACEHOLDER",
                                    })}
                                    className="w-75 mx-3"
                                  />
                                  <div className="d-flex justify-content-end my-1 gap-2">
                                    <button
                                      type="button"
                                      onClick={handleSaveClick}
                                      className="btn1"
                                    >
                                      <IoMdCheckmark />
                                    </button>
                                    <button
                                      type="button"
                                      className="btn2"
                                      onClick={handleCancelClick}
                                    >
                                      <FaXmark onClick={handleCancelClick} />
                                    </button>
                                  </div>
                                </div>
                              )}
                            </>
                          )}
                        </Field>
                      </div>

                      <div
                        className={`form-field ${currentUser?.tenantId !== 0 && "mt-5"}`}
                      >
                        <label>
                          {intl.formatMessage({ id: "Emission Factor" })}
                        </label>
                        <Field type="number" name="emissionFactor" />
                      </div>
                      <ErrorMessage
                        name="emissionFactor"
                        component="div"
                        className="error-message"
                      />
                      <div className="form-field">
                        <label> {intl.formatMessage({ id: "Value" })}</label>
                        <Field
                          type="number"
                          name="subCategoryValue"
                          onWheel={(e) => e.target.blur()}
                          onBlur={() => calculateTheValue(values)}
                        />
                      </div>
                      <ErrorMessage
                        name="subCategoryValue"
                        component="div"
                        className="error-message"
                      />
                    </div>
                  </div>
                  <br />
                  <br />
                  <div className="d-flex w-100">
                    <div className="d-flex justify-content-end align-items-end w-50">
                      <>
                        <div className="d-flex justify-content-end align-items-center">
                          <>
                            <img height={15} src={graphIcon} alt="graph" />
                          </>
                          <h3 className="m-0 text-dark-light fs-2 mx-1">
                            {intl.formatMessage({ id: "Calculated value" })}
                          </h3>

                          <div className="d-flex justify-content-start align-items-center">
                            <h3 className="px-2 m-0 fs-1">
                              {editData == null || ownStateForCalEdit
                                ? mTvalueAfterCal.toFixed(2)
                                : parseInt(editData?.mtOfCo2Equivalent).toFixed(
                                    2,
                                  )}
                            </h3>
                            <div className="bg-light-primary border-primary border  rounded-4 p-1 text-primary">
                              <p className="my-1 mx-4 d-flex align-items-center justify-content-center gap-2 text-primary">
                                <p className="m-0 text-primary">
                                  {intl.formatMessage({ id: "MT of CO2e" })}
                                </p>
                              </p>
                            </div>
                          </div>
                        </div>
                      </>
                    </div>
                    <div className="w-50 d-flex justify-content-end">
                      <button
                        onClick={() => setIsForm(false)}
                        className="btn btn-secondary  my-0 mx-1"
                      >
                        {intl.formatMessage({ id: "AUTH.GENERAL.BACK_BUTTON" })}
                      </button>
                      {mTvalueAfterCal === 0 || mTvalueAfterCal === null ? (
                        <>
                          <>
                            <button
                              type="submit"
                              onClick={() => saveAndContinueSateFunction()}
                              disabled={editData?.mtOfCo2Equivalent === 0}
                              className="submit-button btn btn- mx-1 w-25 text-white"
                              style={{ background: "#49D6C0" }}
                            >
                              {intl.formatMessage({
                                id: "Save and Continue",
                              })}
                            </button>
                            <button
                              type="submit"
                              onClick={() => saveAndExitSateFunction()}
                              disabled={editData?.mtOfCo2Equivalent === 0}
                              className="submit-button btn btn-primary mx-1 w-25 text-white"
                              style={{ background: "#5796F7" }}
                            >
                              {intl.formatMessage({ id: "Save and Exit" })}
                            </button>
                          </>
                        </>
                      ) : (
                        <>
                          <>
                            <button
                              type="submit"
                              onClick={() => saveAndContinueSateFunction()}
                              className="submit-button btn-info  mx-1 w-25 text-white"
                              style={{ background: "#49D6C0" }}
                            >
                              {intl.formatMessage({
                                id: "Save and Continue",
                              })}
                            </button>
                            <button
                              type="submit"
                              onClick={() => saveAndExitSateFunction()}
                              className="submit-button btn btn- mx-1 w-25 text-white"
                              style={{ background: "#5796F7" }}
                            >
                              {intl.formatMessage({ id: "Save and Exit" })}
                            </button>
                          </>
                        </>
                      )}
                    </div>
                  </div>
                </Form>
              )}
            </Formik>
          </div>
        </div>
      </div>
    </>
  );
};

export default GenericCalculatorsForm;
