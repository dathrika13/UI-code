/* eslint-disable jsx-a11y/anchor-is-valid */
import React, {
  FC,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useIntl } from "react-intl";
import Chart from "react-apexcharts";
import { PageTitle } from "../../../_metronic/layout/core";
import { GlobalMap } from "../../../_metronic/partials/layout/global-map";
import { DashboardCard } from "../../modules/environment/components/DashboardCard";
import { ProgressBar } from "../../components";
// import { TopEmissions } from "./TopEmissions";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ClientCard } from "./ClientCard";
import { useAccountType } from "../../hooks/useAccountType";
import { ESGBadge } from "./ESGBadge";
import { HomeTimeline } from "./HomeTimeline";
import { CarbonFootPrints } from "./CarbonFootPrints";
import { Recommendations } from "./Recommendations";
import { useQueries, useQuery } from "@tanstack/react-query";
import icon1 from "../../../../assets/3-steps.svg";
import icon2 from "../../../../assets/3-steps.svg";
import updateDashboardIcon from "../../../../assets/Dashboardicon.png";
import {
  getDashboardESGScore,
  getDashboardSpendAnalytics,
  getProjectedScore,
} from "./apis";

import { useDashboard } from "./dashboards";
import { Loader } from "@/app/components/Loader";
import { EmptyState } from "@/app/components/Error";
import { FilterMenu } from "@/app/components/FilterMenu";
import { getLabelByFilter } from "@/app/utils/getFilterLabel";
import { Customization } from "./Customization";
import { TopEmissions } from "./TopEmissions";
import { useAuth } from "@/app/modules/auth";
import { CreateUser } from "../users-management/components/CreateUser";
// import { EnergyChart } from "@/app/modules/environment/components/EmissionsByScope3Categories";
import { values } from "lodash";
import EnergyToWineRatioChart from "@/app/modules/environment/components/EnergyToWineRatioChart";
import { EnergyChart } from "@/app/modules/environment/components/EnergyByBuildingChart";
import { EmissionsChart } from "@/app/modules/environment/components/EmissionsChart";
import { SpendAnalytics } from "@/app/modules/environment/components/SpendAnalytics";
import { WasteManagement } from "@/app/modules/environment/components/WasteManagement";
import { WaterManagement } from "@/app/modules/environment/components/WaterManagement";
import { EnergyEmissions } from "@/app/modules/environment/components/EnergyEmissions";
import { useDashboardFilter } from "./dashboardFilterContext";
import { usePermissionsContext } from "@/app/context/permissions";
import { EnergyEmissionsChart } from "@/app/modules/environment/components/EnergyEmissionsChart";
// import WaterManagementYearlyTrendChart from "@/app/modules/environment/components/WaterManagementYearlyChart";
import refreseIcon from "../../../../public/refresh-square.svg";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import { WaterManagementYearlyChart } from "@/app/modules/environment/components/WaterManagementYearlyChart";
import clsx from "clsx";
import { DualList } from "@/app/components/dualList";
import { KpiData } from "@/app/modules/environment/components/kpiData";
import FreshDataImportCardsComponent from "../FreshDataImportCardsComponent/FreshDataImportCardsComponent";
import { FaCaretDown } from "react-icons/fa";
import { IoMdArrowDropdown } from "react-icons/io";
import { MdOutlineArrowDropUp } from "react-icons/md";
import updateDashboardIconNew from "../../../../assets/Refresh.svg";
import { getUserDataStatusApi } from "../GhgCalculator/api";
import toast from "react-hot-toast";
import SupportForNewDashboard from "@/app/modules/environment/components/RequestForNewDashboard";
import EfficiencyChart from "@/app/modules/environment/components/EfficiencyChart";
import { getAllLocations } from "@/app/components/FilterByLocation";
import { useGetAllLeafNodes } from "../Organisation-setup/api/api";

const months = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const monthNames = {
  M1: "January",
  M2: "February",
  M3: "March",
  M4: "April",
  M5: "May",
  M6: "June",
  M7: "July",
  M8: "August",
  M9: "September",
  M10: "October",
  M11: "November",
  M12: "December",
};
export const mappedData = {
  "AI Predictions": "PROJECTED_ANALYSIS",
  "AI Recommendations": "RECOMMENDATIONS",
  "Air Pollution": "AIR_POLLUTION",
  "Board Size": "BOARD_SIZE",
  "Board Structure": "BOARD_STRUCTURE",
  "Carbon Footprint": "CARBON_FOOTPRINT",
  "CEO Pledge": "HOME_CEO_PLEDGE",
  "CEO's Pledge": "CEO_PLEDGE",
  "Emission By Scope": "EMISSIONS_BY_SCOPE",
  "Emissions by Scope": "Emissions_BY_SCOPE",
  "Emissions by scope 3 categories": "EMISSIONS_BY_SCOPE3",
  "Employee and Contractor Total Fatalities": "TOTAL_FATALITIES",
  "Employee Gender Diversity": "GENDER_DIVERSITY",
  "Employee Timeout": "EMPLOYEE_TIMEOUT",
  "Employee Turnover Rate by Gender and Cultural Diversity":
    "EMPLOYEE_TURNOVER",
  "Employment Creation": "EMPLOYMENT_CREATION",
  "Energy Emission Yearly Trend": "ENERGY_EMISSIONS_CHART",
  "Energy Heatmap": "ENERGY_HEAT_MAP",
  "Energy Use": "ENERGY_USE",
  "Energy Used By Building": "ENERGY_BY_BUILDING",
  "Energy to Wine Ratio Analysis": "ENERGY_TO_WINE_RATIO",
  "Environment Spend Analytics": "ENVIRONMENT_SPEND_ANALYTICS",
  "Environment Timelines": "ENVIRONMENT_TIMELINES",
  "ESG Score": "TOTAL_ESG_SCORE",
  "Governance Timelines": "GOVERNANCE_TIMELINE",
  "Inclusive Board Gender Diversity": "INCLUSIVE_BOARD_GENDER_DIVERSITY",
  "Progress in Each Area": "PROGRESS_IN_EACH_AREA",
  "Progress Tracker": null,
  "Purchased Electricity Yearly Trend": "WATER_MANAGEMENT_YEARLY_TREND",
  "Risk Analytics": "RISK_ANALYTICS",
  "Social Impact": "IMPACT",
  "Social Spend Analytics": "SOCIAL_SPEND_ANALYTICS",
  "Social Timelines": "TIMELINES",
  "Spend Analytics": "SPEND_ANALYTICS",
  "Supplier Assessments": "SUPPLIER_ASSESSMENTS",
  Timeline: "TIMELINE",
  Timelines: "TIMELINES",
  "Top Emissions By Suppliers": "SUPPLIER_EMISSIONS_TOP",
  "Total Community Allocations": "TOTAL_COMMUNITY_ALLOCATION",
  "Total Energy Emissions": "TOTAL_ENERGY_EMISSIONS",
  "Total Energy Emissions (Mt CO2e)": "TOTAL_ENERGY_EMISSIONS",
  "Total ESG Score": "TOTAL_ESG_SCORE",
  "Waste Management": "WASTE_MANAGEMENT",
  "Water Management": "WATER_MANAGEMENT",
  "Generic Calculator": "GENERIC_CALCULATOR",
  "Water to Wine Ratio Analysis": "WATER_TO_WINE_RATIO",
  "Total ESG Year": "TOTAL_ESG_YEAR",
  "Sustainability Data": "SUSTAINABILITY_POSTURE",
  "Request New Dashboard": "REQUEST_FOR_NEW_DASHBOARD",
};

const MonthsQ1 = ["Jan", "Feb", "Mar"];

const MonthsQ2 = ["Apr", "May", "Jun"];

const MonthsQ3 = ["Jul", "Aug", "Sep"];

const MonthsQ4 = ["Oct", "Nov", "Dec"];

const CURRENT_YEAR = new Date().getFullYear();

