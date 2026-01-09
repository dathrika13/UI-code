import { PageTitle } from "@/_metronic/layout/core";
import { FilterMenu } from "@/app/components/FilterMenu";
import { AirPollution } from "@/app/pages/dashboard/AirPollution";
import { Customization } from "@/app/pages/dashboard/Customization";
import React, {
  useState,
  useCallback,
  useMemo,
  Fragment,
  FC,
  useEffect,
} from "react";
import { useIntl } from "react-intl";
import { useSearchParams } from "react-router-dom";
import { DashboardCard } from "./components/DashboardCard";
import { EachAreaProgress } from "./components/EachAreaProgress";
import { EmissionsChart } from "./components/EmissionsChart";
import { EnergyChart } from "./components/EnergyByBuildingChart";
import { EnergyEmissions } from "./components/EnergyEmissions";
import { EnergyHeatMapComponent } from "./components/EnergyHeatMap";
import { EnergyUseChart } from "./components/EnergyUseChart";
import { EnvironmentTimeline } from "./components/EnvrionmentTimeline";
import { SpendAnalytics } from "./components/SpendAnalytics";
import { SupplierAssessment } from "./components/SupplierAssessment";
import { WasteManagement } from "./components/WasteManagement";
import { GenericCalculatorDashboard } from "./components/GenericCalculatorDashboard";
import { WaterManagement } from "./components/WaterManagement";
import { useDashboardFilter } from "@/app/pages/dashboard/dashboardFilterContext";
import { usePermissionsContext } from "@/app/context/permissions";
import ChartType from "@/app/components/chartType";
import { EnergyEmissionsChart } from "./components/EnergyEmissionsChart";
// import WaterManagementYearlyTrendChart from "./components/WaterManagementYearlyChart";
import updateDashboardIconNew from "../../../../assets/Refresh.svg";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import { WaterManagementYearlyChart } from "./components/WaterManagementYearlyChart";
import { KpiData } from "./components/kpiData";
import { DualList } from "@/app/components/dualList";
import { WasteCategoryCalculatorDashboard } from "./components/WasteCategoryCalculatorDashboard";
import EmployeeCommutingCategoryChart from "./components/EmployeeCommutingCategoryChart";
import { CapitalGoodsCAtegory } from "./components/CapitalGoodsCAtegory";
import { FuelAndEnergyCategory } from "./components/FuelAndEnergyCategory";
import { BusinessTravelCatrgory } from "./components/BusinessTravelCatrgory";
import PgsCaetgory from "./components/PgsCaetgory";
import EOLSoldProducts from "./components/EOLSoldProducts";
import { UpstreamAndDownstream } from "./components/UpstreamAndDownstream";
import { UpstreamCategory } from "./components/UpstreamCategory";
import { ElectricityPurchasedEmission } from "./components/ElectricityPurchasedEmission";
import GenericDashboard from "./components/GenericDashboard";
import SupportForNewDashboard from "./components/RequestForNewDashboard";
import ScopeEmissionByCategory from "./components/ScopeEmissionByCategory";
import FreshDataImportCardsComponent from "@/app/pages/FreshDataImportCardsComponent/FreshDataImportCardsComponent";
import icon1 from "../../../../assets/3-steps.svg";
import icon2 from "../../../../assets/3-steps.svg";
import updateDashboardIcon from "../../../../assets/Dashboardicon.png";

import { useQuery } from "@tanstack/react-query";
import { getUserDataStatusApi } from "@/app/pages/GhgCalculator/api";
import { useAuth } from "../auth";
import toast from "react-hot-toast";
import { value } from "valibot";
import FilterByLocation, {
  getAllLocations,
} from "@/app/components/FilterByLocation";
import EfficiencyChart from "./components/EfficiencyChart";
import { useGetAllLeafNodes } from "@/app/pages/Organisation-setup/api/api";
import { IoMdArrowRoundBack } from "react-icons/io";
import InsightsPage from "@/app/pages/insights";
import { getcontextApiCall } from "@/app/pages/notification/api";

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

