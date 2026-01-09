import React, { createContext, useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { dashboardUpdate } from "../recommendations/api";
import { useAuth } from "@/app/modules/auth";

interface FilterContextType {
  allFilterValues: BaseDashboardFilters;
  setAllFilterValues: React.Dispatch<
    React.SetStateAction<BaseDashboardFilters>
  >;
  updateDashboard: any;
}

const DashboardFilterContext = createContext<FilterContextType | undefined>(
  undefined,
);

const initialFilterState: BaseDashboardFilters = {
  month: "",
  period: "Y",
  year: 2024,
  quarter: "",
  yearselection: "L3",
};

export const DashboardFilterProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const { currentUser, setIsloader } = useAuth();

  const [allFilterValues, setAllFilterValues] = useState<BaseDashboardFilters>(
    () =>
      // Load from localStorage (if exists), else use initial state
      // const savedFilters = localStorage.getItem("dashboardFilters");
      // return savedFilters ? JSON.parse(savedFilters) :
      initialFilterState,
  );

  //   useEffect(() => {
  //     // Save to localStorage whenever filters change
  //     localStorage.setItem("dashboardFilters", JSON.stringify(allFilterValues));
  //   }, [allFilterValues]);

  const updateDashboard = async () => {
    try {
      setIsloader(true);
      const tenantId = currentUser?.tenantId;
      const month = new Date().toLocaleString("en-US", { month: "long" });
      const year = new Date().getFullYear();
      const params = {
        tenantId: tenantId,
        monthName: month,
        year: year,
      };
      console.log(month, year);
      const response = await dashboardUpdate(params);
      setIsloader(false);

      toast.success("Dashboard Updated");
    } catch (err) {
      setIsloader(false);
    }
  };

  return (
    <DashboardFilterContext.Provider
      value={{ allFilterValues, setAllFilterValues, updateDashboard }}
    >
      {children}
    </DashboardFilterContext.Provider>
  );
};

export const useDashboardFilter = () => {
  const context = useContext(DashboardFilterContext);
  if (!context) {
    throw new Error(
      "useDashboardFilter must be used within a DashboardFilterProvider",
    );
  }
  return context;
};