const DashboardPage = ({
  order,
  setOrder,
  location,
}: {
  order: string[];
  setOrder: React.Dispatch<React.SetStateAction<string[]>>;
  location: any;
}) => {
  const [searchParam] = useSearchParams();
  const { allFilterValues, setAllFilterValues } = useDashboardFilter();

  const param = searchParam.get("param");

  const [dragElement, setDragElement] = useState<HTMLDivElement | null>(null);
  const [showFilter, setShowFilter] = useState(true);
  const [genderfilter, setGenderFilter] = useState(true);

  const [pledgeFilters, setPledgeFilters] =
    useState<BaseDashboardFilters>(allFilterValues);

  const [projectFilters, setProjectFilters] =
    useState<BaseDashboardFilters>(allFilterValues);

  const [esgFilters, setEsgFilters] =
    useState<BaseDashboardFilters>(allFilterValues);

  const [spendFilters, setSpendFilters] =
    useState<BaseDashboardFilters>(allFilterValues);
  const [recommendations, setRecommendation] =
    useState<BaseDashboardFilters>(allFilterValues);

  const [timeline, setTimeline] =
    useState<BaseDashboardFilters>(allFilterValues);

  const [carbonFootPrint, setCarbonFootPrint] =
    useState<BaseDashboardFilters>(allFilterValues);

  const [emissionsFilter, setEmissionsFilter] =
    useState<BaseDashboardFilters>(allFilterValues);
  const [emissionByScopeFilters, setEmissionByScopeFilters] =
    useState<BaseDashboardFilters>(allFilterValues);
  const [energyUseFilters, setEnergyUseFilters] =
    useState<BaseDashboardFilters>(allFilterValues);
  const [waterUseFilters, setWaterUseFilters] =
    useState<BaseDashboardFilters>(allFilterValues);

  const [wasteFilters, setWasteFilters] =
    useState<BaseDashboardFilters>(allFilterValues);
  const [waterToWineFilters, setWaterToWineFilters] =
    useState<BaseDashboardFilters>(allFilterValues);
  const [energyToWineFilters, setEnergyToWineFilters] =
    useState<BaseDashboardFilters>(allFilterValues);
  const [energyEmissionsChartFilters, setEnergyEmissionsChartFilters] =
    useState<BaseDashboardFilters>(allFilterValues);
  const [waterManagementTrendFilters, setWaterManagementTrendFilters] =
    useState<BaseDashboardFilters>(allFilterValues);
  const [emissionByScope3, setEmissionByScope3] =
    useState<BaseDashboardFilters>(allFilterValues);

  const [kpiDatafilter, setkpiDatafilter] = useState<BaseDashboardFilters>({
    period: "M",
    month: "M3",
    quarter: "",
    year: "2025",
    yearselection: "M",
  });
  const [selectedItem, setSelectItem] = useState();
  const [kpiFetch, setKpiFetch] = useState(1);

  const refs: { [key: string]: React.MutableRefObject<HTMLDivElement | null> } =
    {
      analysis: useRef<HTMLDivElement>(null),
      timeline: useRef<HTMLDivElement>(null),
      recommendations: useRef<HTMLDivElement>(null),
    };

  const { data: spendData } = useQuery({
    queryKey: ["get-spend-anayltics", spendFilters],
    queryFn: () => getDashboardSpendAnalytics(spendFilters),
    enabled: !!spendFilters.year && !!spendFilters.period,
    refetchOnWindowFocus: false,
  });

  const [HCP, setHCP] = useState<any>(null);
  const [PA, setPA] = useState();
  const [SP, setSP] = useState();
  const [TES, setTES] = useState();
  const [REC, setREC] = useState();
  const [TIM, setTIM] = useState();
  const [SET, setSET] = useState();
  const [EBS, setEBS] = useState();
  const [WTR, setWTR] = useState();
  const [ETR, setETR] = useState();
  const [EEC, setEEC] = useState();
  const [WMT, setWMT] = useState();
  const [CAF, setCAF] = useState();
  const [EPEBYLOC, setEPEBYLOC] = useState<
    { id: number; locationName: string }[]
  >([]); // ElectricityPurchasedEmissions
  const [WEFF, setWEFF] = useState<{ id: number; locationName: string }[]>([]); // Water efficience
  const [EFF, setEFF] = useState<{ id: number; locationName: string }[]>([]); // Energy efficiency

  const { currentUser } = useAuth();
  useEffect(() => {
    if (location && location?.length > 0) {
      const Location = getAllLocations(location, currentUser?.tenantId).map(
        (el) => ({ id: el.id, locationName: el.tag }),
      );
      const ID = Location.slice(0, 5);
      setWEFF(ID);
      setEFF(ID);
    }
  }, [location, currentUser]);
  useEffect(() => {
    setPledgeFilters(HCP || allFilterValues);
    setProjectFilters(PA || allFilterValues);
    setkpiDatafilter(SP || allFilterValues);
    setEsgFilters(TES || allFilterValues);
    setSpendFilters(allFilterValues);
    setRecommendation(REC || allFilterValues);
    setTimeline(TIM || allFilterValues);
    setCarbonFootPrint(CAF || allFilterValues);
    setEmissionsFilter(SET || allFilterValues);
    setEmissionByScope3(EBS || allFilterValues);
    setEmissionByScopeFilters(allFilterValues);
    setEnergyUseFilters(allFilterValues);
    setWasteFilters(allFilterValues);
    setWaterUseFilters(allFilterValues);
    setWaterToWineFilters(WTR || allFilterValues);
    setEnergyToWineFilters(ETR || allFilterValues);
    setEnergyEmissionsChartFilters(EEC || allFilterValues);
    setWaterManagementTrendFilters(WMT || allFilterValues);
  }, [
    allFilterValues,
    HCP,
    PA,
    SP,
    TES,
    REC,
    TIM,
    SET,
    EBS,
    WTR,
    ETR,
    EEC,
    WMT,
    CAF,
  ]);

  console.log(allFilterValues, "lll");

  const {
    data: esgScore,
    isLoading: esgScoreLoading,
    isError: isESGScoreError,
  } = useQuery({
    queryKey: ["get-esg-score", esgFilters],
    queryFn: () => getDashboardESGScore(CURRENT_YEAR.toString(), esgFilters),
    enabled: !!esgFilters.year && !!esgFilters.period,
    refetchOnWindowFocus: false,
  });

  const results = useQueries({
    queries: [2023].map((year) => ({
      queryKey: ["projected", year, projectFilters],
      queryFn: () => getProjectedScore(year.toString(), projectFilters),
      enabled: !!projectFilters.year && !!projectFilters.period,
    })),
    combine: (results) => {
      return {
        data: results.map((result) => result.data?.data),
        pending: results.some((result) => result.isPending),
      };
    },
  });

  const projectScore = useMemo(() => {
    const environmentScore: number[] = [];
    const socialScore: number[] = [];
    const governanceScore: number[] = [];
    const labels: string[] = [];

    results.data.forEach((item) => {
      if (!item) {
        return;
      }
      item
        .sort((a, b) => a.esgYear - b.esgYear)
        .forEach((_item) => {
          if (!_item) {
            return;
          }
          environmentScore.push(_item.environment ?? 0);
          socialScore.push(_item.social ?? 0);
          governanceScore.push(_item.governance ?? 0);
          labels.push(getLabelByFilter(_item, projectFilters["period"]));
        });
    });

    return { environmentScore, socialScore, governanceScore, labels };
  }, [results, projectFilters]);
  // const formattedSpendData = useMemo(() => {
  //   if(!spendData || spendData.length === 0) return

  //   const d: number[] = []
  //   d.push(spendData?.[0].benefits)
  //   d.push()

  // },[spendData])

  useEffect(() => {
    if (!param) return;
    refs[param].current?.scrollIntoView();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [param]);

  const spendSeries = useMemo(() => {
    let environmentSpend: number[] = [];
    const socialSpend: number[] = [];
    let labels: string[] = [];
    // if (!spendData) return { environmentSpend, socialSpend, labels };
    if (typeof spendData === "string")
      return { environmentSpend, socialSpend, labels };

    spendData?.data
      ?.sort((a, b) => a.fromDate - b.fromDate)
      .forEach((item) => {
        if (item.description === "Environment") {
          environmentSpend.push(item.value);
        } else {
          socialSpend.push(item.value);
        }
        labels.push(getLabelByFilter(item, spendFilters["period"]));
      });
    if (spendFilters.period === "Y") {
      const lastmonth = months.indexOf(labels[labels.length - 1]);
      if (labels.length > 0) {
        for (let i = 0; i < lastmonth; i++) {
          if (!labels.includes(months[i])) {
            labels.splice(i, 0, months[i]);
            environmentSpend.splice(i, 0, 0);
            socialSpend.splice(i, 0, 0);
          }
        }
      } else {
        labels = [...months];
        environmentSpend = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
      }
    } else if (spendFilters.period === "Q") {
      if (spendFilters.quarter === "Q1") {
        if (labels.length > 0) {
          const lastmonth = MonthsQ1.indexOf(labels[labels.length - 1]);
          for (let i = 0; i < 3; i++) {
            if (!labels.includes(MonthsQ1[i])) {
              labels.splice(i, 0, MonthsQ1[i]);
              environmentSpend.splice(i, 0, 0);
              socialSpend.splice(i, 0, 0);
            }
          }
        } else {
          labels = [...MonthsQ1];
          environmentSpend = [0, 0, 0];
        }
      } else if (spendFilters.quarter === "Q2") {
        if (labels.length > 0) {
          const lastmonth = MonthsQ2.indexOf(labels[labels.length - 1]);
          for (let i = 0; i < 3; i++) {
            if (!labels.includes(MonthsQ2[i])) {
              labels.splice(i, 0, MonthsQ2[i]);
              environmentSpend.splice(i, 0, 0);
              socialSpend.splice(i, 0, 0);
            }
          }
        } else {
          labels = [...MonthsQ2];
          environmentSpend = [0, 0, 0];
        }
      } else if (spendFilters.quarter === "Q3") {
        if (labels.length > 0) {
          const lastmonth = MonthsQ3.indexOf(labels[labels.length - 1]);
          for (let i = 0; i < 3; i++) {
            if (!labels.includes(MonthsQ3[i])) {
              labels.splice(i, 0, MonthsQ3[i]);
              environmentSpend.splice(i, 0, 0);
              socialSpend.splice(i, 0, 0);
            }
          }
        } else {
          labels = [...MonthsQ3];
          environmentSpend = [0, 0, 0];
        }
      } else if (spendFilters.quarter === "Q4") {
        if (labels.length > 0) {
          const lastmonth = MonthsQ4.indexOf(labels[labels.length - 1]);
          console.log("lastmonth....", lastmonth);
          for (let i = 0; i < 3; i++) {
            if (!labels.includes(MonthsQ4[i])) {
              labels.splice(i, 0, MonthsQ4[i]);
              environmentSpend.splice(i, 0, 0);
              socialSpend.splice(i, 0, 0);
            }
          }
        } else {
          labels = [...MonthsQ4];
          environmentSpend = [0, 0, 0];
        }
      }
    }

    return {
      environmentSpend,
      socialSpend,
      labels,
    };
  }, [spendData, spendFilters]);

  // console.log(new Set(...spendSeries.labels));

  const uniqueMonths = spendSeries.labels.filter(
    (month, index) => spendSeries.labels.indexOf(month) === index,
  );
  const chartRef = useRef<Chart | null>(null);
  const intl = useIntl();
  const accountType = useAccountType();

  const [isDragging, setIsDragging] = useState(false);

  const onDrop = useCallback(
    (event: React.DragEvent<HTMLDivElement>) => {
      event.dataTransfer.dropEffect = "move";
      const draggedElementID = event.dataTransfer.getData("text/plain");
      if (!draggedElementID) {
        return;
      }
      console.log(draggedElementID);
      const draggedElement = document.getElementById(draggedElementID);
      if (!draggedElement) {
        return;
      }

      const dragTimeClientX = event.clientX;
      const dragTimeClientY = event.clientY;

      const droppedElement = document.elementFromPoint(
        dragTimeClientX,
        dragTimeClientY,
      );

      const droppedElementId = droppedElement?.getAttribute("data-id");

      if (!droppedElementId) {
        return;
      }

      setOrder((prev) => {
        const oldElementIndex = prev.indexOf(draggedElementID);
        const newElementIndex = prev.indexOf(droppedElementId);

        prev[oldElementIndex] = droppedElementId;
        prev[newElementIndex] = draggedElementID;

        window.localStorage.setItem("DASHBOARD_ITEMS", JSON.stringify(prev));

        return prev;
      });
    },
    [setOrder],
  );

  const onDragStart = useCallback((event: any) => {
    setDragElement(event.target);
    setIsDragging(true);
  }, []);

  const onDragEnd = useCallback(() => {
    setDragElement(null);
    setIsDragging(false);
  }, []);

  const { ENVIRONMENT_DASHBOARDS, SOCIAL_DASHBOARDS } = useDashboard(
    () => setIsDragging(true),
    () => setIsDragging(false),
    true,
  );
  const elements = useMemo(() => {
    const customerElements = {
      HOME_CEO_PLEDGE: (
        <DashboardCard
          showDrag={true}
          id={"HOME_CEO_PLEDGE"}
          className="text-white col-md-6 mh-300px "
          onDragStart={() => setIsDragging(true)}
          onDragEnd={() => setIsDragging(false)}
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setHCP(values);
                setPledgeFilters(values);
              }}
              allFilter={pledgeFilters}
              CEO_PLEDGE={true}
              filterClass="text-warning"
              filterContainerStyle={{
                background: "rgb(255, 248, 221,0.2)",
                border: "none !important",
              }}
              tittle={"HOME_CEO_PLEDGE"}
            />
          }
          showMenu={true}
          title={
            accountType === "client"
              ? intl.formatMessage({ id: "HOME.CEO_PLEDGE" })
              : ""
          }
          // subtitle={
          //   "Energy consumption (MWh) distribution across locations, visualized in a pie chart for easy comparison."
          // }
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          // title={""}
          containerStyle={{
            background: "linear-gradient(180deg, #3A8D81 0%, #0E265B 98.96%)",
          }}
        >
          {accountType === "client" ? (
            <ClientCard pledgeFilters={pledgeFilters as any} />
          ) : (
            <ESGBadge />
          )}
        </DashboardCard>
      ),

      // HOME_CEO_PLEDGE: (
      //   <DashboardCard
      //     showDrag={true}
      //     id={"HOME_CEO_PLEDGE"}
      //     className="text-white col-md-6 mh-300px "
      //     onDragStart={() => setIsDragging(true)}
      //     onDragEnd={() => setIsDragging(false)}
      //     menu={
      //       <FilterMenu<BaseDashboardFilters>
      //         onSubmit={(values, helper) => {
      //           setPledgeFilters(values);
      //         }}
      //         allFilter={pledgeFilters}
      //         CEO_PLEDGE={true}
      //         filterClass="text-warning"
      //         filterContainerStyle={{
      //           background: "rgb(255, 248, 221,0.2)",
      //           border: "none !important",
      //         }}
      //       />
      //     }
      //     showMenu={true}
      //     title={
      //       accountType === "client"
      //         ? intl.formatMessage({ id: "HOME.CEO_PLEDGE" })
      //         : ""
      //     }
      //     subtitle={
      //       "Energy consumption (MWh) distribution across locations, visualized in a pie chart for easy comparison."
      //     }
      //     subTitleStyle="fs-8 text-muted mt-n2 w-75"
      //     // title={""}
      //     containerStyle={{
      //       background: "linear-gradient(180deg, #3A8D81 0%, #0E265B 98.96%)",
      //     }}
      //   >
      //     {accountType === "client" ? (
      //       <ClientCard pledgeFilters={pledgeFilters as any} />
      //     ) : (
      //       <ESGBadge />
      //     )}
      //   </DashboardCard>
      // ),

      TOTAL_ESG_YEAR: (
        <DashboardCard
          showDrag={true}
          className={clsx("mh-300px text-black col-md-6 text-black")}
          title={""}
          id={"HOME_CEO_PLEDGE"}
          onDragStart={() => setIsDragging(true)}
          onDragEnd={() => setIsDragging(false)}
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setHCP(values);
                setPledgeFilters(values);
              }}
              allFilter={pledgeFilters}
              CEO_PLEDGE={true}
              filterClass="text-warning"
              filterContainerStyle={{
                background: "rgb(255, 248, 221,0.2)",
                border: "none !important",
              }}
              tittle={"TOTAL_ESG_YEAR"}
            />
          }
          showMenu={false}
          containerStyle={
            {
              // ...(accountType !== "supplier" && {
              //   background: "linear-gradient(180deg, #3A8D81 0%, #0E265B 98.96%)",
              // }),
              // color: "black",
            }
          }
        >
          <ESGBadge />
        </DashboardCard>
      ),

      SUSTAINABILITY_POSTURE: (
        <DashboardCard
          showDrag={true}
          title={
            intl.formatMessage({ id: "HOME.KPI_SUMMARY" })
            // + " - " +
            // (kpiDatafilter.period === "M"
            //   ? monthNames[kpiDatafilter.month] +
            //   " " +
            //   kpiDatafilter.year
            //   : kpiDatafilter.period === "Q"
            //     ? kpiDatafilter.quarter + " " + kpiDatafilter.year
            //     : kpiDatafilter.yearselection === "L3"
            //       ? "Yearly"
            //       :
            // kpiDatafilter.year
          }
          subtitle={""}
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setSP(values);
                setkpiDatafilter(values);
              }}
              allFilter={kpiDatafilter}
              filterClass="text-warning"
              filterContainerStyle={{
                background: "rgb(255, 248, 221,0.2)",
                border: "none !important",
              }}
              monthAllow={false}
              monthFilter={true}
              monthlySelect={true}
              allowYearOnly={true}
              tittle={"SUSTAINABILITY_POSTURE"}
            />
          }
          dualList={
            <DualList selectedItem={selectedItem} setKpiFetch={setKpiFetch} />
          }
          showMenu={true}
        >
          <KpiData
            setSelectItem={setSelectItem}
            filters={kpiDatafilter}
            selectedItem={selectedItem}
            kpiFetch={kpiFetch}
          />
        </DashboardCard>
      ),
      TOTAL_ESG_SCORE: (
        <DashboardCard
          showDrag={true}
          isDragging={isDragging}
          onDragStart={() => setIsDragging(true)}
          onDragEnd={() => setIsDragging(false)}
          id={"TOTAL_ESG_SCORE"}
          title={`${
            intl.formatMessage({ id: "HOME.TOTAL_ESG_SCORE" }) +
            " - " +
            (esgFilters.period === "M"
              ? monthNames[esgFilters.month] + " " + esgFilters.year
              : esgFilters.period === "Q"
                ? esgFilters.quarter + " " + esgFilters.year
                : esgFilters.yearselection === "L3"
                  ? "Yearly"
                  : esgFilters.year)
          } ${esgScore?.data?.[0]?.esgTotal ?? ""}`}
          // subtitle={
          //   "Energy consumption (MWh) distribution across locations, visualized in a pie chart for easy comparison."
          // }
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          className={"mh-300px col-md-6"}
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setTES(values);
                setEsgFilters(values);
              }}
              allFilter={esgFilters}
              filterClass="text-warning"
              tittle={"TOTAL_ESG_SCORE"}
            />
          }
          showMenu={true}
        >
          {esgScoreLoading && <Loader icon={false} />}
          {isESGScoreError && <EmptyState isError />}
          {/* {!esgScore || (esgScore.data.length === 0 && <EmptyState />)} */}
          {!esgScoreLoading && !isESGScoreError && esgScore && (
            <div className="d-flex justify-content-evenly align-items-center w-100">
              <div className="">
                <Chart
                  height={200}
                  type="donut"
                  options={{
                    chart: { type: "donut", toolbar: { show: false } },
                    colors: ["#3F97FF", "#f2efed"],
                    dataLabels: {
                      enabled: false,
                    },
                    legend: { show: false },
                    labels: [
                      intl.formatMessage({ id: "MENU.DASHBOARD.ENVIRONMENT" }),
                      "",
                    ],
                    tooltip: { enabled: true },
                  }}
                  ref={chartRef}
                  series={
                    esgScore?.data?.[0]
                      ? [
                          esgScore?.data?.[0]?.percentage,
                          100 - esgScore.data?.[0]?.percentage,
                        ]
                      : [0, 100]
                  }
                />
              </div>
              <div className="w-40 mx-10">
                <ProgressBar
                  title={intl.formatMessage({
                    id: "MENU.DASHBOARD.ENVIRONMENT",
                  })}
                  value={esgScore.data?.[0]?.environment ?? 0}
                  color="#4CAF50"
                  bgColor="#F1F1F2"
                  label=""
                />
                <ProgressBar
                  title={intl.formatMessage({ id: "MENU.DASHBOARD.SOCIAL" })}
                  value={esgScore.data?.[0]?.social ?? 0}
                  color="#DE8E0A"
                  bgColor="#F1F1F2"
                  label=""
                />
                <ProgressBar
                  title={intl.formatMessage({
                    id: "MENU.DASHBOARD.GOVERNANCE",
                  })}
                  value={esgScore.data?.[0]?.governance ?? 0}
                  color="#042E96"
                  bgColor="#F1F1F2"
                  label=""
                />
              </div>
            </div>
          )}
        </DashboardCard>
      ),
      PROJECTED_ANALYSIS: (
        <DashboardCard
          showDrag={true}
          title={
            intl.formatMessage({ id: "HOME.PROJECTED_ANALYSIS" }) +
            " - " +
            (projectFilters.period === "M"
              ? monthNames[projectFilters.month] + " " + projectFilters.year
              : projectFilters.period === "Q"
                ? projectFilters.quarter + " " + projectFilters.year
                : projectFilters.yearselection === "L3"
                  ? "Yearly"
                  : projectFilters.year)
          }
          // title={intl.formatMessage({ id: "AI Predictions" })}
          subtitle={intl.formatMessage({
            id: "ESG parameters are expected to change in FY25",
          })}
          subTitleStyle="fs-8 text-muted"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setPA(values);
                setProjectFilters(values);
              }}
              allFilter={projectFilters}
              disabledFields={["month"]}
              tittle={"PROJECTED_ANALYSIS"}
            />
          }
          showMenu={true}
          ref={refs.analysis}
          id={"PROJECTED_ANALYSIS"}
        >
          {results.pending && <Loader icon={false} />}
          {/* {results.data.length === 0 && <EmptyState isError />} */}
          {!results || (results.data.length === 0 && <EmptyState />)}
          <Chart
            type="line"
            options={{
              chart: { type: "line", width: "100%", toolbar: { show: false } },
              // labels: ["Maximum", "Average", "Minimum"],
              colors: ["#4CAF50", "#DE8E0A", "#042E96"],
              markers: {
                size: 6,
                shape: "circle",
                // height: 5,
                hover: {
                  size: 6,
                },
              },
              dataLabels: {
                enabled: false,
              },
              forecastDataPoints: {
                count: 1,
                dashArray: 5,
              },
              labels:
                projectScore?.labels?.length > 0
                  ? projectScore?.labels
                  : [new Date().getFullYear().toString()],
            }}
            height={350}
            // null is required to render the all labels i.e 2030,2035 etc...
            series={[
              {
                name: intl.formatMessage({ id: "MENU.DASHBOARD.ENVIRONMENT" }),
                data:
                  projectScore?.environmentScore.length > 0
                    ? projectScore?.environmentScore
                    : [0],
              },

              {
                name: intl.formatMessage({ id: "MENU.DASHBOARD.SOCIAL" }),
                data:
                  projectScore?.socialScore.length > 0
                    ? projectScore?.socialScore
                    : [0],
              },
              {
                name: intl.formatMessage({ id: "MENU.DASHBOARD.GOVERNANCE" }),
                data: projectScore.governanceScore,
              },
            ]}
          />
        </DashboardCard>
      ),
      RECOMMENDATIONS: (
        <DashboardCard
          showDrag={true}
          id={"RECOMMENDATIONS"}
          isDragging={isDragging}
          onDragStart={() => setIsDragging(true)}
          onDragEnd={() => setIsDragging(false)}
          title={
            intl.formatMessage({ id: "HOME.RECOMMENDATIONS" }) +
            " - " +
            (recommendations.period === "M"
              ? monthNames[recommendations.month] + " " + recommendations.year
              : recommendations.period === "Q"
                ? recommendations.quarter + " " + recommendations.year
                : recommendations.yearselection === "L3"
                  ? "Yearly"
                  : recommendations.year)
          }
          subTitleStyle="fs-8 text-muted mt-n2"
          subtitle={intl.formatMessage({
            id: "Steps need to take to improve its ESG performance",
          })}
          ref={refs.recommendations}
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setREC(values);
                setRecommendation(values);
              }}
              allFilter={recommendations}
              tittle={"recommendations"}
            />
          }
          showMenu={true}
        >
          <div className="mt-4 w-100 h-100">
            {recommendations && <Recommendations filters={recommendations} />}
          </div>
        </DashboardCard>
      ),
      TIMELINE: (
        <DashboardCard
          showDrag={true}
          id={"TIMELINE"}
          title={
            intl.formatMessage({ id: "TIMELINE" }) +
            " - " +
            (timeline.period === "M"
              ? monthNames[timeline.month] + " " + timeline.year
              : timeline.period === "Q"
                ? timeline.quarter + " " + timeline.year
                : timeline.yearselection === "L3"
                  ? "Yearly"
                  : timeline.year)
          }
          subtitle={
            "Energy consumption (MWh) distribution across locations, visualized in a pie chart for easy comparison."
          }
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          ref={refs.timeline}
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setTIM(values);
                setTimeline(values);
              }}
              allFilter={timeline}
              tittle={"timeline"}
            />
          }
          showMenu={true}
        >
          {timeline && <HomeTimeline filters={timeline} />}
        </DashboardCard>
      ),
      // SPEND_ANALYTICS: (
      //   <DashboardCard
      //     showDrag={true}
      //     id={"SPEND_ANALYTICS"}
      //     title={
      //       intl.formatMessage({ id: "HOME.SPEND_ANALYTICS" }) +
      //       " - " +
      //       (spendFilters.period === "M"
      //         ? monthNames[spendFilters.month] + " " + spendFilters.year
      //         : spendFilters.period === "Q"
      //           ? spendFilters.quarter + " " + spendFilters.year
      //           : spendFilters.period === "Y"
      //             ? spendFilters.year
      //             : "")
      //     }
      //     // title={intl.formatMessage({ id: "Home Spend Analytics" })}
      //     subtitle={
      //       "SPEND ANALYTICS (MWh) distribution across locations, visualized in a pie chart for easy comparison."
      //     }
      //     subTitleStyle="fs-8 text-muted mt-n2 w-75"
      //     menu={
      //       <FilterMenu<BaseDashboardFilters>
      //         onSubmit={(values, helper) => {
      //           setSpendFilters(values);
      //         }}
      //         allFilter={spendFilters}
      //       />
      //     }
      //     showMenu={true}
      //   >
      //     {esgScoreLoading && <Loader icon={false} />}
      //     {isESGScoreError && <EmptyState isError />}
      //     {/* {!esgScore || (esgScore.data.length === 0 && <EmptyState />)} */}

      //     <Chart
      //       options={{
      //         chart: {
      //           type: "bar",
      //         },
      //         plotOptions: {
      //           bar: {
      //             horizontal: false,
      //             borderRadius: 0,
      //           },
      //         },
      //         fill: {
      //           opacity: 1,
      //         },
      //         xaxis: {
      //           categories:
      //             spendSeries.labels.length > 0
      //               ? spendSeries.labels.filter(
      //                   (month, index) =>
      //                     spendSeries.labels.indexOf(month) === index,
      //                 )
      //               : ["."],
      //         },

      //         yaxis: {
      //           labels: {
      //             formatter: (value) => {
      //               if (!value) return "";
      //               return `${value}`;
      //             },
      //           },
      //           title: { text: "Total Spending Amount ($)" },
      //         },
      //         colors: ["#4CAF50", "#FEB803", "#2855C7"],
      //         legend: { markers: { radius: 20 } },
      //         dataLabels: { enabled: false },
      //       }}
      //       height={350}
      //       series={[
      //         {
      //           name: "Environment",
      //           data:
      //             spendSeries.environmentSpend.length > 0
      //               ? spendSeries.environmentSpend
      //               : [0],
      //         },
      //         {
      //           name: "Social",
      //           data:
      //             spendSeries.socialSpend.length > 0
      //               ? spendSeries.socialSpend
      //               : [0],
      //         },
      //         // { name: "Governance", data: [13, 23, 20, 8, 13, 27] },
      //       ]}
      //       type="bar"
      //     />
      //   </DashboardCard>
      // ),
      // CARBON_FOOTPRINT: (
      //   <DashboardCard
      //     showDrag={true}
      //     id={"CARBON_FOOTPRINT"}
      //     // title={intl.formatMessage({ id: "HOME.CARBON_FOOTPRINT" })}
      //     title={
      //       intl.formatMessage({ id: "HOME.CARBON_INTENSITY" }) +
      //       " - " +
      //       (carbonFootPrint.period === "M"
      //         ? monthNames[carbonFootPrint.month] +
      //           " " +
      //           carbonFootPrint.year
      //         : carbonFootPrint.period === "Q"
      //           ? carbonFootPrint.quarter + " " + carbonFootPrint.year
      //           : carbonFootPrint.period === "Y"
      //             ? carbonFootPrint.year
      //             : "")
      //     }
      //     subtitle={intl.formatMessage({
      //       id: "Analysis on Carbon Footprint",
      //     })}
      //     subTitleStyle="fs-8 text-muted mt-n2"
      //     // className="col-md-4 min-h-400px"
      //     menu={
      //       <FilterMenu<BaseDashboardFilters>
      //         onSubmit={(values, helper) => {
      //           setCarbonFootPrint(values);
      //         }}
      //         allFilter={carbonFootPrint}
      //       />
      //     }
      //     showMenu={true}
      //   >
      //     <CarbonFootPrints filters={carbonFootPrint} />
      //   </DashboardCard>
      // ),
      SUPPLIER_EMISSIONS_TOP: (
        <DashboardCard
          showDrag={true}
          id="SUPPLIER_EMISSIONS_TOP"
          title={
            intl.formatMessage({
              id: "HOME.SUPPLIER_EMISSIONS_TOP",
            }) +
            " - " +
            (emissionsFilter.period === "M"
              ? monthNames[emissionsFilter.month] + " " + emissionsFilter.year
              : emissionsFilter.period === "Q"
                ? emissionsFilter.quarter + " " + emissionsFilter.year
                : emissionsFilter.yearselection === "L3"
                  ? "Yearly"
                  : emissionsFilter.year)
          }
          // subtitle={
          //   "Energy consumption (MWh) distribution across locations, visualized in a pie chart for easy comparison."
          // }
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setSET(values);
                setEmissionsFilter(values);
                setShowFilter(false);
              }}
              allFilter={emissionsFilter}
              tittle={"supplier-emissions-top"}
            />
          }
          showMenu={true}
        >
          <TopEmissions filters={emissionsFilter} />
        </DashboardCard>
      ),
      EMISSIONS_BY_SCOPE3: (
        <DashboardCard
          showDrag={true}
          title={
            intl.formatMessage({
              id: "HOME.EMISSIONS_BY_SCOPE3",
            }) +
            " - " +
            (emissionByScope3.period === "M"
              ? monthNames[emissionByScope3.month] + " " + emissionByScope3.year
              : emissionByScope3.period === "Q"
                ? emissionByScope3.quarter + " " + emissionByScope3.year
                : emissionByScope3.yearselection === "L3"
                  ? "Yearly"
                  : emissionByScope3.year)
          }
          // subtitle={
          //   "Energy consumption (MWh) distribution across locations, visualized in a pie chart for easy comparison."
          // }
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          isDragging={isDragging}
          onDragStart={() => setIsDragging(true)}
          onDragEnd={() => setIsDragging(false)}
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setEBS(values);
                setEmissionByScope3(values);
                setGenderFilter(false);
              }}
              allFilter={emissionByScope3}
              monthFilter={genderfilter}
              monthAllow={false}
              monthlySelect={true}
              tittle={"emissions-by-scope3"}
            />
          }
          showMenu={true}
        >
          <EnergyChart filters={emissionByScope3} />
        </DashboardCard>
      ),
      // CIRCULAR:
      // (
      //   <DashboardCard
      //     showDrag={true}
      //     title={intl.formatMessage({ id: "HOME.CIRCULAR" })}
      //     className="col-md-4"
      //     id="CIRCULAR"
      //   />
      // ),

      ...ENVIRONMENT_DASHBOARDS,
      ...SOCIAL_DASHBOARDS,
    };
    const tenant2cards = {
      WATER_TO_WINE_RATIO: (
        <DashboardCard
          showDrag={true}
          title={
            intl.formatMessage({ id: "Water to Wine Ratio Analysis" }) +
            " - " +
            (waterToWineFilters.period === "M"
              ? monthNames[waterToWineFilters.month] +
                " " +
                waterToWineFilters.year
              : waterToWineFilters.period === "Q"
                ? waterToWineFilters.quarter + " " + waterToWineFilters.year
                : waterToWineFilters.yearselection === "L3"
                  ? "Yearly"
                  : waterToWineFilters.year)
          }
          subtitle={intl.formatMessage({ id: "HOME.WATER_WINE_CHART" })}
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values) => {
                setWTR(values);
                setWaterToWineFilters(values);
              }}
              allFilter={waterToWineFilters}
              tittle={"water-to-wine-ratio"}
            />
          }
          showMenu={true}
        >
          <EfficiencyChart
            filters={waterToWineFilters}
            locationId={WEFF}
            titel="Water(gallons) / Wine(gallons)"
            category="Efficiency"
            subCategory="Water Efficiency"
          />
        </DashboardCard>
      ),
      ENERGY_TO_WINE_RATIO: (
        <DashboardCard
          showDrag={true}
          title={
            intl.formatMessage({ id: "Energy to Wine Ratio Analysis" }) +
            " - " +
            (energyToWineFilters.period === "M"
              ? monthNames[energyToWineFilters.month] +
                " " +
                energyToWineFilters.year
              : energyToWineFilters.period === "Q"
                ? energyToWineFilters.quarter + " " + energyToWineFilters.year
                : energyToWineFilters.yearselection === "L3"
                  ? "Yearly"
                  : energyToWineFilters.year)
          }
          subtitle="Chart presenting the energy-to-wine ratio analysis, showcasing the energy consumption per gallon of wine produced."
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setETR(values);
                setEnergyToWineFilters(values);
              }}
              allFilter={energyToWineFilters}
              tittle={"energy-to-wine-ratio"}
            />
          }
          showMenu={true}
        >
          <EnergyToWineRatioChart filters={energyToWineFilters} />
        </DashboardCard>
      ),
      ENERGY_EMISSIONS_CHART: (
        <DashboardCard
          showDrag={true}
          title={
            intl.formatMessage({ id: "Energy Emission Yearly Trend" }) +
            " - " +
            (energyEmissionsChartFilters.period === "M"
              ? monthNames[energyEmissionsChartFilters.month] +
                " " +
                energyEmissionsChartFilters.year
              : energyEmissionsChartFilters.period === "Q"
                ? energyEmissionsChartFilters.quarter +
                  " " +
                  energyEmissionsChartFilters.year
                : energyEmissionsChartFilters.yearselection === "L3"
                  ? "Yearly"
                  : energyEmissionsChartFilters.year)
          }
          subtitle={intl.formatMessage({
            id: "Chart displaying the annual electricity consumption, highlighting trends in consumption over the years.",
          })}
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setEEC(values);
                setEnergyEmissionsChartFilters(values);
              }}
              allFilter={energyEmissionsChartFilters}
              tittle={"energy-emissions-chart"}
            />
          }
          showMenu={true}
        >
          <EnergyEmissionsChart filters={energyEmissionsChartFilters} />
        </DashboardCard>
      ),
      WATER_MANAGEMENT_YEARLY_TREND: (
        <DashboardCard
          showDrag={true}
          title={
            intl.formatMessage({
              id: "Purchased Electricity Yearly Trend",
            }) +
            " - " +
            (waterManagementTrendFilters.period === "M"
              ? monthNames[waterManagementTrendFilters.month] +
                " " +
                waterManagementTrendFilters.year
              : waterManagementTrendFilters.period === "Q"
                ? waterManagementTrendFilters.quarter +
                  " " +
                  waterManagementTrendFilters.year
                : waterManagementTrendFilters.yearselection === "L3"
                  ? "Yearly"
                  : waterManagementTrendFilters.year)
          }
          subtitle="Chart displaying the annual expenditure on purchased electricity, highlighting trends in spending over the years."
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setWMT(values);
                setWaterManagementTrendFilters(values);
              }}
              allFilter={waterManagementTrendFilters}
              tittle={"water-management-yearly-trend"}
            />
          }
          showMenu={true}
        >
          <WaterManagementYearlyChart filters={waterManagementTrendFilters} />
        </DashboardCard>
      ),
    };
    if (currentUser?.tenantId === 2) {
      return { ...tenant2cards, ...customerElements };
      // return {
      //   WATER_TO_WINE_RATIO: (
      //     <DashboardCard
      //       showDrag={true}
      //       title={
      //         intl.formatMessage({ id: "Water to Wine Ratio Analysis" }) +
      //         " - " +
      //         "2024"
      //       }
      //       subtitle="Chart illustrating the water-to-wine ratio analysis."
      //       subTitleStyle="fs-8 text-muted mt-n2 w-75"
      //       menu={
      //         <FilterMenu<BaseDashboardFilters>
      //           onSubmit={(values) => setWaterToWineFilters(values)}
      //           allFilter={waterToWineFilters}
      //         />
      //       }
      //       showMenu={true}
      //     >
      //       <WaterToWineRatioChart filters={waterToWineFilters} />
      //     </DashboardCard>
      //   ),
      //   ENERGY_TO_WINE_RATIO: (
      //     <DashboardCard
      //       showDrag={true}
      //       title={
      //         intl.formatMessage({ id: "Energy to Wine Ratio Analysis" }) +
      //         " - " +
      //         (energyToWineFilters.period === "M"
      //           ? monthNames[energyToWineFilters.month] +
      //             " " +
      //             energyToWineFilters.year
      //           : energyToWineFilters.period === "Q"
      //             ? energyToWineFilters.quarter +
      //               " " +
      //               energyToWineFilters.year
      //             : energyToWineFilters.period === "Y"
      //               ? energyToWineFilters.year
      //               : "")
      //       }
      //       subtitle="Chart presenting the energy-to-wine ratio analysis, showcasing the energy consumption per gallon of wine produced."
      //       subTitleStyle="fs-8 text-muted mt-n2 w-75"
      //       menu={
      //         <FilterMenu<BaseDashboardFilters>
      //           onSubmit={(values, helper) => {
      //             setEnergyToWineFilters(values);
      //           }}
      //           allFilter={energyToWineFilters}
      //         />
      //       }
      //       showMenu={true}
      //     >
      //       <EnergyToWineRatioChart filters={energyToWineFilters} />
      //     </DashboardCard>
      //   ),
      //   ENERGY_EMISSIONS_CHART: (
      //     <DashboardCard
      //       showDrag={true}
      //       title={
      //         intl.formatMessage({ id: "Energy Emission Yearly Trend" }) +
      //         " - " +
      //         (energyEmissionsChartFilters.period === "M"
      //           ? monthNames[energyEmissionsChartFilters.month] +
      //             " " +
      //             energyEmissionsChartFilters.year
      //           : energyEmissionsChartFilters.period === "Q"
      //             ? energyEmissionsChartFilters.quarter +
      //               " " +
      //               energyEmissionsChartFilters.year
      //             : energyEmissionsChartFilters.period === "Y"
      //               ? energyEmissionsChartFilters.year
      //               : "")
      //       }
      //       subtitle="Chart displaying the annual electricity consumption, highlighting trends in consumption over the years."
      //       subTitleStyle="fs-8 text-muted mt-n2 w-75"
      //       menu={
      //         <FilterMenu<BaseDashboardFilters>
      //           onSubmit={(values, helper) => {
      //             setEnergyEmissionsChartFilters(values);
      //           }}
      //           allFilter={energyEmissionsChartFilters}
      //         />
      //       }
      //       showMenu={true}
      //     >
      //       <EnergyEmissionsChart filters={energyEmissionsChartFilters} />
      //     </DashboardCard>
      //   ),
      //   WATER_MANAGEMENT_YEARLY_TREND: (
      //     <DashboardCard
      //       showDrag={true}
      //       title={
      //         intl.formatMessage({
      //           id: "Purchased Electricity Yearly Trend",
      //         }) +
      //         " - " +
      //         (waterManagementTrendFilters.period === "M"
      //           ? monthNames[waterManagementTrendFilters.month] +
      //             " " +
      //             waterManagementTrendFilters.year
      //           : waterManagementTrendFilters.period === "Q"
      //             ? waterManagementTrendFilters.quarter +
      //               " " +
      //               waterManagementTrendFilters.year
      //             : waterManagementTrendFilters.period === "Y"
      //               ? waterManagementTrendFilters.year
      //               : "")
      //       }
      //       subtitle="Chart displaying the annual expenditure on purchased electricity, highlighting trends in spending over the years."
      //       subTitleStyle="fs-8 text-muted mt-n2 w-75"
      //       menu={
      //         <FilterMenu<BaseDashboardFilters>
      //           onSubmit={(values, helper) => {
      //             setWaterManagementTrendFilters(values);
      //           }}
      //           allFilter={waterManagementTrendFilters}
      //         />
      //       }
      //       showMenu={true}
      //     >
      //       <WaterManagementYearlyTrendChart
      //         filters={waterManagementTrendFilters}
      //       />
      //     </DashboardCard>
      //   ),
      // };
    }
    if (currentUser?.userType === "Supplier") {
      return {
        // HOME_CEO_PLEDGE: (
        //   <DashboardCard
        //     showDrag={true}
        //     id={"HOME_CEO_PLEDGE"}
        //     className="text-white col-md-6 mh-300px "
        //     onDragStart={() => setIsDragging(true)}
        //     onDragEnd={() => setIsDragging(false)}
        //     menu={
        //       <FilterMenu<BaseDashboardFilters>
        //         onSubmit={(values, helper) => {
        //           setPledgeFilters(values);

        //         }}
        //         CEO_PLEDGE={true}
        //         filterClass="text-warning"
        //         filterContainerStyle={{
        //           background: "rgb(255, 248, 221,0.2)",
        //           border: "none !important",
        //         }}
        //       />
        //     }
        //     showMenu={true}
        //     title={
        //       accountType === "client"
        //         ? intl.formatMessage({ id: "HOME.CEO_PLEDGE" })
        //         : ""
        //     }
        //     // title={""}
        //     containerStyle={{
        //       background:
        //         "linear-gradient(180deg, #3A8D81 0%, #0E265B 98.96%)",
        //     }}
        //   >
        //     {accountType === "client" ? (
        //       <ClientCard pledgeFilters={pledgeFilters as any} />
        //     ) : (
        //       <ESGBadge />
        //     )}
        //   </DashboardCard>
        // ),
        TOTAL_ESG_YEAR: (
          <DashboardCard
            showDrag={true}
            className={clsx("mh-300px text-black col-md-6 text-black")}
            title={""}
            id={"HOME_CEO_PLEDGE"}
            onDragStart={() => setIsDragging(true)}
            onDragEnd={() => setIsDragging(false)}
            menu={
              <FilterMenu<BaseDashboardFilters>
                onSubmit={(values, helper) => {
                  setHCP(values);
                  setPledgeFilters(values);
                }}
                allFilter={pledgeFilters}
                CEO_PLEDGE={true}
                filterClass="text-warning"
                filterContainerStyle={{
                  background: "rgb(255, 248, 221,0.2)",
                  border: "none !important",
                }}
                tittle={"total-esg-year"}
              />
            }
            showMenu={false}
            containerStyle={
              {
                // ...(accountType !== "supplier" && {
                //   background: "linear-gradient(180deg, #3A8D81 0%, #0E265B 98.96%)",
                // }),
                // color: "black",
              }
            }
          >
            <ESGBadge />
          </DashboardCard>
        ),

        TOTAL_ESG_SCORE: (
          <DashboardCard
            showDrag={true}
            isDragging={isDragging}
            onDragStart={() => setIsDragging(true)}
            onDragEnd={() => setIsDragging(false)}
            id={"TOTAL_ESG_SCORE"}
            title={`${intl.formatMessage({ id: "HOME.TOTAL_ESG_SCORE" })} ${
              esgScore?.data?.[0]?.esgTotal ?? ""
            }`}
            subTitleStyle="fs-8 text-muted mt-n2"
            className={"mh-300px col-md-6"}
            menu={
              <FilterMenu<BaseDashboardFilters>
                onSubmit={(values, helper) => {
                  setTES(values);
                  setEsgFilters(values);
                }}
                allFilter={esgFilters}
                filterClass="text-warning"
                tittle={"total-esg-score"}
              />
            }
            showMenu={true}
          >
            {esgScoreLoading && <Loader icon={false} />}
            {isESGScoreError && <EmptyState isError />}
            {/* {!esgScore || (esgScore.data.length === 0 && <EmptyState />)} */}
            {!esgScoreLoading && !isESGScoreError && esgScore && (
              <div className="d-flex justify-content-evenly align-items-center w-100">
                <div className="">
                  <Chart
                    height={200}
                    type="donut"
                    options={{
                      chart: { type: "donut", toolbar: { show: false } },
                      colors: ["#3F97FF", "#f2efed"],
                      dataLabels: {
                        enabled: false,
                      },
                      legend: { show: false },
                      labels: [
                        intl.formatMessage({
                          id: "MENU.DASHBOARD.ENVIRONMENT",
                        }),
                        "",
                      ],
                      tooltip: { enabled: true },
                    }}
                    ref={chartRef}
                    series={
                      esgScore?.data?.[0]
                        ? [
                            esgScore?.data?.[0]?.percentage,
                            100 - esgScore.data?.[0]?.percentage,
                          ]
                        : [0, 100]
                    }
                  />
                </div>
                <div className="w-40 mx-10">
                  <ProgressBar
                    title={intl.formatMessage({
                      id: "MENU.DASHBOARD.ENVIRONMENT",
                    })}
                    value={esgScore.data?.[0]?.environment ?? 0}
                    color="#4CAF50"
                    bgColor="#F1F1F2"
                    label=""
                  />
                  <ProgressBar
                    title={intl.formatMessage({ id: "MENU.DASHBOARD.SOCIAL" })}
                    value={esgScore.data?.[0]?.social ?? 0}
                    color="#DE8E0A"
                    bgColor="#F1F1F2"
                    label=""
                  />
                  <ProgressBar
                    title={intl.formatMessage({
                      id: "MENU.DASHBOARD.GOVERNANCE",
                    })}
                    value={esgScore.data?.[0]?.governance ?? 0}
                    color="#042E96"
                    bgColor="#F1F1F2"
                    label=""
                  />
                </div>
              </div>
            )}
          </DashboardCard>
        ),
        SUSTAINABILITY_POSTURE: (
          <DashboardCard
            showDrag={true}
            title={
              intl.formatMessage({ id: "HOME.KPI_SUMMARY" })

              // + " - " +
              // (kpiDatafilter.period === "M"
              //   ? monthNames[kpiDatafilter.month] +
              //   " " +
              //   kpiDatafilter.year
              //   : kpiDatafilter.period === "Q"
              //     ? kpiDatafilter.quarter + " " + kpiDatafilter.year
              //     : kpiDatafilter.yearselection === "L3"
              //       ? "Yearly"
              //       :
              // kpiDatafilter.year
            }
            subtitle={""}
            subTitleStyle="fs-8 text-muted mt-n2 w-75"
            menu={
              <FilterMenu<BaseDashboardFilters>
                onSubmit={(values, helper) => {
                  setSP(values);
                  setkpiDatafilter(values);
                }}
                allFilter={kpiDatafilter}
                filterClass="text-warning"
                filterContainerStyle={{
                  background: "rgb(255, 248, 221,0.2)",
                  border: "none !important",
                }}
                monthAllow={false}
                monthFilter={true}
                monthlySelect={true}
                allowYearOnly={true}
                tittle={"sustainability-posture"}
              />
            }
            dualList={
              <DualList selectedItem={selectedItem} setKpiFetch={setKpiFetch} />
            }
            showMenu={true}
          >
            <KpiData
              setSelectItem={setSelectItem}
              filters={kpiDatafilter}
              selectedItem={selectedItem}
              kpiFetch={kpiFetch}
            />
          </DashboardCard>
        ),
        TIMELINE: (
          <DashboardCard
            showDrag={true}
            id={"TIMELINE"}
            title={intl.formatMessage({ id: "TIMELINE" })}
            ref={refs.timeline}
            menu={
              <FilterMenu<BaseDashboardFilters>
                onSubmit={(values, helper) => {
                  setTIM(values);
                  setTimeline(values);
                }}
                allFilter={timeline}
                tittle={"timeline"}
              />
            }
            showMenu={true}
          >
            {timeline && <HomeTimeline filters={timeline} />}
          </DashboardCard>
        ),
        CARBON_FOOTPRINT: (
          <DashboardCard
            showDrag={true}
            id={"CARBON_FOOTPRINT"}
            title={intl.formatMessage({ id: "HOME.CARBON_FOOTPRINT" })}
            // subtitle={intl.formatMessage({ id: "Analysis on Carbon Footprint" })}
            subTitleStyle="fs-8 text-muted mt-n2"
            className="col-12 col-md-4 min-h-600px"
            menu={
              <FilterMenu<BaseDashboardFilters>
                onSubmit={(values, helper) => {
                  setCAF(values);
                  setCarbonFootPrint(values);
                }}
                allFilter={carbonFootPrint}
                tittle={"carbon-footprint"}
              />
            }
            showMenu={true}
          >
            <CarbonFootPrints filters={carbonFootPrint} />
          </DashboardCard>
        ),
      };
    }
    return customerElements;
  }, [
    currentUser?.tenantId,
    currentUser?.userType,
    accountType,
    intl,
    pledgeFilters,
    isDragging,
    esgScore,
    esgScoreLoading,
    isESGScoreError,
    refs.analysis,
    refs.recommendations,
    refs.timeline,
    results.pending,
    results.data,
    projectScore.labels,
    projectScore.environmentScore,
    projectScore.socialScore,
    recommendations,
    timeline,
    spendSeries.labels,
    spendSeries.environmentSpend,
    spendSeries.socialSpend,
    carbonFootPrint,
    emissionsFilter,
    ENVIRONMENT_DASHBOARDS,
    SOCIAL_DASHBOARDS,
    allFilterValues,
    waterManagementTrendFilters,
    setAllFilterValues,
  ]);
  const onDragOver = (e: any) => {
    e.preventDefault();

    const mouseY = e.clientY;
    const dragElementY = dragElement?.getBoundingClientRect().y;

    if (!dragElementY) {
      return;
    }

    const mouseDistance = mouseY - dragElementY;

    if (Math.abs(mouseDistance) < 40) {
      return;
    }

    if (mouseY > dragElementY) {
      window.scrollBy({ top: 25, behavior: "smooth" });
    } else {
      window.scrollBy({ top: -25, behavior: "smooth" });
    }
  };

  return (
    <>
      <div className="row mx-1" onDrop={onDrop} onDragOver={onDragOver}>
        {order.map((elementKey) => {
          const component = (elements as any)[elementKey] as JSX.Element;
          if (!component) {
            return null;
          }
          const cloneElement = React.cloneElement(component, {
            onDragStart,
            onDragEnd,
            isDragging,
            id: elementKey,
          });
          return (
            <React.Fragment key={elementKey}>{cloneElement}</React.Fragment>
          );
        })}
      </div>

      {/* {currentUser?.userType === "Customer" && (
        <div className="row gy-5 g-xl-8 min-h-300px">
          <div className="col-12 min-h-300px">
            <GlobalMap
              title={intl.formatMessage({ id: "HOME.RISK_ANALYTICS" })}
              allFilter={allFilterValues}
            />
          </div>
        </div>
      )} */}
    </>
  );
};

