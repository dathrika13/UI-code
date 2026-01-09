import { useEffect, useMemo, useRef, useState } from "react";
import { KTIcon, useDebounce } from "../../../_metronic/helpers";
import { Props } from "./types";
import { FormattedMessage, useIntl } from "react-intl";
import searchIcon from "../../../../assets/Search 1.svg";
import { LuSearch } from "react-icons/lu";
import { IoIosCloseCircleOutline } from "react-icons/io";

export function GridSearchInput<T>(
  props: Props<T> & {
    searchFilter: string;
    setSearchFilter: (s: string) => void;
  },
): JSX.Element {
  const {
    isLoading,
    isError,
    searchFilter,
    setSearchFilter,
    ManulaFilterData,
    columnConfig,
  } = props;
  const intl = useIntl();
  const [localSearch, setLocalSearch] = useState("");
  const [searchBlur, setSearchBlur] = useState(false);

  const sortedColumnName = useMemo(() => {
    if (typeof columnConfig === "string") return [];
    return columnConfig.reduce((res: any, ac: any) => {
      if (ac.isSearchable) res.push(ac.title.toLowerCase());
      return res;
    }, []);
  }, []);
  const isFirstRender = useRef(true);
  const disabled = isLoading;
  useDebounce(searchFilter, 150);
  console.log(isError, isLoading, "isError,isLoading");
  const handleClear = () => {
    setLocalSearch("");
  };

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const delayDebounce = setTimeout(() => {
      setSearchFilter(localSearch);
      if (ManulaFilterData) {
        ManulaFilterData(localSearch);
      }
    }, 500);
    return () => clearTimeout(delayDebounce);
  }, [localSearch]);
  const searchInputPlaceholder = sortedColumnName.toString();

  return (
    <div className="d-flex align-items-center">
      {/* <KTIcon iconName="magnifier" className="fs-1 position-absolute ms-6" /> */}
      <LuSearch
        className="fs-1 position-absolute ms-4 m-0"
        style={{ color: "#909292" }}
      />
      <input
        disabled={disabled}
        type="text"
        data-kt-user-table-filter="search"
        className={` ${searchBlur && "border-success border-2"} form-control form-control-solid w-250px ps-12`}
        // placeholder={`Search ${searchInputPlaceholder}`}
        placeholder={intl.formatMessage({ id: "SEARCH" })}
        value={localSearch}
        onChange={(e) => setLocalSearch(e.target.value)}
        onFocus={(e) => {
          setSearchBlur(true);
        }}
      />
      {searchFilter && (
        <span
          style={{ cursor: "pointer", marginLeft: "-30px" }}
          onClick={handleClear}
        >
          {/* <KTIcon iconName="cross" className="fs-1 text-success" /> */}
          <IoIosCloseCircleOutline className="fs-1 text-success m-0" />
        </span>
      )}
    </div>
  );
}