const mappedData = {
  // "Air Pollution": "AIR_POLLUTION",
  "Emission By Scope": "EMISSIONS_BY_SCOPE",
  "Emissions by Scope": "Emissions_BY_SCOPE",
  "Energy Heatmap": "ENERGY_HEAT_MAP",
  "Energy Use": "ENERGY_USE",
  "Energy Used by Building": "ENERGY_BY_BUILDING",
  "Energy Emission Yearly Trend": "ENERGY_EMISSIONS_CHART",
  "Electricity Purchased Emissions": "ELECTRICITY_PURCHASED_EMISSION",
  "Energy to Wine Ratio Analysis": "ENERGY_TO_WINE_RATIO",
  "Environment Timelines": "ENVIRONMENT_TIMELINES",
  "Environment Spend Analytics": "ENVIRONMENT_SPEND_ANALYTICS",
  "Progress in Each Area": "PROGRESS_IN_EACH_AREA",
  "Total Energy Emissions": "TOTAL_ENERGY_EMISSIONS",
  "Total Energy Emissions (Mt CO2e)": "TOTAL_ENERGY_EMISSIONS",
  "Waste Management": "WASTE_MANAGEMENT",
  "Water Management": "WATER_MANAGEMENT",
  "Water to Wine Ratio Analysis": "WATER_TO_WINE_RATIO",
  "Purchased Electricity Yearly Trend": "WATER_MANAGEMENT_YEARLY_TREND",
  "Emissions by Scope 3": "Emissions by Scope 3",
  "Generic Calculator": "GENERIC_CALCULATOR",
  "Request New Dashboard": "REQUEST_FOR_NEW_DASHBOARD",
  // "Sustainability Data": "SUSTAINABILITY_POSTURE",

  "Waste Category": "WASTE_CATEGORY",
  "Upstream and Downstream": "UP_DOWN_CATEGORY",

  "Employee Commuting": "EMPLOYEE_COMMUTING_CATEGORY",
  "Purchased Goods and services": "PURCHASED_GOODS_AND_SERVICES",
  "Capital Goods": "CAPITAL_GOODS_CATEGORY",
  "Fuel & Energy": "FUEL_AND_ENERGY",
  "Business Travel": "BUSINESS_TRAVEL",
  "Upstream Leased Assets": "UPSTREAM_CATEGORY",
  "EOL Sold Products": "EOL_SOLD_PRODUCTS",
  "Supplier Assessment": "SUPPLIER_ASSESSMENTS",
  "Waste Management Generic": "WASTE_MANAGEMENT_GENERIC",
  "Water Management Generic": "WATER_MANAGEMENT_GENERIC",
  "Scope 1 Emissions by Category": "SCOPE_1_EMISSIONS",
  "Scope 2 Emissions by Category": "SCOPE_2_EMISSIONS",
};
const Environment = ({
  order,
  setOrder,
  location,
  setShowInsight,
}: {
  order: string[];
  setOrder: React.Dispatch<React.SetStateAction<string[]>>;
  location: any;
  setShowInsight: (val: boolean) => void;
}) => {
  const [searchParam] = useSearchParams();
  const param = searchParam.get("param");
  const { permissions } = usePermissionsContext();
  const availableScreens = Object.keys(permissions);
  const intl = useIntl();
  const [dragElement, setDragElement] = useState<HTMLDivElement | null>(null);
  const { allFilterValues, setAllFilterValues } = useDashboardFilter();
  const [isDragging, setIsDragging] = useState(false);
  const [newDataState, setNewDataState] = useState(allFilterValues);
  const [emissionByScope3Filters, setEmissionByScope3Filters] =
    useState<BaseDashboardFilters>(allFilterValues);
  const [scope1EmissionFilters, setScope1EmissionFilters] =
    useState<BaseDashboardFilters>(allFilterValues);
  const [scope2EmissionFilters, setScope2EmissionFilters] =
    useState<BaseDashboardFilters>(allFilterValues);
  const [progressAreaFilters, setProgressAreaFilters] =
    useState<BaseDashboardFilters>(allFilterValues);
  const [emissionByScopeFilters, setEmissionByScopeFilters] =
    useState<BaseDashboardFilters>(allFilterValues);
  const [energyUseFilters, setEnergyUseFilters] =
    useState<BaseDashboardFilters>(allFilterValues);

  const [waterUseFilters, setWaterUseFilters] =
    useState<BaseDashboardFilters>(allFilterValues);

  const [wasteFilters, setWasteFilters] =
    useState<BaseDashboardFilters>(allFilterValues);
  const [genericFilters, setGenericFilters] =
    useState<BaseDashboardFilters>(allFilterValues);

  const [totalEnergyEmissionsFilters, setTotalEnergyEmissionsFilters] =
    useState<BaseDashboardFilters>(allFilterValues);

  const [heatMapFilters, setHeatMapFilters] =
    useState<BaseDashboardFilters>(allFilterValues);

  const [energyUseBarFilters, setEnergyUseBarFilters] =
    useState<BaseDashboardFilters>(allFilterValues);
  const [envTimelineFilters, setEnvTimelineFilters] =
    useState<BaseDashboardFilters>(allFilterValues);
  const [assessmentFilters, setAssessmentsFilter] =
    useState<BaseDashboardFilters>(allFilterValues);

  const [airPollutionFilters, setAirPollutions] =
    useState<BaseDashboardFilters>(allFilterValues);

  const [envSocialFilters, setEnvSocialFilters] =
    useState<BaseDashboardFilters>(allFilterValues);

  const [waterToWineFilters, setWaterToWineFilters] =
    useState<BaseDashboardFilters>(allFilterValues);
  const [energyToWineFilters, setEnergyToWineFilters] =
    useState<BaseDashboardFilters>(allFilterValues);
  const [energyEmissionsChartFilters, setEnergyEmissionsChartFilters] =
    useState<BaseDashboardFilters>(allFilterValues);
  const [
    electricityPurchasedEmissionsFilters,
    setElectricityPurchasedEmissionsFilters,
  ] = useState<BaseDashboardFilters>(allFilterValues);
  const [wasteManagGenericFilters, setWasteManagGenericFilters] =
    useState<BaseDashboardFilters>(allFilterValues);
  const [waterManagGenericFilters, setWaterManagGenericFilters] =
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

  //waste category
  const [wasteCategoryFilters, setWasteCategoryFilters] =
    useState<BaseDashboardFilters>(allFilterValues);

  //waste category
  const [upDownFilters, setUpDownFilters] =
    useState<BaseDashboardFilters>(allFilterValues);

  // employee commuting
  const [employeeCommutingFilters, setemployeeCommutingFilters] =
    useState<BaseDashboardFilters>(allFilterValues);

  // PGS
  const [pgsFilters, setPgsFilters] =
    useState<BaseDashboardFilters>(allFilterValues);

  // EOL Solid
  const [EolSolidFilters, setEolSolidFilters] =
    useState<BaseDashboardFilters>(allFilterValues);

  //capital goods
  const [capitalGoodsFilters, setCapitalGoodsFilters] =
    useState<BaseDashboardFilters>(allFilterValues);

  //Fuel and energy
  const [fuelAndEnergyFilters, setFuelAndEnergyFilters] =
    useState<BaseDashboardFilters>(allFilterValues);

  //Business travel category
  const [businessTravelFilters, setBusinessTravelFilters] =
    useState<BaseDashboardFilters>(allFilterValues);

  //Upstream category
  const [upstreamCategoryFilters, setUpstreamCategoryFilters] =
    useState<BaseDashboardFilters>(allFilterValues);

  // store contest data
  const [preferance, setPreferance] = useState<any>();

  // State tracking variables for each filter
  const [PA, setPA] = useState<any>(null); // ProgressArea
  const [EBS, setEBS] = useState<any>(null); // EmissionByScope
  const [EUB, setEUB] = useState<any>(null); // EnergyUsedByBuilding
  const [WM, setWM] = useState<any>(null); // WaterManagement
  const [WAM, setWAM] = useState<any>(null); // WasteManagement
  const [GC, setGC] = useState<any>(null); // GenericCalculator
  const [CG, setCG] = useState<any>(null); // CapitalGoods
  const [FE, setFE] = useState<any>(null); // FuelAndEnergy
  const [BT, setBT] = useState<any>(null); // BusinessTravel
  const [UA, setUA] = useState<any>(null); // UpstreamAssets
  const [EC, setEC] = useState<any>(null); // EmployeeCommuting
  const [PGS, setPGS] = useState<any>(null); // PurchasedGoodsServices
  const [EOL, setEOL] = useState<any>(null); // EOLProducts
  const [WC, setWC] = useState<any>(null); // WasteCategory
  const [UD, setUD] = useState<any>(null); // UpDown
  const [TTE, setTTE] = useState<any>(null); // TotalEnergyEmissions
  const [EHM, setEHM] = useState<any>(null); // EnergyHeatMap
  const [EU, setEU] = useState<any>(null); // EnergyUse
  const [ET, setET] = useState<any>(null); // EnvironmentTimeline
  const [SA, setSA] = useState<any>(null); // SupplierAssessment
  const [AP, setAP] = useState<any>(null); // AirPollution
  const [ESA, setESA] = useState<any>(null); // EnvironmentSpendAnalytics
  const [EBS3, setEBS3] = useState<any>(null); // EmissionByScope3
  const [WTW, setWTW] = useState<any>(null); // WaterToWine
  const [ETW, setETW] = useState<any>(null); // EnergyToWine
  const [EEC, setEEC] = useState<any>(null); // EnergyEmissionsChart
  const [EPE, setEPE] = useState<any>(null); // ElectricityPurchasedEmissions
  const [WMG, setWMG] = useState<any>(null); // WasteManagementGeneric
  const [WAMG, setWAMG] = useState<any>(null); // WaterManagementGeneric
  const [S1E, setS1E] = useState<any>(null); // Scope1Emissions
  const [S2E, setS2E] = useState<any>(null); // Scope2Emissions
  const [WMT, setWMT] = useState<any>(null); // WaterManagementTrend

  const [showEnergyEmmission, setShowEnergyEmmission] = useState("bar");
  const [showEnergytrade, setshowEnergytrade] = useState("bar");
  const [showElecPEm, setshowElecPEm] = useState("bar");
  const [showWasteGeneric, setshowWasteGeneric] = useState("bar");
  const [showWaterGeneric, setshowWaterGeneric] = useState("bar");
  const [showScope1, setshowScope1] = useState("bar");
  const [showScope2, setshowScope2] = useState("bar");
  const [showWaterManagment, setshowWaterManagment] = useState("bar");
  const [showswaterManagment1, setShowWaterManagment1] = useState("bar");
  const [showswaterwine, setShowWaterwin] = useState("win");
  const [showsenergywine, setShowenergywin] = useState("line");
  const [showEmissionScope, setEmissionScope] = useState("bar");
  const [showsGenericCalculator, setShowsGenericCalculator] = useState("bar");
  const [showsWasteCategoryCalculator, setShowsWasteCategoryCalculator] =
    useState("bar");
  const [showsUpDownCalculator, setShowsUpDownCalculator] = useState("bar");

  const [showswasteManagment1, setShowWasteManagment1] = useState("bar");
  const [showEmployeeCommuting, setShowEmployeeCommuting] = useState("bar");
  const [showPGS, setShowPGS] = useState("bar");
  const [showEOLSolid, setShowEOLSolid] = useState("bar");

  const [showsCapitalGoods, setShowCapitalGoods] = useState("bar");
  const [showsFuelAndEnergy, setShowFuelAndEnergy] = useState("bar");
  const [showsBusinessTravel, setShowBusinessTravel] = useState("bar");

  const [showsUpstreamCategory, setUpstreamCategory] = useState("bar");

  const [showspend, setShowspend] = useState("line");
  //States for filttering the data based on the location
  const [selectedItems, setSelectedItems] = useState<LocationDashboard[]>([]);
  const [EPEBYLOC, setEPEBYLOC] = useState<LocationDashboard[]>(); // ElectricityPurchasedEmissions
  const [WEFF, setWEFF] = useState<LocationDashboard[]>([]); // Water efficience
  const [EFF, setEFF] = useState<LocationDashboard[]>([]); // Energy efficiency
  const [EPC, setEPC] = useState<LocationDashboard[]>([]); // Electricity Purchased
  const [TEM, setTEM] = useState<LocationDashboard[]>([]); // Total Energy Emissions
  const [ECYT, setECYT] = useState<LocationDashboard[]>([]); // Energy consumption yearly trend

  const { currentUser }: any = useAuth();
  useEffect(() => {
    if (location && location?.length > 0) {
      const Location = getAllLocations(location, currentUser?.tenantId).map(
        (el) => ({ id: el.id, locationName: el.tag }),
      );
      const ID = Location.slice(0, 5);
      setWEFF(ID);
      setEFF(ID);
      setEPC(ID);
      setTEM(ID);
      setECYT(ID);
    }
  }, [location, currentUser]);

  useEffect(() => {
    const fetchData = async () => {
      const response = await ContestCall();
      console.log(response?.preferences);
      // This will show the actual resolved object
      if (response?.preferences) {
        setPreferance(response?.preferences);
      }
    };
    fetchData();

    const preferenceItem = () => {
      preferance?.find((ele) => {
        return (
          ele?.type === "Dashboard Filter" &&
          ele.entityName === "TOTAL_ENERGY_EMISSIONS"
        );
      });
    };
    console.log(preferenceItem());
    setProgressAreaFilters(PA || allFilterValues);
    setEmissionByScopeFilters(EBS || allFilterValues);
    setEnergyUseFilters(EUB || allFilterValues);
    setWasteFilters(WAM || allFilterValues);
    setTotalEnergyEmissionsFilters(TTE || allFilterValues);
    setHeatMapFilters(EHM || allFilterValues);
    setEnergyUseBarFilters(EU || allFilterValues);
    setEnvTimelineFilters(ET || allFilterValues);
    setAssessmentsFilter(SA || allFilterValues);
    setAirPollutions(AP || allFilterValues);
    setEnvSocialFilters(ESA || allFilterValues);
    setWaterUseFilters(WM || allFilterValues);
    setWaterToWineFilters(WTW || allFilterValues);
    setEnergyToWineFilters(ETW || allFilterValues);
    setEnergyEmissionsChartFilters(EEC || allFilterValues);
    setWaterManagementTrendFilters(WMT || allFilterValues);
    setEmissionByScope3Filters(EBS3 || allFilterValues);
    setGenericFilters(GC || allFilterValues);
    setWasteCategoryFilters(WC || allFilterValues);
    setUpDownFilters(UD || allFilterValues);
    setemployeeCommutingFilters(EC || allFilterValues);
    setPgsFilters(PGS || allFilterValues);
    setEolSolidFilters(EOL || allFilterValues);
    setCapitalGoodsFilters(CG || allFilterValues);
    setBusinessTravelFilters(BT || allFilterValues);
    setUpstreamCategoryFilters(UA || allFilterValues);
    setFuelAndEnergyFilters(FE || allFilterValues);
    setElectricityPurchasedEmissionsFilters(EPE || allFilterValues);
    setWasteManagGenericFilters(WMG || allFilterValues);
    setWaterManagGenericFilters(WAMG || allFilterValues);
    setScope1EmissionFilters(S1E || allFilterValues);
    setScope2EmissionFilters(S2E || allFilterValues);
  }, [allFilterValues]);

  const ContestCall = async () => {
    try {
      const response = await getcontextApiCall({
        currentUserName: currentUser.userName,
      });
      // setUpdateContext(response);
      // Do something with the response
      return response;
    } catch (error) {
      console.error("Error in getcontextApiCall:", error);
      // Handle error if needed
    }
  };

  const onDrop = useCallback(
    (event: React.DragEvent<HTMLDivElement>) => {
      event.dataTransfer.dropEffect = "move";
      const draggedElementID = event.dataTransfer.getData("text/plain");
      if (!draggedElementID) {
        return;
      }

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
        window.localStorage.setItem("ENVIRONMENT_ITEMS", JSON.stringify(prev));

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

  const elements = useMemo(
    () => ({
      PROGRESS_IN_EACH_AREA: (
        <DashboardCard
          showDrag={true}
          title={
            intl.formatMessage({
              id: "ENVIRONMENT.PROGRESS_IN_EACH_AREA",
            }) +
            " - " +
            (progressAreaFilters.period === "M"
              ? monthNames[progressAreaFilters.month] +
                " " +
                progressAreaFilters.year
              : progressAreaFilters.period === "Q"
                ? progressAreaFilters.quarter + " " + progressAreaFilters.year
                : progressAreaFilters.yearselection === "L3"
                  ? intl.formatMessage({ id: "Yearly" })
                  : progressAreaFilters.year)
          }
          // subtitle={
          //   "Energy consumption (MWh) distribution across locations, visualized in a pie chart for easy comparison."
          // }
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setPA(values);
                setProgressAreaFilters(values);
              }}
              allFilter={progressAreaFilters}
              filterClass="text-warning"
              filterContainerStyle={{
                background: "rgb(255, 248, 221,0.2)",
                border: "none !important",
              }}
              monthAllow={false}
              monthFilter={true}
              monthlySelect={true}
              setFilterData={setProgressAreaFilters}
              tittle={"PROGRESS_IN_EACH_AREA"}
            />
          }
          showMenu={true}
        >
          <EachAreaProgress filters={progressAreaFilters as any} />
        </DashboardCard>
      ),

      EMISSIONS_BY_SCOPE: (
        <DashboardCard
          showDrag={true}
          title={
            intl.formatMessage({
              id: `${
                availableScreens.includes("GHGCALCSCOPE3")
                  ? intl.formatMessage({
                      id: "HOME.TOTAL_EMISSIONS",
                    })
                  : intl.formatMessage({
                      id: "HOME.EMISSIONS_SCOPE12",
                    })
              }`,
            }) +
            " - " +
            (emissionByScopeFilters.period === "M"
              ? monthNames[emissionByScopeFilters.month] +
                " " +
                emissionByScopeFilters.year
              : emissionByScopeFilters.period === "Q"
                ? emissionByScopeFilters.quarter +
                  " " +
                  emissionByScopeFilters.year
                : emissionByScopeFilters.yearselection === "L3"
                  ? intl.formatMessage({ id: "Yearly" })
                  : emissionByScopeFilters.year)
          }
          subtitle={""}
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setEBS(values);
                setEmissionByScopeFilters(values);
              }}
              allFilter={emissionByScopeFilters}
              tittle={"EMISSIONS_BY_SCOPE"}
            />
          }
          selectChart={<ChartType setShowshowTypeChart={setEmissionScope} />}
          showMenu={true}
        >
          <EmissionsChart
            availableScreens={availableScreens}
            filters={emissionByScopeFilters}
            showTypeChart={showEmissionScope}
          />
        </DashboardCard>
      ),

      ENERGY_BY_BUILDING: (
        <DashboardCard
          showDrag={true}
          title={
            intl.formatMessage({
              id: "Energy Used by Location",
            }) +
            " - " +
            (energyUseFilters.period === "M"
              ? monthNames[energyUseFilters.month] + " " + energyUseFilters.year
              : energyUseFilters.period === "Q"
                ? energyUseFilters.quarter + " " + energyUseFilters.year
                : energyUseFilters.yearselection === "L3"
                  ? intl.formatMessage({ id: "Yearly" })
                  : energyUseFilters.year)
          }
          // subtitle={
          //   "Energy consumption (MWh) distribution across locations, visualized in a pie chart for easy comparison."
          // }
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setEUB(values);
                setEnergyUseFilters(values);
              }}
              allFilter={energyUseFilters}
              tittle={"ENERGY_BY_BUILDING"}
            />
          }
          showMenu={true}
        >
          <EnergyChart filters={energyUseFilters} />
        </DashboardCard>
      ),

      WATER_MANAGEMENT: (
        <DashboardCard
          showDrag={true}
          title={
            intl.formatMessage({
              id: "ENVIRONMENT.WATER_MANAGEMENT",
            }) +
            " - " +
            (waterUseFilters.period === "M"
              ? monthNames[waterUseFilters.month] + " " + waterUseFilters.year
              : waterUseFilters.period === "Q"
                ? waterUseFilters.quarter + " " + waterUseFilters.year
                : waterUseFilters.yearselection === "L3"
                  ? intl.formatMessage({ id: "Yearly" })
                  : waterUseFilters.year)
          }
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setWM(values);
                setWaterUseFilters(values);
              }}
              allFilter={waterUseFilters}
              tittle={"WATER_MANAGEMENT"}
            />
          }
          selectChart={
            <ChartType setShowshowTypeChart={setShowWaterManagment1} />
          }
          showMenu={true}
        >
          <WaterManagement
            filters={waterUseFilters}
            showTypeChart={showswaterManagment1}
          />
        </DashboardCard>
      ),

      WASTE_MANAGEMENT: (
        <DashboardCard
          showDrag={true}
          title={
            intl.formatMessage({
              id: "ENVIRONMENT.WASTE_MANAGEMENT",
            }) +
            " - " +
            (wasteFilters.period === "M"
              ? monthNames[wasteFilters.month] + " " + wasteFilters.year
              : wasteFilters.period === "Q"
                ? wasteFilters.quarter + " " + wasteFilters.year
                : wasteFilters.yearselection === "L3"
                  ? intl.formatMessage({ id: "Yearly" })
                  : wasteFilters.year)
          }
          subtitle={intl.formatMessage({
            id: "Emissions_from_Waste_Generation",
          })}
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setWAM(values);
                setWasteFilters(values);
              }}
              allFilter={wasteFilters}
              tittle={"WASTE_MANAGEMENT"}
            />
          }
          selectChart={
            <ChartType setShowshowTypeChart={setShowWasteManagment1} />
          }
          showMenu={true}
        >
          <WasteManagement
            filters={wasteFilters}
            showTypeChart={showswasteManagment1}
          />
        </DashboardCard>
      ),

      GENERIC_CALCULATOR: (
        <DashboardCard
          showDrag={true}
          title={
            intl.formatMessage({
              id: "ENVIRONMENT.GENERIC_CALCULATOR",
            }) +
            " - " +
            (genericFilters.period === "M"
              ? monthNames[genericFilters.month] + " " + genericFilters.year
              : genericFilters.period === "Q"
                ? genericFilters.quarter + " " + genericFilters.year
                : genericFilters.yearselection === "L3"
                  ? intl.formatMessage({ id: "Yearly" })
                  : genericFilters.year)
          }
          subtitle={intl.formatMessage({
            id: "generic_calculator",
          })}
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setGC(values);
                setGenericFilters(values);
              }}
              allFilter={genericFilters}
              tittle={"GENERIC_CALCULATOR"}
            />
          }
          selectChart={
            <ChartType setShowshowTypeChart={setShowsGenericCalculator} />
          }
          showMenu={true}
        >
          <GenericCalculatorDashboard
            filters={genericFilters}
            showTypeChart={showsGenericCalculator}
          />
        </DashboardCard>
      ),

      // REQUEST_FOR_NEW_DASHBOARD: (
      //   <DashboardCard
      //     showDrag={true}
      //     title={""}
      //     subtitle={""}
      //     subTitleStyle="fs-8 text-muted mt-n2 w-75 d-flex align-items-center"
      //     menu={""}
      //     selectChart={""}
      //     showMenu={true}
      //   >
      //     <SupportForNewDashboard />
      //   </DashboardCard>
      // ),

      CAPITAL_GOODS_CATEGORY: (
        <DashboardCard
          showDrag={true}
          title={
            intl.formatMessage({
              id: "ENVIRONMENT.CAPITAL_GOODS_CATEGORY",
            }) +
            " - " +
            (capitalGoodsFilters.period === "M"
              ? monthNames[capitalGoodsFilters.month] +
                " " +
                capitalGoodsFilters.year
              : capitalGoodsFilters.period === "Q"
                ? capitalGoodsFilters.quarter + " " + capitalGoodsFilters.year
                : capitalGoodsFilters.yearselection === "L3"
                  ? intl.formatMessage({ id: "Yearly" })
                  : capitalGoodsFilters.year)
          }
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setCG(values);
                setCapitalGoodsFilters(values);
              }}
              allFilter={capitalGoodsFilters}
              tittle={"CAPITAL_GOODS_CATEGORY"}
            />
          }
          selectChart={<ChartType setShowshowTypeChart={setShowCapitalGoods} />}
          showMenu={true}
        >
          <CapitalGoodsCAtegory
            filters={capitalGoodsFilters}
            showTypeChart={showsCapitalGoods}
          />
        </DashboardCard>
      ),

      FUEL_AND_ENERGY: (
        <DashboardCard
          showDrag={true}
          title={
            intl.formatMessage({
              id: "ENVIRONMENT.FUEL_AND_ENERGY",
            }) +
            " - " +
            (fuelAndEnergyFilters.period === "M"
              ? monthNames[fuelAndEnergyFilters.month] +
                " " +
                fuelAndEnergyFilters.year
              : fuelAndEnergyFilters.period === "Q"
                ? fuelAndEnergyFilters.quarter + " " + fuelAndEnergyFilters.year
                : fuelAndEnergyFilters.yearselection === "L3"
                  ? intl.formatMessage({ id: "Yearly" })
                  : fuelAndEnergyFilters.year)
          }
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setFE(values);
                setFuelAndEnergyFilters(values);
              }}
              allFilter={fuelAndEnergyFilters}
              tittle={"FUEL_AND_ENERGY"}
            />
          }
          selectChart={
            <ChartType setShowshowTypeChart={setShowFuelAndEnergy} />
          }
          showMenu={true}
        >
          <FuelAndEnergyCategory
            filters={fuelAndEnergyFilters}
            showTypeChart={showsFuelAndEnergy}
          />
        </DashboardCard>
      ),

      BUSINESS_TRAVEL: (
        <DashboardCard
          showDrag={true}
          title={
            intl.formatMessage({
              id: "ENVIRONMENT.BUSINESS_TRAVEL",
            }) +
            " - " +
            (businessTravelFilters.period === "M"
              ? monthNames[businessTravelFilters.month] +
                " " +
                businessTravelFilters.year
              : businessTravelFilters.period === "Q"
                ? businessTravelFilters.quarter +
                  " " +
                  businessTravelFilters.year
                : businessTravelFilters.yearselection === "L3"
                  ? intl.formatMessage({ id: "Yearly" })
                  : businessTravelFilters.year)
          }
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setBT(values);
                setBusinessTravelFilters(values);
              }}
              allFilter={businessTravelFilters}
              tittle={"BUSINESS_TRAVEL"}
            />
          }
          selectChart={
            <ChartType setShowshowTypeChart={setShowBusinessTravel} />
          }
          showMenu={true}
        >
          <BusinessTravelCatrgory
            filters={businessTravelFilters}
            showTypeChart={showsBusinessTravel}
          />
        </DashboardCard>
      ),

      UPSTREAM_CATEGORY: (
        <DashboardCard
          showDrag={true}
          title={
            intl.formatMessage({
              id: "ENVIRONMENT.UPSTREAM_CATEGORY",
            }) +
            " - " +
            (upstreamCategoryFilters.period === "M"
              ? monthNames[upstreamCategoryFilters.month] +
                " " +
                upstreamCategoryFilters.year
              : upstreamCategoryFilters.period === "Q"
                ? upstreamCategoryFilters.quarter +
                  " " +
                  upstreamCategoryFilters.year
                : upstreamCategoryFilters.yearselection === "L3"
                  ? intl.formatMessage({ id: "Yearly" })
                  : upstreamCategoryFilters.year)
          }
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setUA(values);

                setUpstreamCategoryFilters(values);
              }}
              allFilter={upstreamCategoryFilters}
              tittle={"UPSTREAM_CATEGORY"}
            />
          }
          selectChart={<ChartType setShowshowTypeChart={setUpstreamCategory} />}
          showMenu={true}
        >
          <UpstreamCategory
            filters={upstreamCategoryFilters}
            showTypeChart={showsUpstreamCategory}
          />
        </DashboardCard>
      ),

      EMPLOYEE_COMMUTING_CATEGORY: (
        <DashboardCard
          showDrag={true}
          title={
            intl.formatMessage({
              id: "HOME.EMPLOYEE_COMMUTE",
            }) +
            " - " +
            (employeeCommutingFilters.period === "M"
              ? monthNames[employeeCommutingFilters.month] +
                " " +
                employeeCommutingFilters.year
              : employeeCommutingFilters.period === "Q"
                ? employeeCommutingFilters.quarter +
                  " " +
                  employeeCommutingFilters.year
                : employeeCommutingFilters.yearselection === "L3"
                  ? intl.formatMessage({ id: "Yearly" })
                  : employeeCommutingFilters.year)
          }
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setEC(values);

                setemployeeCommutingFilters(values);
              }}
              allFilter={employeeCommutingFilters}
              tittle={"EMPLOYEE_COMMUTING_CATEGORY"}
            />
          }
          selectChart={
            <ChartType setShowshowTypeChart={setShowEmployeeCommuting} />
          }
          showMenu={true}
        >
          <EmployeeCommutingCategoryChart
            filters={employeeCommutingFilters}
            showTypeChart={showEmployeeCommuting}
          />
        </DashboardCard>
      ),

      PURCHASED_GOODS_AND_SERVICES: (
        <DashboardCard
          showDrag={true}
          title={
            intl.formatMessage({
              id: "HOME.EMPLOYEE_PURCHASE",
            }) +
            " - " +
            (pgsFilters.period === "M"
              ? monthNames[pgsFilters.month] + " " + pgsFilters.year
              : pgsFilters.period === "Q"
                ? pgsFilters.quarter + " " + pgsFilters.year
                : pgsFilters.yearselection === "L3"
                  ? intl.formatMessage({ id: "Yearly" })
                  : pgsFilters.year)
          }
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setPGS(values);
                setPgsFilters(values);
              }}
              allFilter={pgsFilters}
              tittle={"PURCHASED_GOODS_AND_SERVICES"}
            />
          }
          selectChart={<ChartType setShowshowTypeChart={setShowPGS} />}
          showMenu={true}
        >
          <PgsCaetgory filters={pgsFilters} showTypeChart={showPGS} />
        </DashboardCard>
      ),

      EOL_SOLD_PRODUCTS: (
        <DashboardCard
          showDrag={true}
          title={
            intl.formatMessage({
              id: "HOME.EOL_PRODUCTS",
            }) +
            " - " +
            (EolSolidFilters.period === "M"
              ? monthNames[EolSolidFilters.month] + " " + EolSolidFilters.year
              : EolSolidFilters.period === "Q"
                ? EolSolidFilters.quarter + " " + EolSolidFilters.year
                : EolSolidFilters.yearselection === "L3"
                  ? intl.formatMessage({ id: "Yearly" })
                  : EolSolidFilters.year)
          }
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setEOL(values);
                setEolSolidFilters(values);
              }}
              allFilter={EolSolidFilters}
              tittle={"EOL_SOLD_PRODUCTS"}
            />
          }
          selectChart={<ChartType setShowshowTypeChart={setShowEOLSolid} />}
          showMenu={true}
        >
          <EOLSoldProducts
            filters={EolSolidFilters}
            showTypeChart={showEOLSolid}
          />
        </DashboardCard>
      ),

      WASTE_CATEGORY: (
        <DashboardCard
          showDrag={true}
          title={
            intl.formatMessage({
              id: "ENVIRONMENT.WASTE_CATEGORY",
            }) +
            " - " +
            (wasteCategoryFilters.period === "M"
              ? monthNames[wasteCategoryFilters.month] +
                " " +
                wasteCategoryFilters.year
              : wasteCategoryFilters.period === "Q"
                ? wasteCategoryFilters.quarter + " " + wasteCategoryFilters.year
                : wasteCategoryFilters.yearselection === "L3"
                  ? intl.formatMessage({ id: "Yearly" })
                  : wasteCategoryFilters.year)
          }
          subtitle={""}
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setWC(values);

                setWasteCategoryFilters(values);
              }}
              allFilter={wasteCategoryFilters}
              tittle={"WASTE_CATEGORY"}
            />
          }
          selectChart={
            <ChartType setShowshowTypeChart={setShowsWasteCategoryCalculator} />
          }
          showMenu={true}
        >
          <WasteCategoryCalculatorDashboard
            filters={wasteCategoryFilters}
            showTypeChart={showsWasteCategoryCalculator}
          />
        </DashboardCard>
      ),

      UP_DOWN_CATEGORY: (
        <DashboardCard
          showDrag={true}
          title={
            intl.formatMessage({
              id: "ENVIRONMENT.UP_DOWN_CATEGORY",
            }) +
            " - " +
            (upDownFilters.period === "M"
              ? monthNames[upDownFilters.month] + " " + upDownFilters.year
              : upDownFilters.period === "Q"
                ? upDownFilters.quarter + " " + upDownFilters.year
                : upDownFilters.yearselection === "L3"
                  ? intl.formatMessage({ id: "Yearly" })
                  : upDownFilters.year)
          }
          subtitle={""}
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setUD(values);
                setUpDownFilters((prev) => {
                  return { ...prev, ...values };
                });
              }}
              allFilter={upDownFilters}
              tittle={"UP_DOWN_CATEGORY"}
            />
          }
          selectChart={
            <ChartType setShowshowTypeChart={setShowsUpDownCalculator} />
          }
          showMenu={true}
        >
          <UpstreamAndDownstream
            filters={upDownFilters}
            showTypeChart={showsUpDownCalculator}
          />
        </DashboardCard>
      ),

      TOTAL_ENERGY_EMISSIONS: (
        <DashboardCard
          showDrag={true}
          title={
            intl.formatMessage({
              id: "HOME.ENERGY_EMISSIONS",
            }) +
            " - " +
            (totalEnergyEmissionsFilters.period === "M"
              ? monthNames[totalEnergyEmissionsFilters.month] +
                " " +
                totalEnergyEmissionsFilters.year
              : totalEnergyEmissionsFilters.period === "Q"
                ? totalEnergyEmissionsFilters.quarter +
                  " " +
                  totalEnergyEmissionsFilters.year
                : totalEnergyEmissionsFilters.yearselection === "L3"
                  ? intl.formatMessage({ id: "Yearly" })
                  : totalEnergyEmissionsFilters.year)
          }
          subtitle={intl.formatMessage({
            id: "HOME.ENERGY_FOOTPRINT",
          })}
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                console.log("..................", values);
                setTTE(values);
                setTotalEnergyEmissionsFilters(values);
              }}
              allFilter={totalEnergyEmissionsFilters}
              tittle={"TOTAL_ENERGY_EMISSIONS"}
            />
          }
          selectChart={
            <ChartType setShowshowTypeChart={setShowEnergyEmmission} />
          }
          showMenu={true}
          locationFilter={
            <FilterByLocation
              selectedLoc={TEM}
              setSelectedLoc={setTEM}
              location={location}
              setShowInsight={setShowInsight}
              dashboardName="Total energy emissions"
            />
          }
        >
          {showEnergyEmmission && (
            <EnergyEmissions
              filters={totalEnergyEmissionsFilters}
              showTypeChart={showEnergyEmmission}
              locationId={TEM}
            />
          )}
        </DashboardCard>
      ),

      // ENERGY_HEAT_MAP: (
      //   <DashboardCard
      //     showDrag={true}
      //     title={
      //       intl.formatMessage({
      //         id: "ENVIRONMENT.ENERGY_HEAT_MAP",
      //       }) +
      //       " - " +
      //       (heatMapFilters.period === "M"
      //         ? monthNames[heatMapFilters.month] + " " + heatMapFilters.year
      //         : heatMapFilters.period === "Q"
      //           ? heatMapFilters.quarter + " " + heatMapFilters.year
      //           : heatMapFilters.yearselection === "L3"
      //             ? intl.formatMessage({ id: "Yearly" })
      //             : heatMapFilters.year)
      //     }
      //     // subtitle={
      //     //   "ENVIRONMENT.WASTE_MANAGEMENT (MWh) distribution across locations, visualized in a pie chart for easy comparison."
      //     // }
      //     subTitleStyle="fs-8 text-muted mt-n2 w-75"
      //     menu={
      //       <FilterMenu<BaseDashboardFilters>
      //         onSubmit={(values, helper) => {
      //           setEHM(values);

      //           setHeatMapFilters(values);
      //         }}
      //         allFilter={heatMapFilters}
      //         tittle={"ENERGY_HEAT_MAP"}
      //       />
      //     }
      //     showMenu={true}
      //   >
      //     <EnergyHeatMapComponent filters={heatMapFilters} />
      //   </DashboardCard>
      // ),

      ENERGY_USE: (
        <DashboardCard
          showDrag={true}
          title={
            intl.formatMessage({
              id: "ENVIRONMENT.ENERGY_USE",
            }) +
            " - " +
            (energyUseBarFilters.period === "M"
              ? monthNames[energyUseBarFilters.month] +
                " " +
                energyUseBarFilters.year
              : energyUseBarFilters.period === "Q"
                ? energyUseBarFilters.quarter + " " + energyUseBarFilters.year
                : energyUseBarFilters.yearselection === "L3"
                  ? intl.formatMessage({ id: "Yearly" })
                  : energyUseBarFilters.year)
          }
          // subtitle={
          //   "ENVIRONMENT.WASTE_MANAGEMENT (MWh) distribution across locations, visualized in a pie chart for easy comparison."
          // }
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setEU(values);
                setEnergyUseBarFilters(values);
              }}
              allFilter={energyUseBarFilters}
              tittle={"ENERGY_USE"}
            />
          }
          showMenu={true}
        >
          <EnergyUseChart filters={energyUseBarFilters} />
        </DashboardCard>
      ),

      ENVIRONMENT_TIMELINES: (
        <DashboardCard
          showDrag={true}
          title={
            intl.formatMessage({
              id: "Timelines",
            }) +
            " - " +
            (envTimelineFilters.period === "M"
              ? monthNames[envTimelineFilters.month] +
                " " +
                envTimelineFilters.year
              : envTimelineFilters.period === "Q"
                ? envTimelineFilters.quarter + " " + envTimelineFilters.year
                : envTimelineFilters.yearselection === "L3"
                  ? intl.formatMessage({ id: "Yearly" })
                  : envTimelineFilters.year)
          }
          // subtitle={
          //   "ENVIRONMENT.WASTE_MANAGEMENT (MWh) distribution across locations, visualized in a pie chart for easy comparison."
          // }
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setET(values);
                setEnvTimelineFilters(values);
              }}
              allFilter={envTimelineFilters}
              tittle={"ENVIRONMENT_TIMELINES"}
            />
          }
          showMenu={true}
        >
          <EnvironmentTimeline filters={envTimelineFilters} />
        </DashboardCard>
      ),

      SUPPLIER_ASSESSMENTS: (
        <DashboardCard
          showDrag={true}
          title={
            intl.formatMessage({
              id: "ENVIRONMENT.SUPPLIER_ASSESSMENTS",
            }) +
            " - " +
            (assessmentFilters.period === "M"
              ? monthNames[assessmentFilters.month] +
                " " +
                assessmentFilters.year
              : assessmentFilters.period === "Q"
                ? assessmentFilters.quarter + " " + assessmentFilters.year
                : assessmentFilters.yearselection === "L3"
                  ? intl.formatMessage({ id: "Yearly" })
                  : assessmentFilters.year)
          }
          // subtitle={
          //   "ENVIRONMENT.WASTE_MANAGEMENT (MWh) distribution across locations, visualized in a pie chart for easy comparison."
          // }
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setSA(values);
                setAssessmentsFilter(values);
              }}
              allFilter={assessmentFilters}
              tittle={"SUPPLIER_ASSESSMENTS"}
            />
          }
          showMenu={true}
        >
          <SupplierAssessment filters={assessmentFilters} />
        </DashboardCard>
      ),

      AIR_POLLUTION: (
        <DashboardCard
          showDrag={true}
          title={
            intl.formatMessage({
              id: "ENVIRONMENT.AIR_POLLUTION",
            }) +
            " - " +
            (airPollutionFilters.period === "M"
              ? monthNames[airPollutionFilters.month] +
                " " +
                airPollutionFilters.year
              : airPollutionFilters.period === "Q"
                ? airPollutionFilters.quarter + " " + airPollutionFilters.year
                : airPollutionFilters.yearselection === "L3"
                  ? intl.formatMessage({ id: "Yearly" })
                  : airPollutionFilters.year)
          }
          // subtitle={
          //   "ENVIRONMENT.WASTE_MANAGEMENT (MWh) distribution across locations, visualized in a pie chart for easy comparison."
          // }
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setAP(values);
                setAirPollutions(values);
              }}
              allFilter={assessmentFilters}
              tittle={"AIR_POLLUTION"}
            />
          }
          showMenu={true}
        >
          <AirPollution filters={assessmentFilters} />
        </DashboardCard>
      ),

      ENVIRONMENT_SPEND_ANALYTICS: (
        <DashboardCard
          showDrag={true}
          title={
            intl.formatMessage({
              id: "HOME.SPEND_DATA",
            }) +
            " - " +
            (envSocialFilters.period === "M"
              ? monthNames[envSocialFilters.month] + " " + envSocialFilters.year
              : envSocialFilters.period === "Q"
                ? envSocialFilters.quarter + " " + envSocialFilters.year
                : envSocialFilters.yearselection === "L3"
                  ? intl.formatMessage({ id: "Yearly" })
                  : envSocialFilters.year)
          }
          // subtitle={
          //   "Energy consumption (MWh) distribution across locations, visualized in a pie chart for easy comparison."
          // }
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setESA(values);
                setEnvSocialFilters(values);
              }}
              allFilter={envSocialFilters}
              tittle={"ENVIRONMENT_SPEND_ANALYTICS"}
            />
          }
          selectChart={<ChartType setShowshowTypeChart={setShowspend} />}
          showMenu={true}
        >
          <SpendAnalytics
            filters={envSocialFilters}
            showTypeChart={showspend}
          />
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
                  ? intl.formatMessage({ id: "Yearly" })
                  : emissionByScope3.year)
          }
          subtitle={intl.formatMessage({
            id: "HOME.SCOPE3_BREAKDOWN",
          })}
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          isDragging={isDragging}
          onDragStart={() => setIsDragging(true)}
          onDragEnd={() => setIsDragging(false)}
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setEBS3(values);
                setEmissionByScope3Filters(values);
              }}
              allFilter={emissionByScope3Filters}
              monthAllow={false}
              monthlySelect={true}
              tittle={"EMISSIONS_BY_SCOPE3"}
            />
          }
          showMenu={true}
        >
          <EnergyChart filters={emissionByScope3Filters} />
        </DashboardCard>
      ),

      WATER_TO_WINE_RATIO: (
        <DashboardCard
          showDrag={true}
          title={
            intl.formatMessage({
              id: "HOME.WATER_EFFICIENCY",
            }) +
            " - " +
            (waterToWineFilters.period === "M"
              ? monthNames[waterToWineFilters.month] +
                " " +
                waterToWineFilters.year
              : waterToWineFilters.period === "Q"
                ? waterToWineFilters.quarter + " " + waterToWineFilters.year
                : waterToWineFilters.yearselection === "L3"
                  ? intl.formatMessage({ id: "Yearly" })
                  : waterToWineFilters.year)
          }
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setWTW(values);

                setWaterToWineFilters(values);
              }}
              allFilter={waterToWineFilters}
              tittle={"WATER_TO_WINE_RATIO"}
            />
          }
          selectChart={<ChartType setShowshowTypeChart={setShowWaterwin} />}
          showMenu={true}
          locationFilter={
            <FilterByLocation
              selectedLoc={WEFF}
              setSelectedLoc={setWEFF}
              location={location}
              setShowInsight={setShowInsight}
              dashboardName="Water efficiency"
            />
          }
        >
          <EfficiencyChart
            filters={waterToWineFilters}
            showTypeChart={showswaterwine}
            locationId={WEFF}
            titel="Water(gallons) / Wine(gallons)"
            category="Efficiency"
            subCategory="Water Efficiency"
            color={[
              "#1E90FF",
              "#FF6347",
              "#9370DB",
              "#00CED1",
              "#FF69B4",
              "#228B22",
              "#FFA500",
              "#8A2BE2",
              "#00FA9A",
              "#FF1493",
            ]}
          />
        </DashboardCard>
      ),

      ENERGY_TO_WINE_RATIO: (
        <DashboardCard
          showDrag={true}
          title={
            intl.formatMessage({ id: "ENV.ENERGY_EFFICIENCY" }) +
            " - " +
            (energyToWineFilters.period === "M"
              ? monthNames[energyToWineFilters.month] +
                " " +
                energyToWineFilters.year
              : energyToWineFilters.period === "Q"
                ? energyToWineFilters.quarter + " " + energyToWineFilters.year
                : energyToWineFilters.yearselection === "L3"
                  ? intl.formatMessage({ id: "Yearly" })
                  : energyToWineFilters.year)
          }
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setETW(values);
                setEnergyToWineFilters(values);
              }}
              allFilter={energyToWineFilters}
              tittle={"ENERGY_TO_WINE_RATIO"}
            />
          }
          selectChart={<ChartType setShowshowTypeChart={setShowenergywin} />}
          showMenu={true}
          locationFilter={
            <FilterByLocation
              selectedLoc={EFF}
              setSelectedLoc={setEFF}
              location={location}
              setShowInsight={setShowInsight}
              dashboardName="Energy efficiency"
            />
          }
        >
          <EfficiencyChart
            filters={energyToWineFilters}
            showTypeChart={showsenergywine}
            locationId={EFF}
            titel="Energy(KWh) / Wine(gallons)"
            category="Efficiency"
            subCategory="Energy Efficiency"
            color={[
              "#4682B4",
              "#CD5C5C",
              "#9ACD32",
              "#FF8C69",
              "#6495ED",
              "#DDA0DD",
              "#F0E68C",
              "#87CEEB",
              "#D2691E",
              "#B22222",
            ]}
          />
          {/* <EnergyToWineRatioChart
            filters={energyToWineFilters}
            showTypeChart={showsenergywine}
          /> */}
        </DashboardCard>
      ),

      ENERGY_EMISSIONS_CHART: (
        <DashboardCard
          showDrag={true}
          title={
            intl.formatMessage({ id: "ENV.ENERGY_TREND" }) +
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
                  ? intl.formatMessage({ id: "Yearly" })
                  : energyEmissionsChartFilters.year)
          }
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setEEC(values);
                setEnergyEmissionsChartFilters(values);
              }}
              allFilter={energyEmissionsChartFilters}
              tittle={"ENERGY_EMISSIONS_CHART"}
            />
          }
          showMenu={true}
          selectChart={<ChartType setShowshowTypeChart={setshowEnergytrade} />}
          locationFilter={
            <FilterByLocation
              selectedLoc={ECYT}
              setSelectedLoc={setECYT}
              location={location}
              setShowInsight={setShowInsight}
              dashboardName="Energy consumption yearly trend"
            />
          }
        >
          <EnergyEmissionsChart
            filters={energyEmissionsChartFilters}
            showTypeChart={showEnergytrade}
            locationId={ECYT}
          />
        </DashboardCard>
      ),

      ELECTRICITY_PURCHASED_EMISSION: (
        <DashboardCard
          showDrag={true}
          title={
            intl.formatMessage({ id: "HOME.ELECTRICITY_EMISSIONS" }) +
            " - " +
            (electricityPurchasedEmissionsFilters.period === "M"
              ? monthNames[electricityPurchasedEmissionsFilters.month] +
                " " +
                electricityPurchasedEmissionsFilters.year
              : electricityPurchasedEmissionsFilters.period === "Q"
                ? electricityPurchasedEmissionsFilters.quarter +
                  " " +
                  electricityPurchasedEmissionsFilters.year
                : electricityPurchasedEmissionsFilters.yearselection === "L3"
                  ? intl.formatMessage({ id: "Yearly" })
                  : electricityPurchasedEmissionsFilters.year)
          }
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setEPE(values);
                setElectricityPurchasedEmissionsFilters(values);
              }}
              allFilter={electricityPurchasedEmissionsFilters}
              tittle={"ELECTRICITY_PURCHASED_EMISSION"}
            />
          }
          showMenu={true}
          selectChart={<ChartType setShowshowTypeChart={setshowElecPEm} />}
        >
          <ElectricityPurchasedEmission
            filters={electricityPurchasedEmissionsFilters}
            showTypeChart={showElecPEm}
          />
        </DashboardCard>
      ),

      WASTE_MANAGEMENT_GENERIC: (
        <DashboardCard
          showDrag={true}
          title={
            intl.formatMessage({ id: "HOME.WASTE_DISPOSAL" }) +
            " - " +
            (wasteManagGenericFilters.period === "M"
              ? monthNames[wasteManagGenericFilters.month] +
                " " +
                wasteManagGenericFilters.year
              : wasteManagGenericFilters.period === "Q"
                ? wasteManagGenericFilters.quarter +
                  " " +
                  wasteManagGenericFilters.year
                : wasteManagGenericFilters.yearselection === "L3"
                  ? intl.formatMessage({ id: "Yearly" })
                  : wasteManagGenericFilters.year)
          }
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setWMG(values);
                setWasteManagGenericFilters(values);
              }}
              allFilter={wasteManagGenericFilters}
              tittle={"WASTE_MANAGEMENT_GENERIC"}
            />
          }
          showMenu={true}
          selectChart={<ChartType setShowshowTypeChart={setshowWasteGeneric} />}
        >
          <GenericDashboard
            filters={wasteManagGenericFilters}
            showTypeChart={showWasteGeneric}
            category={"Waste"}
            apicategory={"waste"}
            yaxistitle={"Metric tons of CO2 equivalent"}
            unit="tCO2e"
            scopeList={["Scope1", "Scope2", "Scope3"]}
            color={["rgba(254, 153, 153, 0.85)", "#5ba6ff"]}
          />
        </DashboardCard>
      ),

      WATER_MANAGEMENT_GENERIC: (
        <DashboardCard
          showDrag={true}
          title={
            intl.formatMessage({ id: "HOME.WATER_USAGE" }) +
            " - " +
            (waterManagGenericFilters.period === "M"
              ? monthNames[waterManagGenericFilters.month] +
                " " +
                waterManagGenericFilters.year
              : waterManagGenericFilters.period === "Q"
                ? waterManagGenericFilters.quarter +
                  " " +
                  waterManagGenericFilters.year
                : waterManagGenericFilters.yearselection === "L3"
                  ? intl.formatMessage({ id: "Yearly" })
                  : waterManagGenericFilters.year)
          }
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setWAMG(values);
                setWaterManagGenericFilters(values);
              }}
              allFilter={waterManagGenericFilters}
              tittle={"WATER_MANAGEMENT_GENERIC"}
            />
          }
          showMenu={true}
          selectChart={<ChartType setShowshowTypeChart={setshowWaterGeneric} />}
        >
          <GenericDashboard
            filters={waterManagGenericFilters}
            showTypeChart={showWaterGeneric}
            category={"Water"}
            yaxistitle={"Metric tons of CO2 equivalent"}
            unit="tCO2e"
            apicategory={"Water"}
            scopeList={["Scope1", "Scope2", "Scope3"]}
            color={[
              "rgba(254, 153, 153, 0.85)",
              "#2E93fA",
              "#66DA26",
              "#546E7A",
              "#E91E63",
            ]}
          />
        </DashboardCard>
      ),

      SCOPE_1_EMISSIONS: (
        <DashboardCard
          showDrag={true}
          title={
            intl.formatMessage({ id: "HOME.SCOPE1_CATEGORIES" }) +
            " - " +
            (scope1EmissionFilters.period === "M"
              ? monthNames[scope1EmissionFilters.month] +
                " " +
                scope1EmissionFilters.year
              : scope1EmissionFilters.period === "Q"
                ? scope1EmissionFilters.quarter +
                  " " +
                  scope1EmissionFilters.year
                : scope1EmissionFilters.yearselection === "L3"
                  ? intl.formatMessage({ id: "Yearly" })
                  : scope1EmissionFilters.year)
          }
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setS1E(values);
                setScope1EmissionFilters(values);
              }}
              allFilter={scope1EmissionFilters}
              tittle={"SCOPE_1_EMISSIONS"}
            />
          }
          showMenu={true}
          selectChart={<ChartType setShowshowTypeChart={setshowScope1} />}
        >
          <ScopeEmissionByCategory
            filters={scope1EmissionFilters}
            showTypeChart={showScope1}
            category={"Scope 1 Emission"}
            apicategory=""
            yaxistitle={"Metric tons of CO2 equivalent"}
            unit="tCO2e"
            scopeList={["Scope1"]}
            color={[
              "#fc8db7",
              "#28a475",
              "#77DD77",
              "#FF9A8D",
              "#607D8B",
              "#00ACC1",
              "#F06292",
              "#fb8b4b",
              "#FFA000",
              "#5C6BC0",
            ]}
            route="emission-scope-category"
          />
        </DashboardCard>
      ),

      SCOPE_2_EMISSIONS: (
        <DashboardCard
          showDrag={true}
          title={
            intl.formatMessage({ id: "HOME.SCOPE2_CATEGORIES" }) +
            " - " +
            (scope2EmissionFilters.period === "M"
              ? monthNames[scope2EmissionFilters.month] +
                " " +
                scope2EmissionFilters.year
              : scope2EmissionFilters.period === "Q"
                ? scope2EmissionFilters.quarter +
                  " " +
                  scope2EmissionFilters.year
                : scope2EmissionFilters.yearselection === "L3"
                  ? intl.formatMessage({ id: "Yearly" })
                  : scope2EmissionFilters.year)
          }
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setS2E(values);
                setScope2EmissionFilters(values);
              }}
              allFilter={scope2EmissionFilters}
              tittle={"SCOPE_2_EMISSIONS"}
            />
          }
          showMenu={true}
          selectChart={<ChartType setShowshowTypeChart={setshowScope2} />}
        >
          <ScopeEmissionByCategory
            filters={scope2EmissionFilters}
            showTypeChart={showScope2}
            category={"Scope 2 Emission"}
            apicategory=""
            yaxistitle={"Metric tons of CO2 equivalent"}
            unit="tCO2e"
            scopeList={["Scope2"]}
            color={[
              "rgba(254, 153, 153, 0.85)",
              "#33B5FF",
              "#28A745",
              "#FFC107",
              "#8E44AD",
              "#E91E63",
              "#00BCD4",
              "#FF9800",
              "#4CAF50",
              "#3F51B5",
            ]}
            route="emission-scope-category"
          />
        </DashboardCard>
      ),

      WATER_MANAGEMENT_YEARLY_TREND: (
        <DashboardCard
          showDrag={true}
          title={
            intl.formatMessage({ id: "HOME.ELECTRICITY_PURCHASE" }) +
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
                  ? intl.formatMessage({ id: "Yearly" })
                  : waterManagementTrendFilters.year)
          }
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setWMT(values);
                setWaterManagementTrendFilters(values);
              }}
              allFilter={waterManagementTrendFilters}
              tittle={"WATER_MANAGEMENT_YEARLY_TREND"}
            />
          }
          selectChart={
            <ChartType setShowshowTypeChart={setshowWaterManagment} />
          }
          showMenu={true}
          locationFilter={
            <FilterByLocation
              selectedLoc={EPC}
              setSelectedLoc={setEPC}
              location={location}
              setShowInsight={setShowInsight}
              dashboardName="Electricity purchased"
            />
          }
        >
          <WaterManagementYearlyChart
            filters={waterManagementTrendFilters}
            showTypeChart={showWaterManagment}
            locationId={EPC}
          />
        </DashboardCard>
      ),
    }),
    [
      intl,
      progressAreaFilters,
      emissionByScopeFilters,
      showEmissionScope,
      energyUseFilters,
      waterUseFilters,
      showswaterManagment1,
      wasteFilters,
      showswasteManagment1,
      genericFilters,
      showsGenericCalculator,
      capitalGoodsFilters,
      showsCapitalGoods,
      fuelAndEnergyFilters,
      showsFuelAndEnergy,
      businessTravelFilters,
      showsBusinessTravel,
      upstreamCategoryFilters,
      showsUpstreamCategory,
      employeeCommutingFilters,
      showEmployeeCommuting,
      pgsFilters,
      showPGS,
      EolSolidFilters,
      showEOLSolid,
      wasteCategoryFilters,
      showsWasteCategoryCalculator,
      upDownFilters,
      showsUpDownCalculator,
      totalEnergyEmissionsFilters,
      showEnergyEmmission,
      heatMapFilters,
      energyUseBarFilters,
      envTimelineFilters,
      assessmentFilters,
      airPollutionFilters.period,
      airPollutionFilters.month,
      airPollutionFilters.year,
      airPollutionFilters.quarter,
      airPollutionFilters.yearselection,
      envSocialFilters,
      showspend,
      emissionByScope3.period,
      emissionByScope3.month,
      emissionByScope3.year,
      emissionByScope3.quarter,
      emissionByScope3.yearselection,
      isDragging,
      emissionByScope3Filters,
      waterToWineFilters,
      showswaterwine,
      energyToWineFilters,
      showsenergywine,
      energyEmissionsChartFilters,
      showEnergytrade,
      electricityPurchasedEmissionsFilters,
      showElecPEm,
      wasteManagGenericFilters,
      showWasteGeneric,
      waterManagGenericFilters,
      showWaterGeneric,
      waterManagementTrendFilters,
      showWaterManagment,
      scope2EmissionFilters,
      showScope2,
      scope1EmissionFilters,
      showScope1,
      permissions,
      EPEBYLOC,
      WEFF,
      location,
      EFF,
      TEM,
      EPC,
      ECYT,
    ],
  );
  console.log(EPC, "upDownFilters", WEFF, location);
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
      <div className="row mx-0" onDrop={onDrop} onDragOver={onDragOver}>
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
          return <Fragment key={elementKey}>{cloneElement}</Fragment>;
        })}
      </div>
    </>
  );
};

