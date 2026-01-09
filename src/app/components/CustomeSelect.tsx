import { AxiosError } from "axios";
import { useEffect, useState, useRef } from "react";
import { IoMdCheckmark, IoMdCloseCircle } from "react-icons/io";
import Select from "react-select";
import { addNew } from "../modules/auth/core/_requests";

export const CustomCreatableSelect = ({
  select,
  options: initialOptions,
  value,
  onChange,
  placeholder,
  label,
  name,
  formik,
  styles,
  isClearable = true,
}) => {
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customValue, setCustomValue] = useState("");
  const [internalOptions, setInternalOptions] = useState(initialOptions || []);
  const selectRef: any = useRef(null);

  // Update internal options when prop changes
  useEffect(() => {
    if (initialOptions) {
      setInternalOptions((prevOptions) => {
        // Merge initialOptions with any custom options we've added
        const customOptions = prevOptions.filter(
          (option) =>
            !initialOptions.some((initOpt) => initOpt.value === option.value) &&
            option.value !== "add-new",
        );
        return [...initialOptions, ...customOptions];
      });
    }
  }, [initialOptions]);

  // Create options with "Add New" at the end
  const optionsWithAddNew = [
    ...internalOptions,
    { value: "add-new", label: "+ Add New" },
  ];

  // Handle dropdown change
  const handleChange = (selectedOption) => {
    if (selectedOption?.value === "add-new") {
      setShowCustomInput(true);
    } else {
      setShowCustomInput(false);
      onChange(selectedOption);
    }
  };

  const addCallApi = async (newOption) => {
    try {
      const { data: custom } = await addNew({ [name]: newOption.value });
      console.log("API response:", custom);
    } catch (error) {
      console.error("API error:", error);
      if (error instanceof AxiosError) {
        // Handle error
      }
    }
  };

  // Handle saving the new value
  const handleSave = () => {
    if (customValue.trim()) {
      const newOption = { value: customValue, label: customValue };

      // Update local options state with the new option
      const updatedOptions = [
        ...internalOptions.filter((opt) => opt.value !== "add-new"),
        newOption,
      ];
      setInternalOptions(updatedOptions);

      // Log for debugging
      console.log("Added new option:", newOption);
      console.log("Updated options:", updatedOptions);

      // Update parent component state
      onChange(newOption);

      // Reset the input field
      setCustomValue("");
      setShowCustomInput(false);

      // Force a re-render of Select by updating a ref
      if (selectRef.current) {
        // Force update by setting a temp state
        setTimeout(() => {
          // This timeout ensures the React state has updated before
          // we try to interact with the Select component
          if (selectRef.current) {
            selectRef.current.select.openMenu();
            selectRef.current.select.closeMenu();
          }
        }, 0);
      }

      // Call API to save the new option
      addCallApi(newOption);
    }
  };

  // Handle canceling the custom input
  const handleCancel = () => {
    setCustomValue("");
    setShowCustomInput(false);
    onChange(null);
  };

  // Find the current selected option in our options list (including newly added ones)
  const selectedOption = value
    ? internalOptions.find((opt) => opt.value === value) || {
        value,
        label: value,
      }
    : null;

  return (
    <div className="fv-row mb-0">
      {!showCustomInput ? (
        <Select
          ref={selectRef}
          className=""
          options={optionsWithAddNew}
          value={selectedOption}
          onChange={handleChange}
          styles={styles}
          isClearable={isClearable}
          placeholder={placeholder}
          menuIsOpen={undefined}
        />
      ) : (
        <div className="d-flex align-items-center">
          <input
            type="text"
            value={customValue}
            onChange={(e) => setCustomValue(e.target.value)}
            placeholder={placeholder}
            className="form-control bg-white"
            style={{ width: "80%", marginRight: "10px" }}
            autoFocus
          />
          <button
            type="button"
            onClick={handleSave}
            className="btn btn-sm text-success me-2"
            style={{ padding: "5px" }}
          >
            <IoMdCheckmark size={20} />
          </button>
          <button
            type="button"
            onClick={handleCancel}
            className="btn btn-sm text-danger"
            style={{ padding: "5px" }}
          >
            <IoMdCloseCircle size={20} />
          </button>
        </div>
      )}

      {formik.touched[name] && formik.errors[name] && (
        <div className="fv-plugins-message-container">
          <div className="text-danger validation">
            <span role="alert">{formik.errors[name]}</span>
          </div>
        </div>
      )}
    </div>
  );
};