const DEFAULT_ORDER = [
  "HOME_CEO_PLEDGE",
  "TOTAL_ESG_YEAR",
  "SUSTAINABILITY_POSTURE",
  "TOTAL_ESG_SCORE",
  "PROJECTED_ANALYSIS",
  "RECOMMENDATIONS",
  "TIMELINE",
  "SPEND_ANALYTICS",
  "CARBON_FOOTPRINT",
  "SUPPLIER_EMISSIONS_TOP",
  "EMISSIONS_BY_SCOPE3",
  "CIRCULAR",
];
const DEFAULT_ORDER_CUSTOMER = [
  // "CARBON_FOOTPRINT",
  // "SPEND_ANALYTICS",
  "HOME_CEO_PLEDGE",
  "TOTAL_ESG_SCORE",
  "SUSTAINABILITY_POSTURE",
  "PROJECTED_ANALYSIS",
  "RECOMMENDATIONS",
  "TIMELINE",
  "SUPPLIER_EMISSIONS_TOP",
  "EMISSIONS_BY_SCOPE3",
  "CIRCULAR",
  "WATER_MANAGEMENT",
  "ENERGY_BY_BUILDING",
  "ENERGY_EMISSIONS",
  // "EMISSIONS_BY_SCOPE",
  // "ENVIRONMENT_SPEND_ANALYTICS",
  "WASTE_MANAGEMENT",
];
const DEFAULT_ORDER_TENANT_2 = [
  "WATER_TO_WINE_RATIO",
  "ENERGY_TO_WINE_RATIO",
  "ENERGY_EMISSIONS_CHART",
  "WATER_MANAGEMENT_YEARLY_TREND",
];
interface DashboardWrapperProps {
  allFilterValues: any;
  setAllFilterValues: (values: any) => void;
}