const DEFAULT_ORDER = [
  "TOTAL_ENERGY_EMISSIONS",
  "SUSTAINABILITY_POSTURE",
  "PROGRESS_IN_EACH_AREA",
  "ENVIRONMENT_TIMELINES",
  "ENERGY_HEAT_MAP",
  "ENERGY_USE",
  "AIR_POLLUTION",
  "WATER_TO_WINE_RATIO",
  "ENERGY_TO_WINE_RATIO",
  "ENERGY_EMISSIONS_CHART",
  "ENERGY_BY_BUILDING",
  "EMISSIONS_BY_SCOPE",
  "SCOPE_1_EMISSIONS",
  "SCOPE_2_EMISSIONS",
  "ELECTRICITY_PURCHASED_EMISSION",
  "WATER_MANAGEMENT_YEARLY_TREND",
  "WASTE_MANAGEMENT_GENERIC",
  "WATER_MANAGEMENT_GENERIC",
  "ENVIRONMENT_SPEND_ANALYTICS",
  "WATER_MANAGEMENT",
  "WASTE_MANAGEMENT",
  "EMISSIONS_BY_SCOPE3",
  "GENERIC_CALCULATOR",

  //one on up bars
  "WASTE_CATEGORY",
  "UP_DOWN_CATEGORY",

  //three side by side bars
  "EMPLOYEE_COMMUTING_CATEGORY",
  "PURCHASED_GOODS_AND_SERVICES",
  "EOL_SOLD_PRODUCTS",

  //all single bar data
  "CAPITAL_GOODS_CATEGORY",
  "FUEL_AND_ENERGY",
  "BUSINESS_TRAVEL",
  "UPSTREAM_CATEGORY",
  "SUPPLIER_ASSESSMENTS",
  "REQUEST_FOR_NEW_DASHBOARD",
];

