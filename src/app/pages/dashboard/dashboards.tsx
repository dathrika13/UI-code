import { useIntl } from "react-intl";
import { DashboardCard } from "../../modules/environment/components/DashboardCard";
import { GenderChart } from "../social/Components/GenderChart";
import { NumberOfHires } from "../social/Components/NumberofHires";
import { EmployeeFatalities } from "../social/Components/EmployeeFatalities";
import { EmployeeTurnover } from "../social/Components/EmployeeTurnover";
import { SocialImpact } from "../social/Components/SocialImpact";
import { CommunityAllocation } from "../social/Components/TotalCommunityAllocation";
import { SocialTimeline } from "../social/Components/SocialTimeline";
import { SocialSpendAnalytics } from "../social/Components/SocialSpendAnalytics";
import { EachAreaProgress } from "../../modules/environment/components/EachAreaProgress";
import { EmissionsChart } from "../../modules/environment/components/EmissionsChart";
import { EnergyChart } from "../../modules/environment/components/EnergyByBuildingChart";
import { WaterManagement } from "../../modules/environment/components/WaterManagement";
import { WasteManagement } from "../../modules/environment/components/WasteManagement";
import { EnergyEmissions } from "../../modules/environment/components/EnergyEmissions";
import { EnergyHeatMapComponent } from "../../modules/environment/components/EnergyHeatMap";
import { EnergyUseChart } from "../../modules/environment/components/EnergyUseChart";
import { EnvironmentTimeline } from "../../modules/environment/components/EnvrionmentTimeline";
import { SupplierAssessment } from "../../modules/environment/components/SupplierAssessment";
import { EmployeeTimeout } from "../social/Components/EmployeeTimeout";
import { SpendAnalytics } from "../../modules/environment/components/SpendAnalytics";
import { AirPollution } from "./AirPollution";
import { FilterMenu } from "@/app/components/FilterMenu";
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "@/app/modules/auth";
import { useDashboardFilter } from "./dashboardFilterContext";
import ChartType from "@/app/components/chartType";
//------------------------
interface Option {
  title: string;
  value: string;
}