const DashboardWrapper: React.FC = () => {
  const intl = useIntl();
  const { currentUser } = useAuth();
  const { allFilterValues, setAllFilterValues, updateDashboard } =
    useDashboardFilter();
  const [showFreshCards, setShowFreshCards] = useState<boolean>(false);
  const [showModal, setShowModal] = useState(false);
  const { data: userDataStatus, isLoading: isLoadingUserDataStatus } = useQuery(
    {
      queryKey: ["userDataStatus", currentUser?.tenantId],
      queryFn: () =>
        getUserDataStatusApi({
          tenantId: currentUser?.tenantId,
        }),
    },
  );
  const { data: location } = useGetAllLeafNodes(
    currentUser?.tenantId,
    currentUser?.userId,
  );
  // const [allFilterValues, setAllFilterValues] = useState<BaseDashboardFilters>({
  //   month: "",
  //   period: "Y",
  //   year: "",
  //   quarter: "",
  // });

  // const [order, setOrder] = useState<string[]>(() => {
  //   const savedOrder = window.localStorage.getItem("DASHBOARD_ITEMS");
  //   if (savedOrder) {
  //     const parsedOrder = JSON.parse(savedOrder);
  //     // If user is Customer, prioritize specific cards
  //     if (currentUser?.userType === "Customer") {
  //       const prioritizedOrder = [
  //         "CARBON_FOOTPRINT",
  //         "SPEND_ANALYTICS",
  //         ...parsedOrder.filter(
  //           (item: string) =>
  //             item !== "CARBON_FOOTPRINT" && item !== "SPEND_ANALYTICS",
  //         ),
  //       ];
  //       return prioritizedOrder;
  //     }
  //     return parsedOrder;
  //   } else {
  //     // If no saved order, use default based on user type
  //     return currentUser?.userType === "Customer"
  //       ? DEFAULT_ORDER_CUSTOMER
  //       : DEFAULT_ORDER;
  //   }
  // });
  const { dashboardPermission } = usePermissionsContext();
  const [order, setOrder] = useState<string[]>(() => {
    const savedOrder = window.localStorage.getItem("DASHBOARD_ITEMS");
    if (savedOrder) {
      return JSON.parse(savedOrder);
    }

    if (currentUser?.tenantId === 2)
      // return DEFAULT_ORDER_TENANT_2;
      return [...DEFAULT_ORDER_TENANT_2, ...DEFAULT_ORDER_CUSTOMER];
    return currentUser?.userType === "Customer"
      ? DEFAULT_ORDER_CUSTOMER
      : DEFAULT_ORDER;
  });
  useEffect(() => {
    window.localStorage.setItem("DASHBOARD_ITEMS", JSON.stringify(order));
  }, [order, allFilterValues]);

  const allChartsUpdate = (values: any) => {
    console.log(values, "values");
    setAllFilterValues((prev) => {
      console.log(prev, values);
      return { ...prev, ...values };
    });
  };

  const _updateOrder = useCallback((data: string[]) => {
    for (let i = 0; i < data.length; i++) {
      setOrder((prev: string[]) => {
        const newOrder = [...prev];
        if (prev.includes(data[i])) {
          const currentCardIndex = prev.indexOf(data[i]);
          newOrder.splice(currentCardIndex, 1);
        } else {
          newOrder.push(data[i]);
        }
        return newOrder;
      });
    }
  }, []);

  useEffect(() => {
    const data = Array.from(
      new Set(
        dashboardPermission
          .map((item) => mappedData[item]) // Map to values from mappedData
          .filter(
            (value) =>
              order.includes(value) && value !== undefined && value !== null,
          ),
      ),
    ).sort((a, b) => order.indexOf(a) - order.indexOf(b));
    setOrder(data);
  }, []);

  const showNewImportCards = () => {
    userDataStatus?.dataExists && setShowFreshCards(!showFreshCards);
    userDataStatus?.dataExists &&
      toast.success(
        "🌱 Your sustainability journey has already begun — keep growing, keep glowing! ✨",
      );
  };

  const showNewCreateDashBoard = () => {
    setShowModal(true);
  };
  return (
    <>
      {/* <PageTitle
        breadcrumbs={[]}
        leftComponent={
          <div className="d-flex flex-row-reverse">
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                allChartsUpdate(values);
              }}
              allFilter={allFilterValues}
            />
            <OverlayTrigger
              placement="bottom"
              overlay={
                <Tooltip id="update-dashboard-tooltip">
                  Update Dashboard
                </Tooltip>
              }
            >
              <div
                style={{
                  cursor: "pointer", // Ensure cursor is pointer for the entire div
                  display: "inline-block", // Ensure the div wraps the image tightly
                }}
                onClick={updateDashboard}
              >
                <img
                  src={refreseIcon}
                  style={{ width: "32px", height: "32.5px" }}
                  alt="Refresh Icon"
                />
              </div>
            </OverlayTrigger>
          </div>
        }
      >
        {intl.formatMessage({ id: "MENU.DASHBOARD" })}
      </PageTitle> */}
      <div className="d-flex justify-content-between">
        <div style={{ marginTop: 10 }} className="mx-3">
          <h3>{intl.formatMessage({ id: "MENU.DASHBOARD" })}</h3>
        </div>

        <div className="d-flex flex-row-reverse gap-1 ">
          <div className="">
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                // setCarbonFootPrint(values);
                allChartsUpdate(values);
              }}
              allFilter={allFilterValues}
              tittle={"Hom_Global_Filter"}
            />
          </div>

          <OverlayTrigger
            placement="bottom"
            overlay={
              <Tooltip id="update-dashboard-tooltip">
                {intl.formatMessage({ id: "UPDATE_DASHBOARD" })}
              </Tooltip>
            }
          >
            <div
              className=""
              style={{
                cursor: "pointer", // Ensure cursor is pointer for the entire div
                display: "inline-block", // Ensure the div wraps the image tightly
              }}
              onClick={updateDashboard}
            >
              <img
                src={updateDashboardIconNew}
                style={{ width: "32px", height: "32.5px" }}
                alt="Refresh Icon"
              />
            </div>
          </OverlayTrigger>

          <OverlayTrigger
            placement="bottom"
            overlay={
              <Tooltip id="3-step-process">
                {" "}
                {intl.formatMessage({ id: "Get Started" })}
              </Tooltip>
            }
          >
            <div>
              <div className="px-4" onClick={() => showNewImportCards()}>
                {showFreshCards ? (
                  <img
                    src={icon1}
                    alt="default"
                    height={32}
                    className="cursor-pointer"
                  />
                ) : (
                  <>
                    <img
                      src={icon2}
                      alt="default"
                      height={32}
                      className="cursor-pointer"
                    />
                  </>
                )}
              </div>
            </div>
          </OverlayTrigger>

          <div>
            <div
              className="btn-sm border rounded broder-1 border-dark bg-white py-1"
              onClick={() => showNewCreateDashBoard()}
            >
              <div className="d-flex gap-3 p-1 px-2 justify-content-center align-item-center bg-white">
                <img
                  src={updateDashboardIcon}
                  alt="default"
                  height={17}
                  className="cursor-pointer"
                />
                <h6 className="m-0  cursor-pointer">
                  {intl.formatMessage({ id: "Create Dashboard" })}
                </h6>
              </div>
            </div>
          </div>

          {/* <Customization order={order} updateOrder={_updateOrder} /> */}
        </div>
      </div>
      <>{showFreshCards && <FreshDataImportCardsComponent />}</>
      <>
        {showModal && (
          <SupportForNewDashboard
            showModal={showModal}
            setShowModal={setShowModal}
          />
        )}
      </>
      <DashboardPage order={order} setOrder={setOrder} location={location} />
    </>
  );
};

export default DashboardWrapper;
// export { DashboardWrapper };