// const ENVIRONMENT_DASHBOARDS: FC = () => {
const ENVIRONMENT_DASHBOARDS: React.FC<any> = ({}) => {
  const intl = useIntl();
  const { currentUser } = useAuth();
  const [showFreshCards, setShowFreshCards] = useState<boolean>(false);
  const [showModal, setShowModal] = useState(false);
  const [isShowInsight, setShowInsight] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const { allFilterValues, setAllFilterValues, updateDashboard } =
    useDashboardFilter();
  // const [allFilterValues, setAllFilterValues] = useState<BaseDashboardFilters>({
  //   month: "",
  //   period: "Y",
  //   year: "",
  //   quarter: "",
  // });
  const { data: location } = useGetAllLeafNodes(
    currentUser?.tenantId,
    currentUser?.userId,
  );
  const { dashboardPermission, permissions } = usePermissionsContext();
  const { data: userDataStatus, isLoading: isLoadingUserDataStatus } = useQuery(
    {
      queryKey: ["userDataStatus", currentUser?.tenantId],
      queryFn: () =>
        getUserDataStatusApi({
          tenantId: currentUser?.tenantId,
        }),
    },
  );

  const [order, setOrder] = useState<string[]>(() => {
    const savedOrder = window.localStorage.getItem("ENVIRONMENT_ITEMS");
    if (!savedOrder) {
      return DEFAULT_ORDER;
    }
    return JSON.parse(savedOrder);
  });

  const showNewImportCards = () => {
    userDataStatus?.dataExists && setShowFreshCards(!showFreshCards);
    userDataStatus?.dataExists &&
      toast.success(
        intl.formatMessage({
          id: `🌱 Your sustainability journey has already begun — keep growing, keep glowing! ✨`,
        }),
      );
  };

  const showNewCreateDashBoard = () => {
    setShowModal(true);
  };

  useEffect(() => {
    window.localStorage.setItem("ENVIRONMENT_ITEMS", JSON.stringify(order));
  }, [order]);

  const allChartsUpdate = (values: any) => {
    setAllFilterValues(values);
  };
  useEffect(() => {
    if (userDataStatus) {
      setShowFreshCards(!userDataStatus?.dataExists);
    }
  }, [userDataStatus]);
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
  const handlIsShowDashboard = () => {
    setShowInsight(false);
    searchParams.delete("dashboard");
    setSearchParams(searchParams);
  };
  return (
    <>
      {/* <div style={{ marginTop: -25 }} className="mx-4">
        <h3>{intl.formatMessage({ id: "MENU.DASHBOARD.ENVIRONMENT" })}</h3>
      </div> */}
      {isShowInsight === false ? (
        <>
          <div className="d-flex justify-content-between ">
            <div style={{ marginTop: 10 }} className="mx-4">
              <h3>
                {intl.formatMessage({ id: "MENU.DASHBOARD.ENVIRONMENT" })}
              </h3>
            </div>
            <div className="d-flex flex-row-reverse  justify-content-between  align-item-center ">
              <div className="">
                <FilterMenu<BaseDashboardFilters>
                  onSubmit={(values, helper) => {
                    // setCarbonFootPrint(values);

                    allChartsUpdate(values);
                  }}
                  allFilter={allFilterValues}
                  tittle={"Env_Global_Filter"}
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
                  <Tooltip id="get start">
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
                      <img
                        src={icon2}
                        alt="default"
                        height={32}
                        className="cursor-pointer"
                      />
                    )}
                  </div>
                </div>
              </OverlayTrigger>

              <div>
                <div
                  className="btn-sm border border border-dark bg-white py-1"
                  onClick={() => showNewCreateDashBoard()}
                  style={{ borderRadius: "3px" }}
                >
                  <div className="d-flex gap-3 p-1 px-2 justify-content-center align-item-center bg-white ">
                    <img
                      src={updateDashboardIcon}
                      alt="default"
                      height={17}
                      className="cursor-pointer"
                    />
                    <h6 className="m-0 cursor-pointer">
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

          <Environment
            // allFilterValues={allFilterValues}
            order={order}
            setOrder={setOrder}
            location={location}
            setShowInsight={setShowInsight}
          />
        </>
      ) : (
        <>
          <div className="d-flex rounded cursor-pointer p-3 align-items-center bg-transparent">
            <IoMdArrowRoundBack
              className="fs-1"
              onClick={handlIsShowDashboard}
            />{" "}
          </div>
          <InsightsPage />
        </>
      )}
    </>
  );
};

export default ENVIRONMENT_DASHBOARDS;

function setPreferance(preferences: any) {
  throw new Error("Function not implemented.");
}
//before refactor
//   const { ENVIRONMENT_DASHBOARDS, options } = useDashboard();

//   return (
//     <>
//       <PageTitle
//         breadcrumbs={[
//           {
//             title: intl.formatMessage({ id: "MENU.DASHBOARD" }),
//             path: "/",
//             isActive: false,
//             isSeparator: false,
//           },
//           {
//             title: intl.formatMessage({ id: "ENVIRONMENT" }),
//             path: "/environment",
//             isActive: true,
//             isSeparator: true,
//           },
//         ]}
//         leftComponent={
//           <Customization order={order} updateOrder={_updateOrder} />
//         }
//       >
//         {intl.formatMessage({ id: "ENVIRONMENT" })}
//       </PageTitle>
//       {/* <Environment order={order} setOrder={setOrder} /> */}
//       {/* <Environment  /> */}
//       {/* <div className="row">
//         {Object.entries(ENVIRONMENT_DASHBOARDS).map(
//           ([id, element], index) => {
//             return <Fragment key={id}>{element}</Fragment>;
//           },
//         )}
//       </div> */}
//     </>
//   );
// };
