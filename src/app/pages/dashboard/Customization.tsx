import React, { useEffect, useState, useRef } from "react";
import { useIntl } from "react-intl";
import { useDashboard } from "./dashboards";

export const toAbsoluteUrl = (pathname: string) => {
  const baseURL = import.meta.env.BASE_URL;
  let url = pathname;
  if (baseURL === "/") {
    return url;
  }
  return baseURL + url;
};

export const Customization = ({
  updateOrder,
  order,
}: {
  updateOrder: (value: any) => void;
  order: string[];
}) => {
  const { options } = useDashboard();
  const intl = useIntl();
  const [selectedOptions, setSelectedOptions] = useState<string[]>(order);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectAllChecked, setSelectAllChecked] = useState(
    selectedOptions.length === options.length,
  );
  const [sorted, setSorted] = useState<"asc" | "desc">("asc");
  const [filteredOptions, setFilteredOptions] = useState(options);
  const [isDropdownVisible, setIsDropdownVisible] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selectAllChecked) {
      setSelectedOptions(options.map((option) => option.value));
    } else {
      setSelectedOptions(order);
    }
  }, [selectAllChecked, order, options]);

  const toggleSelectAll = () => {
    setSelectAllChecked((prevState) => !prevState);
  };

  const handleCheckboxChange = (value: string) => {
    setSelectedOptions((prevOptions) => {
      const updatedOptions = prevOptions.includes(value)
        ? prevOptions.filter((option) => option !== value)
        : [...prevOptions, value];

      const allOptionsSelected = updatedOptions.length === options.length;
      setSelectAllChecked(allOptionsSelected);

      return updatedOptions;
    });
  };

  const handleSubmit = () => {
    updateOrder(selectedOptions);
    setIsDropdownVisible(false); // Hide dropdown after applying changes
    window.location.reload();
  };

  const handleSort = () => {
    const sortedOptions = [...filteredOptions].sort((a, b) => {
      const titleA = intl.formatMessage({ id: a.title }).toLowerCase();
      const titleB = intl.formatMessage({ id: b.title }).toLowerCase();
      if (sorted === "asc") {
        return titleA.localeCompare(titleB);
      } else {
        return titleB.localeCompare(titleA);
      }
    });
    setSorted(sorted === "asc" ? "desc" : "asc");
    setFilteredOptions(sortedOptions);
  };

  const handleFilterOptions = () => {
    const filtered = options.filter((option) =>
      intl
        .formatMessage({ id: option.title })
        .toLowerCase()
        .includes(searchTerm.toLowerCase()),
    );
    setFilteredOptions(filtered);
  };

  useEffect(() => {
    handleFilterOptions();
  }, [searchTerm, options]); // Update filteredOptions when searchTerm or options change

  const toggleDropdown = () => {
    setIsDropdownVisible((prevState) => !prevState);
  };

  const handleClickOutside = (event: MouseEvent) => {
    if (
      dropdownRef.current &&
      !dropdownRef.current.contains(event.target as Node)
    ) {
      setIsDropdownVisible(false);
    }
  };

  useEffect(() => {
    if (isDropdownVisible) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isDropdownVisible]);

  return (
    <div
      className="dropdown my-auto d-flex gap-3 justify-content-end"
      ref={dropdownRef}
      style={{ position: "relative" }}
    >
      <button
        className="btn btn-light btn-active-light-primary btn-sm dropdown-toggle"
        type="button"
        onClick={toggleDropdown}
        aria-expanded={isDropdownVisible}
      >
        {intl.formatMessage({ id: "Customize" })}
      </button>
      {isDropdownVisible && (
        <div
          className="dropdown-menu menu menu-sub menu-sub-dropdown dropdown-menu-end p-4"
          style={{
            width: 250,
            height: 300,
            overflowX: "hidden",
            overflowY: "scroll",
            display: "flex",
            position: "absolute",
            top: "100%",
            zIndex: 900,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", width: "100%" }}>
            <input
              type="text"
              placeholder={intl.formatMessage({ id: "Search..." })}
              className="form-control mb-2"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <img
              src={toAbsoluteUrl("/SortingButton.svg")}
              style={{ height: 45, marginLeft: "8px", cursor: "pointer" }}
              onClick={handleSort}
            />
          </div>
          <div
            className="d-flex my-2 cursor-pointer"
            role="button"
            onClick={toggleSelectAll}
          >
            <input
              type="checkbox"
              className="me-4"
              checked={selectAllChecked}
              readOnly
            />
            {selectAllChecked ? "Unselect All" : "Select All"}
          </div>
          {filteredOptions.map((option) => {
            const isChecked = selectedOptions.includes(option.value);
            return (
              <div
                className="d-flex my-2 cursor-pointer"
                role="button"
                key={option.value}
                onClick={() => handleCheckboxChange(option?.value)}
              >
                <input
                  type="checkbox"
                  className="me-4"
                  value={option.value}
                  checked={isChecked}
                  readOnly
                />
                {intl.formatMessage({ id: option.title })}
              </div>
            );
          })}
          <button
            className="btn btn-primary btn-sm mt-2"
            onClick={handleSubmit}
          >
            {intl.formatMessage({ id: "Apply" })}
          </button>
        </div>
      )}
    </div>
  );
};
