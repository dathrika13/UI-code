import { useEffect, useMemo, useRef, useState } from "react";
import { useIntl } from "react-intl";
import threeDots from "/ThreeDots.png";
import { DualListBox } from "./dualListItem";
import { HiOutlineDotsVertical } from "react-icons/hi";
import { useAuth } from "../modules/auth";
import { useGetAllLeafNodes } from "../pages/Organisation-setup/api/api";
import toast from "react-hot-toast";
import "./FilterByLocation.css"; // Import the CSS file
import { useNavigate, useSearchParams } from "react-router-dom";
import ProjectFormModal from "../modules/environment/ProjectFormModal";

interface FilterByLocationProps {
  selectedLoc: any;
  setSelectedLoc: (data: any) => void;
  location: any;
  setShowInsight: (val: boolean) => void;
  dashboardName: string;
}

function FilterByLocation({
  selectedLoc,
  setSelectedLoc,
  location,
  setShowInsight,
  dashboardName,
}: FilterByLocationProps) {
  const intl = useIntl();
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [selectedItems, setSelectedItems] = useState<any>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showLocationFilter, setShowLocationFilter] = useState(false);
  const [dualListKey, setDualListKey] = useState(0);
  const { currentUser } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const allData = useMemo(() => {
    if (!location) {
      return [];
    }
    return getAllLocations(location, currentUser?.tenantId);
  }, [location, currentUser?.tenantId]);

  // Available items (calculated based on what's NOT selected)
  const availableItems = useMemo(() => {
    const selectedIds = new Set(selectedItems.map((item: any) => item.id));
    return allData.filter((item) => !selectedIds.has(item.id));
  }, [allData, selectedItems]);

  // Split data and set states
  useEffect(() => {
    if (allData.length === 0) {
      setSelectedItems([]);
      setSelectedLoc([]);
      return;
    }

    // Always take first 5 items as selected (or all if less than 5)
    const initialSelected = allData.slice(0, Math.min(5, allData.length));
    setSelectedItems(initialSelected);

    // Convert to the format expected by setSelectedLoc
    const LocId = initialSelected.map((el) => ({
      id: el.id,
      locationName: el.tag,
    }));

    console.log("Initial LocId", LocId);
    setSelectedLoc(LocId);

    // Force DualListBox to re-render with new data
    setDualListKey((prev) => prev + 1);
  }, [allData]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
        setShowLocationFilter(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  console.log(selectedItems, "selectedItems");
  console.log(availableItems, "availableItems");
  console.log(selectedLoc, "selectedLoc");

  const handleDualListChange = (newSelectedItems: any[]) => {
    setSelectedItems(newSelectedItems);
  };

  const applyFilter = () => {
    // Check if selectedItems array is empty or null/undefined
    if (!selectedItems || selectedItems.length === 0) {
      toast.error(
        intl.formatMessage({ id: "Please select at least one location" }),
      );
      return;
    }

    const LocId = selectedItems.map((el) => ({
      id: el.id,
      locationName: el.tag,
    }));

    console.log("Applied LocId", LocId);
    setSelectedLoc(LocId);
    setShowLocationFilter(false);
    setShowDropdown(false);
  };

  const handleMenuItemClick = (option: string) => {
    if (option === "Compare by location") {
      setShowLocationFilter(true);
      setShowDropdown(false);
    } else if (option === "Create new project") {
      console.log("Create new project clicked");
      // searchParams.set("dashboard", dashboardName);
      setShowProjectModal(true);
      // setSearchParams(searchParams);
      // setShowInsight(true);
      setShowDropdown(false);
    } else if (option === "Add Notes") {
      console.log("Add Notes clicked");
      toast.error(intl.formatMessage({ id: "Access Restricted" }));
      setShowDropdown(false);
    } else if (option === "Edit") {
      // console.log("Edit clicked");
      // toast.error(intl.formatMessage({ id: "Access Restricted" }));
      navigate(`/measure/Environmental/generic?cal=${dashboardName}`);
      setShowDropdown(false);
    }
  };

  const closeLocationFilter = () => {
    setShowLocationFilter(false);
  };

  return (
    <div className="container filter-location-container" ref={dropdownRef}>
      <div className="d-inline-block menu-sub-dropdown form-select-solid filter-dropdown-wrapper">
        <div className="rounded possition-relative three-dots-trigger">
          <img
            src={threeDots}
            alt=""
            className="three-dots-icon"
            onClick={() => setShowDropdown(!showDropdown)}
          />
        </div>

        {/* Main Dropdown Menu */}
        {showDropdown && !showLocationFilter && (
          <div className="filter-dropdown-menu">
            {/* Compare By Location */}
            <div
              className="dropdown-item-custom"
              onClick={() => handleMenuItemClick("Compare by location")}
            >
              <div className="dropdown-icon-container icon-compare">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M3 3V21H21" className="dropdown-icon-compare" />
                  <path
                    d="M7 12V17H10V12H7Z"
                    className="dropdown-icon-compare"
                  />
                  <path
                    d="M11 8V17H14V8H11Z"
                    className="dropdown-icon-compare"
                  />
                  <path
                    d="M15 5V17H18V5H15Z"
                    className="dropdown-icon-compare"
                  />
                  <path
                    d="M20 2C20 3.105 19.105 4 18 4S16 3.105 16 2C16 0.895 16.895 0 18 0S20 0.895 20 2Z"
                    className="dropdown-icon-compare"
                  />
                  <path d="M18 4V6" className="dropdown-icon-compare" />
                </svg>
              </div>
              <div className="dropdown-item-content">
                <div className="dropdown-item-title">
                  {intl.formatMessage({ id: "Compare by location" })}
                </div>
                <div className="dropdown-item-subtitle">
                  {intl.formatMessage({ id: "View data across locations" })}
                </div>
              </div>
            </div>

            {/* Divider */}
            <hr className="my-1 dropdown-divider" />

            {/* Create New Project */}
            <div
              className="dropdown-item-custom"
              onClick={() => handleMenuItemClick("Create new project")}
            >
              <div className="dropdown-icon-container icon-create">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M12 2V22M2 12H22" className="dropdown-icon-create" />
                </svg>
              </div>
              <div className="dropdown-item-content">
                <div className="dropdown-item-title">
                  {intl.formatMessage({ id: "Create New Project" })}
                </div>
                <div className="dropdown-item-subtitle">
                  {intl.formatMessage({ id: "Start a new project" })}
                </div>
              </div>
            </div>

            {/* Add Notes */}
            <div
              className="dropdown-item-custom"
              onClick={() => handleMenuItemClick("Add Notes")}
            >
              <div className="dropdown-icon-container icon-notes">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M11 4H4C3.46957 4 2.96086 4.21071 2.58579 4.58579C2.21071 4.96086 2 5.46957 2 6V20C2 20.5304 2.21071 21.0391 2.58579 21.4142C2.96086 21.7893 3.46957 22 4 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V13"
                    className="dropdown-icon-notes"
                  />
                  <path
                    d="M18.5 2.49998C18.8978 2.10216 19.4374 1.87866 20 1.87866C20.5626 1.87866 21.1022 2.10216 21.5 2.49998C21.8978 2.89781 22.1213 3.43737 22.1213 3.99998C22.1213 4.56259 21.8978 5.10216 21.5 5.49998L12 15L8 16L9 12L18.5 2.49998Z"
                    className="dropdown-icon-notes"
                  />
                </svg>
              </div>
              <div className="dropdown-item-content">
                <div className="dropdown-item-title">
                  {intl.formatMessage({ id: "Add Notes" })}
                </div>
                <div className="dropdown-item-subtitle">
                  {intl.formatMessage({ id: "Add comments or notes" })}
                </div>
              </div>
            </div>

            {/* Edit */}
            <div
              className="dropdown-item-custom"
              onClick={() => handleMenuItemClick("Edit")}
            >
              <div className="dropdown-icon-container icon-edit">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M17 3C17.2626 2.73735 17.5744 2.52901 17.9176 2.38687C18.2608 2.24473 18.6286 2.17157 19 2.17157C19.3714 2.17157 19.7392 2.24473 20.0824 2.38687C20.4256 2.52901 20.7374 2.73735 21 3C21.2626 3.26264 21.471 3.57444 21.6131 3.9176C21.7553 4.26077 21.8284 4.62856 21.8284 5C21.8284 5.37143 21.7553 5.73923 21.6131 6.08239C21.471 6.42555 21.2626 6.73735 21 7L7.5 20.5L2 22L3.5 16.5L17 3Z"
                    className="dropdown-icon-edit"
                  />
                </svg>
              </div>
              <div className="dropdown-item-content">
                <div className="dropdown-item-title">
                  {intl.formatMessage({ id: "Edit" })}
                </div>
                <div className="dropdown-item-subtitle">
                  {intl.formatMessage({ id: "Modify settings" })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Location Filter Panel */}
        {showLocationFilter && (
          <div className="location-filter-panel">
            <div className="filter-panel-header">
              <h3 className="filter-panel-title">
                {intl.formatMessage({ id: "Compare by location" })}
              </h3>
              <button
                className="btn btn-sm btn-light filter-close-button"
                onClick={closeLocationFilter}
              >
                ×
              </button>
            </div>
            <DualListBox
              key={dualListKey}
              availableItems={availableItems ?? []}
              selectedItems={selectedItems}
              onChange={handleDualListChange}
            />
            <div className="filter-actions-section">
              <div className="filter-actions-left">
                <input
                  type="checkbox"
                  id="defaultCheckbox"
                  className="rounded form-check form-switch form-check-custom form-check-solid filter-checkbox"
                />
                <div className="filter-checkbox-label">
                  {intl.formatMessage({ id: "Set As Default" })}
                </div>
              </div>
              <button
                type="reset"
                className="btn btn-sm btn-light btn-active-light-primary filter-reset-button"
                data-kt-menu-dismiss="true"
                onClick={() => {
                  const initialSelected = allData.slice(
                    0,
                    Math.min(5, allData.length),
                  );
                  setSelectedItems(initialSelected);
                  setDualListKey((prev) => prev + 1);
                }}
              >
                {intl.formatMessage({ id: "Reset" })}
              </button>
              <button
                type="submit"
                className="btn btn-sm btn-primary"
                data-kt-menu-dismiss="true"
                onClick={applyFilter}
              >
                {intl.formatMessage({ id: "Apply" })}
              </button>
            </div>
          </div>
        )}
      </div>
      <ProjectFormModal
        projectName={dashboardName}
        show={showProjectModal}
        onHide={() => setShowProjectModal(false)}
        searchParams={searchParams}
        setSearchParams={setSearchParams}
      />
    </div>
  );
}

export default FilterByLocation;

export function getAllLocations(locations, tenantId) {
  const result: any = [];
  let order = 0;

  function extractLocations(items) {
    items.forEach((item) => {
      if (item?.isLeaf) {
        order++;
        result.push({
          id: item.id,
          tag: item.locationName,
          tagOrder: order,
          tenantId: tenantId,
        });

        if (item.children && item.children.length > 0) {
          extractLocations(item.children);
        }
      }
    });
  }

  extractLocations(locations);
  return result;
}