export const useDashboard = (
  onDragStart?: any,
  onDragEnd?: any,
  showDrag?: boolean,
) => {
  const intl = useIntl();
  const location = useLocation();
  const [showFilter, setShowFilter] = useState(true);
  const [options, setOptions] = useState<Option[]>([]);
  const { currentUser } = useAuth();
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

  useEffect(() => {
    const pathLocation = location.pathname.split("/").pop();
    let chartData: Option[] = [];
    if (pathLocation === "home" && currentUser?.userType === "Supplier") {
      chartData = [
        // { title: "HOME.CEO_PLEDGE", value: "HOME_CEO_PLEDGE" },
        { title: "HOME.TOTAL_ESG_SCORE", value: "TOTAL_ESG_SCORE" },
        { title: "TIMELINE", value: "TIMELINE" },
        { title: "HOME.CARBON_FOOTPRINT", value: "CARBON_FOOTPRINT" },
      ];
    } else if (
      pathLocation === "home" &&
      currentUser?.userType === "Customer"
    ) {
      chartData = [
        //common elements starts
        { title: "HOME.TOTAL_ESG_SCORE", value: "TOTAL_ESG_SCORE" },
        { title: "HOME.CEO_PLEDGE", value: "HOME_CEO_PLEDGE" },
        { title: "HOME.PROJECTED_ANALYSIS", value: "PROJECTED_ANALYSIS" },
        { title: "HOME.SPEND_ANALYTICS", value: "SPEND_ANALYTICS" },
        { title: "HOME.EMISSIONS_BY_SCOPE3", value: "EMISSIONS_BY_SCOPE3" },

        { title: "HOME.RECOMMENDATIONS", value: "RECOMMENDATIONS" },
        {
          title: "ENVIRONMENT.SUPPLIER_ASSESSMENTS",
          value: "SUPPLIER_ASSESSMENTS",
        },
        //common elements ends
        { title: "TIMELINE", value: "TIMELINE" },
        {
          title: "ENVIRONMENT.PROGRESS_IN_EACH_AREA",
          value: "PROGRESS_IN_EACH_AREA",
        },
        //it should contain social and environment both
        //environment starts
        {
          title: "HOME.SUPPLIER_EMISSIONS_TOP",
          value: "SUPPLIER_EMISSIONS_TOP",
        },
        { title: "HOME.CARBON_FOOTPRINT", value: "CARBON_FOOTPRINT" },
        {
          title: "ENVIRONMENT.EMISSIONS_BY_SCOPE",
          value: "EMISSIONS_BY_SCOPE",
        },
        {
          title: "ENVIRONMENT.ENERGY_BY_BUILDING",
          value: "ENERGY_BY_BUILDING",
        },
        { title: "ENVIRONMENT.WATER_MANAGEMENT", value: "WATER_MANAGEMENT" },
        { title: "ENVIRONMENT.WASTE_MANAGEMENT", value: "WASTE_MANAGEMENT" },
        {
          title: "ENVIRONMENT.TOTAL_ENERGY_EMISSIONS",
          value: "TOTAL_ENERGY_EMISSIONS",
        },

        { title: "ENVIRONMENT.ENERGY_HEAT_MAP", value: "ENERGY_HEAT_MAP" },
        { title: "ENVIRONMENT.ENERGY_USE", value: "ENERGY_USE" },
        { title: "ENVIRONMENT.TIMELINES", value: "ENVIRONMENT_TIMELINES" },
        { title: "ENVIRONMENT.AIR_POLLUTION", value: "AIR_POLLUTION" },
        {
          title: "ENVIRONMENT_SPEND_ANALYTICS",
          value: "ENVIRONMENT_SPEND_ANALYTICS",
        },
        //environment ends
        //social starts
        { title: "SOCIAL.GENDER_DIVERSITY", value: "GENDER_DIVERSITY" },
        { title: "SOCIAL.EMPLOYMENT_CREATION", value: "EMPLOYMENT_CREATION" },
        { title: "SOCIAL.TOTAL_FATALITIES", value: "TOTAL_FATALITIES" },
        { title: "SOCIAL.EMPLOYEE_TURNOVER", value: "EMPLOYEE_TURNOVER" },
        { title: "SOCIAL.EMPLOYEE_TIMEOUT", value: "EMPLOYEE_TIMEOUT" },
        { title: "SOCIAL.IMPACT", value: "IMPACT" },
        {
          title: "SOCIAL.TOTAL_COMMUNITY_ALLOCATION",
          value: "TOTAL_COMMUNITY_ALLOCATION",
        },
        { title: "SOCIAL.TIMELINES", value: "TIMELINES" },
        { title: "SOCIAL_SPEND_ANALYTICS", value: "SOCIAL_SPEND_ANALYTICS" },
        //social ends
      ];
    } else if (pathLocation === "environment") {
      chartData = [
        {
          title: "ENVIRONMENT.PROGRESS_IN_EACH_AREA",
          value: "PROGRESS_IN_EACH_AREA",
        },
        {
          title: "ENVIRONMENT.SUPPLIER_ASSESSMENTS",
          value: "SUPPLIER_ASSESSMENTS",
        },
        {
          title: "ENVIRONMENT.EMISSIONS_BY_SCOPE",
          value: "EMISSIONS_BY_SCOPE",
        },
        {
          title: "ENVIRONMENT.ENERGY_BY_BUILDING",
          value: "ENERGY_BY_BUILDING",
        },
        { title: "ENVIRONMENT.WATER_MANAGEMENT", value: "WATER_MANAGEMENT" },
        { title: "ENVIRONMENT.WASTE_MANAGEMENT", value: "WASTE_MANAGEMENT" },
        {
          title: "ENVIRONMENT.TOTAL_ENERGY_EMISSIONS",
          value: "TOTAL_ENERGY_EMISSIONS",
        },
        { title: "ENVIRONMENT.ENERGY_HEAT_MAP", value: "ENERGY_HEAT_MAP" },
        { title: "ENVIRONMENT.ENERGY_USE", value: "ENERGY_USE" },
        { title: "ENVIRONMENT.TIMELINES", value: "ENVIRONMENT_TIMELINES" },
        { title: "ENVIRONMENT.AIR_POLLUTION", value: "AIR_POLLUTION" },
        {
          title: "ENVIRONMENT_SPEND_ANALYTICS",
          value: "ENVIRONMENT_SPEND_ANALYTICS",
        },
      ];
    } else if (pathLocation === "social") {
      chartData = [
        { title: "SOCIAL.GENDER_DIVERSITY", value: "GENDER_DIVERSITY" },
        { title: "SOCIAL.EMPLOYMENT_CREATION", value: "EMPLOYMENT_CREATION" },
        { title: "SOCIAL.TOTAL_FATALITIES", value: "TOTAL_FATALITIES" },
        { title: "SOCIAL.EMPLOYEE_TURNOVER", value: "EMPLOYEE_TURNOVER" },
        { title: "SOCIAL.EMPLOYEE_TIMEOUT", value: "EMPLOYEE_TIMEOUT" },
        { title: "SOCIAL.IMPACT", value: "IMPACT" },
        {
          title: "SOCIAL.TOTAL_COMMUNITY_ALLOCATION",
          value: "TOTAL_COMMUNITY_ALLOCATION",
        },
        { title: "SOCIAL.TIMELINES", value: "TIMELINES" },
        { title: "SOCIAL_SPEND_ANALYTICS", value: "SOCIAL_SPEND_ANALYTICS" },
      ];
    } else if (pathLocation === "governance") {
      chartData = [
        {
          title: "GOVERNANCE.BOARD_SIZE",
          value: "BOARD_SIZE",
        },
        {
          title: "GOVERNANCE.BOARD_STRUCTURE",
          value: "BOARD_STRUCTURE",
        },
        {
          title: "GOVERNANCE.INCLUSIVE_BOARD_GENDER_DIVERSITY",
          value: "INCLUSIVE_BOARD_GENDER_DIVERSITY",
        },
        {
          title: "GOVERNANCE.GOVERNANCE_TIMELINE",
          value: "GOVERNANCE_TIMELINE",
        },
      ];
    } else if (pathLocation === null) {
      chartData = [];
    }

    setOptions(chartData);
  }, [location.pathname]);
  const { allFilterValues, setAllFilterValues } = useDashboardFilter();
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

  const [genderDiversity, setGenderDiversity] =
    useState<BaseDashboardFilters>(allFilterValues);

  const [employmentCreationFilters, setEmploymentCreationFilters] =
    useState<BaseDashboardFilters>(allFilterValues);

  const [totalFatalitiesFilters, setTotalFatalitiesFilters] =
    useState<BaseDashboardFilters>(allFilterValues);

  const [employeeTimeoutFilters, setEmployeeTimeoutFilters] =
    useState<BaseDashboardFilters>(allFilterValues);

  const [employeeTurnover, setEmployeeTurnover] =
    useState<BaseDashboardFilters>(allFilterValues);

  const [impactFilters, setImpactFilters] =
    useState<BaseDashboardFilters>(allFilterValues);

  const [totalCommunityAllocationFilters, setTotalCommunityAllocationFilters] =
    useState<BaseDashboardFilters>(allFilterValues);

  const [timelineFilters, setTimelineFilters] =
    useState<BaseDashboardFilters>(allFilterValues);

  const [socialSpendFilters, setSocialSpendFilters] =
    useState<BaseDashboardFilters>(allFilterValues);
  console.log(
    totalEnergyEmissionsFilters,
    "totalEnergyEmissionsFilters...........................",
  );

  const [GED, setGED] = useState();
  const [EMC, setEMC] = useState();
  const [TF, setTF] = useState();
  const [ETO, setETO] = useState();
  const [ETR, setETR] = useState();
  const [IMP, setIMP] = useState();
  const [TCA, setTCA] = useState();
  const [socialTL, setSocialTL] = useState();
  const [SSA, setSSA] = useState();
  const [ENVProgress, setENVProgress] = useState();
  const [EBS, setEBS] = useState();
  const [EBB, setEBB] = useState();
  const [waterMgmt, setWaterMgmt] = useState();
  const [wasteMgmt, setWasteMgmt] = useState();
  const [TEE, setTEE] = useState();
  const [energyHeatMap, setEnergyHeatMap] = useState();
  const [energyUse, setEnergyUse] = useState();
  const [envTimelines, setEnvTimelines] = useState();
  const [supplierAssessments, setSupplierAssessments] = useState();
  const [envSpend, setEnvSpend] = useState();
  const [airPo, setAirPo] = useState();

  useEffect(() => {
    setProgressAreaFilters(ENVProgress || allFilterValues);
    setEmissionByScopeFilters(EBS || allFilterValues);
    setEnergyUseFilters(EBB || allFilterValues);
    setWaterUseFilters(waterMgmt || allFilterValues);
    setWasteFilters(wasteMgmt || allFilterValues);
    setTotalEnergyEmissionsFilters(TEE || allFilterValues);
    setHeatMapFilters(energyHeatMap || allFilterValues);
    setEnergyUseBarFilters(energyUse || allFilterValues);
    setEnvTimelineFilters(envTimelines || allFilterValues);
    setAssessmentsFilter(supplierAssessments || allFilterValues);
    setAirPollutions(airPo || allFilterValues);
    setEnvSocialFilters(envSpend || allFilterValues);
    setGenderDiversity(GED || allFilterValues);
    setEmploymentCreationFilters(EMC || allFilterValues);
    setTotalFatalitiesFilters(TF || allFilterValues);
    setEmployeeTimeoutFilters(ETO || allFilterValues);
    setEmployeeTurnover(ETR || allFilterValues);
    setImpactFilters(IMP || allFilterValues);
    setTotalCommunityAllocationFilters(TCA || allFilterValues);
    setTimelineFilters(socialTL || allFilterValues);
    setSocialSpendFilters(SSA || allFilterValues);
  }, [allFilterValues]);
  useState<BaseDashboardFilters>({
    month: "",
    period: "Y",
    year: "",
    quarter: "",
  });

  const [showspend, setShowspend] = useState("bar");
  const [showswaterManagment, setShowWaterManagment] = useState("bar");
  const [showswaste, setShowswaste] = useState("bar");
  const [showEmission, setShowEmission] = useState("bar");
  const [showEnergy, setShowEnergy] = useState("bar");

  const SOCIAL_DASHBOARDS = {
    GENDER_DIVERSITY: (
      <DashboardCard
        showDrag={true}
        className="col-md-3"
        title={intl.formatMessage({ id: "Employee Gender Diversity" })}
        subtitle={intl.formatMessage({
          id: "Employee Gender Diversity (MWh) distribution across locations, visualized in a pie chart for easy comparison",
        })}
        onDragEnd={onDragEnd}
        onDragStart={onDragStart}
        menu={
          <FilterMenu<BaseDashboardFilters>
            onSubmit={(values, helper) => {
              setGED(values);
              setGenderDiversity(values);
              // setShowFilter(false);
            }}
            allFilter={genderDiversity}
            monthAllow={true}
            monthFilter={true}
            // monthlySelect={true}
            tittle={"gender-diversity"}
          />
        }
        showMenu={true}
      >
        <GenderChart filters={genderDiversity} />
      </DashboardCard>
    ),
    EMPLOYMENT_CREATION: (
      <DashboardCard
        showDrag={true}
        // className="col-md-3"
        title={intl.formatMessage({ id: "SOCIAL.EMPLOYMENT_CREATION" })}
        subtitle={intl.formatMessage({ id: "Percentage of Board Members" })}
        subTitleStyle="text-muted fs-8"
        onDragEnd={onDragEnd}
        onDragStart={onDragStart}
        menu={
          <FilterMenu<BaseDashboardFilters>
            onSubmit={(values, helper) => {
              setEMC(values);
              setEmploymentCreationFilters(values);
            }}
            allFilter={employmentCreationFilters}
            tittle={"EMPLOYMENT_CREATION"}
          />
        }
        showMenu={true}
      >
        <></>
        <NumberOfHires filters={employmentCreationFilters} />
      </DashboardCard>
    ),
    TOTAL_FATALITIES: (
      <DashboardCard
        showDrag={true}
        title={intl.formatMessage({ id: "SOCIAL.TOTAL_FATALITIES" })}
        subtitle={intl.formatMessage({
          id: "Fatalities - Energy consumption (MWh) distribution across locations, visualized in a pie chart for easy comparison.",
        })}
        subTitleStyle="fs-8 text-muted mt-n2 w-75"
        onDragEnd={onDragEnd}
        onDragStart={onDragStart}
        menu={
          <FilterMenu<BaseDashboardFilters>
            onSubmit={(values, helper) => {
              setTF(values);
              setTotalFatalitiesFilters(values);
            }}
            allFilter={totalFatalitiesFilters}
            tittle={"TOTAL_FATALITIES"}
          />
        }
        showMenu={true}
      >
        <EmployeeFatalities filters={totalFatalitiesFilters} />
      </DashboardCard>
    ),
    EMPLOYEE_TIMEOUT: (
      <DashboardCard
        title={intl.formatMessage({ id: "SOCIAL.EMPLOYEE_TIMEOUT" })}
        subtitle={intl.formatMessage({
          id: "EMP Timeout - Energy consumption (MWh) distribution across locations, visualized in a pie chart for easy comparison.",
        })}
        subTitleStyle="fs-8 text-muted mt-n2 w-75"
        onDragEnd={onDragEnd}
        onDragStart={onDragStart}
        menu={
          <FilterMenu<BaseDashboardFilters>
            onSubmit={(values, helper) => {
              setETO(values);
              setEmployeeTimeoutFilters(values);
            }}
            allFilter={employeeTimeoutFilters}
            tittle={"EMPLOYEE_TIMEOUT"}
          />
        }
        showMenu={true}
      >
        <EmployeeTimeout filters={employeeTimeoutFilters} />
      </DashboardCard>
    ),
    EMPLOYEE_TURNOVER: (
      <DashboardCard
        showDrag={true}
        title={intl.formatMessage({ id: "SOCIAL.EMPLOYEE_TURNOVER" })}
        subtitle={intl.formatMessage({
          id: "Emp Turnover - Energy consumption (MWh) distribution across locations, visualized in a pie chart for easy comparison.",
        })}
        subTitleStyle="fs-8 text-muted mt-n2 w-75"
        onDragEnd={onDragEnd}
        onDragStart={onDragStart}
        menu={
          <FilterMenu<BaseDashboardFilters>
            onSubmit={(values, helper) => {
              setETR(values);
              setEmployeeTurnover(values);
            }}
            allFilter={employeeTurnover}
            tittle={"EMPLOYEE_TURNOVER"}
          />
        }
        showMenu={true}
      >
        <EmployeeTurnover filters={employeeTurnover} />
      </DashboardCard>
    ),
    IMPACT: (
      <DashboardCard
        showDrag={true}
        title={intl.formatMessage({ id: "SOCIAL.IMPACT" })}
        subtitle={intl.formatMessage({
          id: "Impact - Energy consumption (MWh) distribution across locations, visualized in a pie chart for easy comparison.",
        })}
        subTitleStyle="fs-8 text-muted mt-n2 w-75"
        onDragEnd={onDragEnd}
        onDragStart={onDragStart}
        menu={
          <FilterMenu<BaseDashboardFilters>
            onSubmit={(values, helper) => {
              setIMP(values);
              setImpactFilters(values);
            }}
            allFilter={impactFilters}
            tittle={"IMPACT"}
          />
        }
        showMenu={true}
      >
        <SocialImpact filters={impactFilters} />
      </DashboardCard>
    ),
    TOTAL_COMMUNITY_ALLOCATION: (
      <DashboardCard
        showDrag={true}
        title={intl.formatMessage({
          id: "SOCIAL.TOTAL_COMMUNITY_ALLOCATION",
        })}
        subtitle={intl.formatMessage({
          id: "Community Allocation - Energy consumption (MWh) distribution across locations, visualized in a pie chart for easy comparison.",
        })}
        subTitleStyle="fs-8 text-muted mt-n2 w-75"
        onDragEnd={onDragEnd}
        onDragStart={onDragStart}
        menu={
          <FilterMenu<BaseDashboardFilters>
            onSubmit={(values, helper) => {
              setTCA(values);
              setTotalCommunityAllocationFilters(values);
            }}
            allFilter={totalCommunityAllocationFilters}
            tittle={"TOTAL_COMMUNITY_ALLOCATION"}
          />
        }
        showMenu={true}
      >
        <CommunityAllocation filters={totalCommunityAllocationFilters} />
      </DashboardCard>
    ),
    TIMELINES: (
      <DashboardCard
        showDrag={true}
        title={intl.formatMessage({
          id: "SOCIAL.TIMELINES",
        })}
        subtitle={intl.formatMessage({
          id: "Line chart showcasing key achievements over time, highlighting milestones and progress along the timeline.",
        })}
        subTitleStyle="fs-8 text-muted mt-n2 w-75"
        onDragEnd={onDragEnd}
        onDragStart={onDragStart}
        menu={
          <FilterMenu<BaseDashboardFilters>
            onSubmit={(values, helper) => {
              setSocialTL(values);
              setTimelineFilters(values);
            }}
            allFilter={timelineFilters}
            tittle={"socialTIMELINES"}
          />
        }
        showMenu={true}
      >
        {timelineFilters && <SocialTimeline filters={timelineFilters} />}
      </DashboardCard>
    ),
    SOCIAL_SPEND_ANALYTICS: (
      <DashboardCard
        showDrag={true}
        title={intl.formatMessage({
          id: "SOCIAL_SPEND_ANALYTICS",
        })}
        subtitle={intl.formatMessage({
          id: "Bar chart visualizing spending across Salaries, Benifits, CSR, Well-Being categories, comparing amounts spent for better sustainability insights.",
        })}
        subTitleStyle="fs-8 text-muted mt-n2 w-75"
        onDragEnd={onDragEnd}
        onDragStart={onDragStart}
        menu={
          <FilterMenu<BaseDashboardFilters>
            onSubmit={(values, helper) => {
              setSSA(values);
              setSocialSpendFilters(values);
            }}
            allFilter={socialSpendFilters}
            tittle={"SOCIAL_SPEND_ANALYTICS"}
          />
        }
        showMenu={true}
      >
        <SocialSpendAnalytics filters={socialSpendFilters} />
      </DashboardCard>
    ),
  };

  const ENVIRONMENT_DASHBOARDS = {
    PROGRESS_IN_EACH_AREA: (
      <DashboardCard
        showDrag={true}
        title={intl.formatMessage({
          id: "ENVIRONMENT.PROGRESS_IN_EACH_AREA",
        })}
        subtitle={intl.formatMessage({
          id: "Progress Each Area - Energy consumption (MWh) distribution across locations, visualized in a pie chart for easy comparison.",
        })}
        subTitleStyle="fs-8 text-muted mt-n2 w-75"
        onDragEnd={onDragEnd}
        onDragStart={onDragStart}
        menu={
          <FilterMenu<BaseDashboardFilters>
            onSubmit={(values, helper) => {
              setENVProgress(values);
              setProgressAreaFilters(values);
            }}
            allFilter={progressAreaFilters}
            monthAllow={true}
            monthFilter={true}
            tittle={"ENVIRONMENT.PROGRESS_IN_EACH_AREA"}
          />
        }
        showMenu={true}
      >
        <EachAreaProgress filters={progressAreaFilters} />
      </DashboardCard>
    ),
    EMISSIONS_BY_SCOPE: (
      <DashboardCard
        showDrag={true}
        title={intl.formatMessage({
          id:
            "Emission By Scope" +
            " - " +
            (emissionByScopeFilters.period === "M"
              ? monthNames[emissionByScopeFilters.month] +
                " " +
                emissionByScopeFilters.year
              : emissionByScopeFilters.period === "Q"
                ? emissionByScopeFilters.quarter +
                  " " +
                  emissionByScopeFilters.year
                : emissionByScopeFilters.period === "Y"
                  ? emissionByScopeFilters.year
                  : ""),
        })}
        subtitle={intl.formatMessage({
          id: "Chart presenting monthly GHG emissions data, breaking down emissions across Scope 1, 2, and 3 categories to highlight their relative contributions over time.",
        })}
        subTitleStyle="fs-8 text-muted mt-n2 w-75"
        onDragEnd={onDragEnd}
        onDragStart={onDragStart}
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
        showMenu={true}
      >
        <EmissionsChart
          filters={emissionByScopeFilters}
          showTypeChart={showEmission}
        />
      </DashboardCard>
    ),
    ENERGY_BY_BUILDING: (
      <DashboardCard
        showDrag={true}
        subtitle={intl.formatMessage({ id: "Energy used by buildings on YoY" })}
        subTitleStyle="text-gray-400 fs-6 mb-1"
        onDragEnd={onDragEnd}
        onDragStart={onDragStart}
        title={intl.formatMessage({
          id: " Energy Used by Location",
        })}
        // title={intl.formatMessage({
        //   id: "ENVIRONMENT.ENERGY_BY_BUILDING",
        // })}
        menu={
          <FilterMenu<BaseDashboardFilters>
            onSubmit={(values, helper) => {
              setEBB(values);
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
              : waterUseFilters.yearselection !== "L3"
                ? waterUseFilters.year
                : "Yearly")
        }
        subtitle={intl.formatMessage({
          id: "Chart displaying monthly water consumption trends, highlighting variations in water usage across different months.",
        })}
        subTitleStyle="fs-8 text-muted mt-n2 w-75"
        onDragEnd={onDragEnd}
        onDragStart={onDragStart}
        menu={
          <FilterMenu<BaseDashboardFilters>
            onSubmit={(values, helper) => {
              setWaterMgmt(values);
              setWaterUseFilters(values);
            }}
            allFilter={waterUseFilters}
            tittle={"ENVIRONMENT.WATER_MANAGEMENT"}
          />
        }
        selectChart={<ChartType setShowshowTypeChart={setShowWaterManagment} />}
        showMenu={true}
      >
        <WaterManagement
          filters={waterUseFilters}
          showTypeChart={showswaterManagment}
        />
      </DashboardCard>
    ),
    WASTE_MANAGEMENT: (
      <DashboardCard
        showDrag={true}
        title={intl.formatMessage({
          id: "ENVIRONMENT.WASTE_MANAGEMENT",
        })}
        subtitle={intl.formatMessage({
          id: "Recycled Waste, Non Hazardous Waste Generation Trend",
        })}
        subTitleStyle="fs-8 text-muted mt-n2 w-75"
        onDragEnd={onDragEnd}
        onDragStart={onDragStart}
        menu={
          <FilterMenu<BaseDashboardFilters>
            onSubmit={(values, helper) => {
              setWasteMgmt(values);
              setWasteFilters(values);
            }}
            allFilter={wasteFilters}
            tittle={"ENVIRONMENT.WASTE_MANAGEMENT"}
          />
        }
        selectChart={<ChartType setShowshowTypeChart={setShowswaste} />}
        showMenu={true}
      >
        <WasteManagement filters={wasteFilters} showTypeChart={showswaste} />
      </DashboardCard>
    ),
    TOTAL_ENERGY_EMISSIONS: (
      <DashboardCard
        showDrag={true}
        title={intl.formatMessage({
          // id: "ENVIRONMENT.TOTAL_ENERGY_EMISSIONS",
          id: "Environment Total Energy Emissions",
        })}
        subtitle={intl.formatMessage({
          id: "Energy Emission - Energy consumption (MWh) distribution across locations, visualized in a pie chart for easy comparison.",
        })}
        subTitleStyle="fs-8 text-muted mt-n2 w-75"
        onDragEnd={onDragEnd}
        onDragStart={onDragStart}
        menu={
          <FilterMenu<BaseDashboardFilters>
            onSubmit={(values, helper) => {
              setTEE(values);
              setTotalEnergyEmissionsFilters(values);
            }}
            allFilter={totalEnergyEmissionsFilters}
            tittle={"ENV.TOTAL_ENERGY_EMISSIONS"}
          />
        }
        selectChart={<ChartType setShowshowTypeChart={setShowEnergy} />}
        showMenu={true}
      >
        <EnergyEmissions
          filters={totalEnergyEmissionsFilters}
          showTypeChart={showEnergy}
        />
      </DashboardCard>
    ),
    ENERGY_HEAT_MAP: (
      <DashboardCard
        showDrag={true}
        title={intl.formatMessage({
          id: "ENVIRONMENT.ENERGY_HEAT_MAP",
        })}
        subtitle={intl.formatMessage({
          id: "Heat Map - Energy consumption (MWh) distribution across locations, visualized in a pie chart for easy comparison.",
        })}
        subTitleStyle="fs-8 text-muted mt-n2 w-75"
        onDragEnd={onDragEnd}
        onDragStart={onDragStart}
        menu={
          <FilterMenu<BaseDashboardFilters>
            onSubmit={(values, helper) => {
              setEnergyHeatMap(values);
              setHeatMapFilters(values);
            }}
            allFilter={heatMapFilters}
            tittle={"ENV.ENERGY_HEAT_MAP"}
          />
        }
        showMenu={true}
      >
        <EnergyHeatMapComponent filters={heatMapFilters} />
      </DashboardCard>
    ),
    ENERGY_USE: (
      <DashboardCard
        showDrag={true}
        title={intl.formatMessage({
          id: "ENVIRONMENT.ENERGY_USE",
        })}
        subtitle={intl.formatMessage({
          id: "Energy Use - Energy consumption (MWh) distribution across locations, visualized in a pie chart for easy comparison.",
        })}
        subTitleStyle="fs-8 text-muted mt-n2 w-75"
        onDragEnd={onDragEnd}
        onDragStart={onDragStart}
        menu={
          <FilterMenu<BaseDashboardFilters>
            onSubmit={(values, helper) => {
              setEnergyUse(values);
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
        title={intl.formatMessage({
          id: "ENVIRONMENT.TIMELINES",
        })}
        subtitle={intl.formatMessage({
          id: "Chart showcasing key achievements over time, highlighting milestones and progress along the timeline.",
        })}
        subTitleStyle="fs-8 text-muted mt-n2 w-75"
        onDragEnd={onDragEnd}
        onDragStart={onDragStart}
        menu={
          <FilterMenu<BaseDashboardFilters>
            onSubmit={(values, helper) => {
              setEnvTimelines(values);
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
        title={intl.formatMessage({
          id: "ENVIRONMENT.SUPPLIER_ASSESSMENTS",
        })}
        subtitle={intl.formatMessage({
          id: "Assessments - Energy consumption (MWh) distribution across locations, visualized in a pie chart for easy comparison.",
        })}
        subTitleStyle="fs-8 text-muted mt-n2 w-75"
        onDragEnd={onDragEnd}
        onDragStart={onDragStart}
        menu={
          <FilterMenu<BaseDashboardFilters>
            onSubmit={(values, helper) => {
              setSupplierAssessments(values);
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
        title={intl.formatMessage({
          id: "ENVIRONMENT.AIR_POLLUTION",
        })}
        subtitle={intl.formatMessage({
          id: "Air Pollution - Energy consumption (MWh) distribution across locations, visualized in a pie chart for easy comparison.",
        })}
        subTitleStyle="fs-8 text-muted mt-n2 w-75"
        onDragEnd={onDragEnd}
        onDragStart={onDragStart}
        menu={
          <FilterMenu<BaseDashboardFilters>
            onSubmit={(values, helper) => {
              setAirPo(values);
              setAirPollutions(values);
            }}
            allFilter={airPollutionFilters}
            tittle={"AIR_POLLUTION"}
          />
        }
        showMenu={true}
      >
        <AirPollution filters={airPollutionFilters} />
      </DashboardCard>
    ),

    ENVIRONMENT_SPEND_ANALYTICS: (
      <DashboardCard
        showDrag={true}
        title={
          intl.formatMessage({
            id: "ENVIRONMENT_SPEND_ANALYTICS",
          }) +
          " - " +
          (envSocialFilters.period === "M"
            ? monthNames[envSocialFilters.month] + " " + envSocialFilters.year
            : envSocialFilters.period === "Q"
              ? envSocialFilters.quarter + " " + envSocialFilters.year
              : envSocialFilters.period === "Y"
                ? envSocialFilters.year
                : "")
        }
        subtitle={intl.formatMessage({
          id: "Chart visualizing spending across Water, Waste, Energy categories, comparing amounts spent for better sustainability insights.",
        })}
        subTitleStyle="fs-8 text-muted mt-n2 w-75"
        onDragEnd={onDragEnd}
        onDragStart={onDragStart}
        menu={
          <FilterMenu<BaseDashboardFilters>
            onSubmit={(values, helper) => {
              setEnvSpend(values);
              setEnvSocialFilters(values);
            }}
            allFilter={envSocialFilters}
            tittle={"ENVIRONMENT_SPEND_ANALYTICS"}
          />
        }
        showMenu={true}
        selectChart={<ChartType setShowshowTypeChart={setShowspend} />}
      >
        {/* <EmissionsChart
          filters={emissionByScopeFilters}
          showTypeChart={showEmission}
        /> */}

        <SpendAnalytics filters={envSocialFilters} showTypeChart={showspend} />
      </DashboardCard>
    ),
  };

  return { SOCIAL_DASHBOARDS, ENVIRONMENT_DASHBOARDS, options };
};
