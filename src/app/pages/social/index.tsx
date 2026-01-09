import { useIntl } from "react-intl";
import { PageTitle } from "../../../_metronic/layout/core";
import React, {
  Fragment,
  FC,
  useMemo,
  useState,
  useCallback,
  useEffect,
} from "react";
import { FilterMenu } from "@/app/components/FilterMenu";
import { Customization } from "@/app/pages/dashboard/Customization";
import { SocialImpact } from "./Components/SocialImpact";
import { SocialSpendAnalytics } from "./Components/SocialSpendAnalytics";
import { NumberOfHires } from "./Components/NumberofHires";
import { GenderChart } from "./Components/GenderChart";
import { EmployeeFatalities } from "./Components/EmployeeFatalities";
import { EmployeeTimeout } from "./Components/EmployeeTimeout";
import { EmployeeTurnover } from "./Components/EmployeeTurnover";
import { CommunityAllocation } from "./Components/TotalCommunityAllocation";
import { SocialTimeline } from "./Components/SocialTimeline";
import { DashboardCard } from "@/app/modules/environment/components/DashboardCard";
import { useDashboardFilter } from "../dashboard/dashboardFilterContext";
import { usePermissionsContext } from "@/app/context/permissions";
import refreseIcon from "../../../../public/refresh-square.svg";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import updateDashboardIcon from "../../../../assets/Dashboardicon.png";
import FreshDataImportCardsComponent from "../FreshDataImportCardsComponent/FreshDataImportCardsComponent";
import icon1 from "../../../../assets/3-steps.svg";
import icon2 from "../../../../assets/3-steps.svg";
import toast from "react-hot-toast";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/app/modules/auth";
import { getUserDataStatusApi } from "../GhgCalculator/api";
import SupportForNewDashboard from "@/app/modules/environment/components/RequestForNewDashboard";
import updateDashboardIconNew from "../../../../assets/Refresh.svg";

const SocialPage = ({
  order,
  setOrder,
}: {
  order: string[];
  setOrder: React.Dispatch<React.SetStateAction<string[]>>;
}) => {
  const intl = useIntl();
  const [dragElement, setDragElement] = useState<HTMLDivElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [period, setPeriod] = useState("weekly");
  const [month, setMonth] = useState("January");
  const [year, setYear] = useState("");
  const [genderfilter, setGenderFilter] = useState(true);
  const { allFilterValues, setAllFilterValues } = useDashboardFilter();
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

  const handlePeriodChange = (e) => {
    setPeriod(e.target.value);
  };

  const handleMonthChange = (e) => {
    setMonth(e.target.value);
  };

  const handleYearChange = (e) => {
    setYear(e.target.value);
  };

  const params = {
    coustemerId: 1,
    esgYear: parseInt(year),
    period: period,
    // month: month,
  };

  const [newDataState, setNewDataState] = useState(allFilterValues);

  // Use short names for all filter states (consistent with GD pattern)
  const [GD, setGD] = useState(null);
  const [EC, setEC] = useState(null);
  const [TF, setTF] = useState(null);
  const [ET, setET] = useState(null);
  const [ETR, setETR] = useState(null);
  const [SI, setSI] = useState(null);
  const [TCA, setTCA] = useState(null);
  const [TL, setTL] = useState(null);
  const [SSA, setSSA] = useState(null);

  // Individual filter states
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

  // Update all filters with consistent pattern
  useEffect(() => {
    setGenderDiversity(GD || allFilterValues);
    setEmploymentCreationFilters(EC || allFilterValues);
    setTotalFatalitiesFilters(TF || allFilterValues);
    setEmployeeTimeoutFilters(ET || allFilterValues);
    setEmployeeTurnover(ETR || allFilterValues);
    setImpactFilters(SI || allFilterValues);
    setTotalCommunityAllocationFilters(TCA || allFilterValues);
    setTimelineFilters(TL || allFilterValues);
    setSocialSpendFilters(SSA || allFilterValues);
  }, [allFilterValues, GD, EC, TF, ET, ETR, SI, TCA, TL, SSA]);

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

        window.localStorage.setItem("SOCIAL_ITEMS", JSON.stringify(prev));

        return prev;
      });
    },
    [setOrder],
  );

  const elements = useMemo(
    () => ({
      GENDER_DIVERSITY: (
        <DashboardCard
          showDrag={true}
          title={
            intl.formatMessage({ id: "SOCIAL.GENDER_DIVERSITY" }) +
            " - " +
            (genderDiversity.period === "M"
              ? monthNames[genderDiversity.month] + " " + genderDiversity.year
              : genderDiversity.period === "Q"
                ? genderDiversity.quarter + " " + genderDiversity.year
                : genderDiversity.period === "Y"
                  ? genderDiversity.year
                  : "")
          }
          // subtitle={
          //   "Gender Diversity - Energy consumption (MWh) distribution across locations, visualized in a pie chart for easy comparison."
          // }
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setGD(values);
                setGenderDiversity(values);
                setGenderFilter(false);
              }}
              allFilter={genderDiversity}
              monthAllow={false}
              monthFilter={true}
              monthlySelect={true}
              tittle={"GENDER_DIVERSITY"}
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
          title={
            intl.formatMessage({ id: "SOCIAL.EMPLOYMENT_CREATION" }) +
            " - " +
            (employmentCreationFilters.period === "M"
              ? monthNames[employmentCreationFilters.month] +
                " " +
                employmentCreationFilters.year
              : employmentCreationFilters.period === "Q"
                ? employmentCreationFilters.quarter +
                  " " +
                  employmentCreationFilters.year
                : employmentCreationFilters.period === "Y"
                  ? employmentCreationFilters.year
                  : "")
          }
          // subtitle={
          //   "Employee Creation - Energy consumption (MWh) distribution across locations, visualized in a pie chart for easy comparison."
          // }
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setEC(values);
                setEmploymentCreationFilters(values);
              }}
              allFilter={employmentCreationFilters}
              monthAllow={false}
              monthFilter={true}
              monthlySelect={true}
              tittle={"EMPLOYMENT_CREATION"}
            />
          }
          showMenu={true}
        >
          {employmentCreationFilters && (
            <NumberOfHires filters={employmentCreationFilters} />
          )}
        </DashboardCard>
      ),
      TOTAL_FATALITIES: (
        <DashboardCard
          showDrag={true}
          title={
            intl.formatMessage({ id: "SOCIAL.TOTAL_FATALITIES" }) +
            " - " +
            (totalFatalitiesFilters.period === "M"
              ? monthNames[totalFatalitiesFilters.month] +
                " " +
                totalFatalitiesFilters.year
              : totalFatalitiesFilters.period === "Q"
                ? totalFatalitiesFilters.quarter +
                  " " +
                  totalFatalitiesFilters.year
                : totalFatalitiesFilters.period === "Y"
                  ? totalFatalitiesFilters.year
                  : "")
          }
          subtitle={intl.formatMessage({ id: "FATALITIES_ENERGY_PIE" })}
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setTF(values);
                setTotalFatalitiesFilters(values);
              }}
              allFilter={totalFatalitiesFilters}
              monthAllow={false}
              monthFilter={true}
              monthlySelect={true}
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
          title={
            intl.formatMessage({ id: "SOCIAL.EMPLOYEE_TIMEOUT" }) +
            " - " +
            (employeeTimeoutFilters.period === "M"
              ? monthNames[employeeTimeoutFilters.month] +
                " " +
                employeeTimeoutFilters.year
              : employeeTimeoutFilters.period === "Q"
                ? employeeTimeoutFilters.quarter +
                  " " +
                  employeeTimeoutFilters.year
                : employeeTimeoutFilters.period === "Y"
                  ? employeeTimeoutFilters.year
                  : "")
          }
          subtitle={intl.formatMessage({ id: "EMP_TIMEOUT_ENERGY_PIE" })}
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setET(values);
                setEmployeeTimeoutFilters(values);
              }}
              allFilter={employeeTimeoutFilters}
              monthAllow={false}
              monthFilter={true}
              monthlySelect={true}
              tittle={"EMPLOYEE_TIMEOUT"}
            />
          }
          showMenu={true}
        >
          {employeeTimeoutFilters && (
            <EmployeeTimeout filters={employeeTimeoutFilters} />
          )}
        </DashboardCard>
      ),
      EMPLOYEE_TURNOVER: (
        <DashboardCard
          showDrag={true}
          title={
            intl.formatMessage({ id: "SOCIAL.EMPLOYEE_TURNOVER" }) +
            " - " +
            (employeeTurnover.period === "M"
              ? monthNames[employeeTurnover.month] + " " + employeeTurnover.year
              : employeeTurnover.period === "Q"
                ? employeeTurnover.quarter + " " + employeeTurnover.year
                : employeeTurnover.period === "Y"
                  ? employeeTurnover.year
                  : "")
          }
          subtitle={intl.formatMessage({ id: "EMP_TURNOVER_ENERGY_PIE" })}
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setETR(values);
                setEmployeeTurnover(values);
              }}
              allFilter={employeeTurnover}
              monthAllow={false}
              monthFilter={true}
              monthlySelect={true}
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
          title={
            intl.formatMessage({ id: "SOCIAL.IMPACT" }) +
            " - " +
            (impactFilters.period === "M"
              ? monthNames[impactFilters.month] + " " + impactFilters.year
              : impactFilters.period === "Q"
                ? impactFilters.quarter + " " + impactFilters.year
                : impactFilters.period === "Y"
                  ? impactFilters.year
                  : "")
          }
          subtitle={
            "Impact - Energy consumption (MWh) distribution across locations, visualized in a pie chart for easy comparison."
          }
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setSI(values);
                setImpactFilters(values);
              }}
              allFilter={impactFilters}
              monthAllow={false}
              monthFilter={true}
              monthlySelect={true}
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
          title={
            intl.formatMessage({
              id: "SOCIAL.TOTAL_COMMUNITY_ALLOCATION",
            }) +
            " - " +
            (totalCommunityAllocationFilters.period === "M"
              ? monthNames[totalCommunityAllocationFilters.month] +
                " " +
                totalCommunityAllocationFilters.year
              : totalCommunityAllocationFilters.period === "Q"
                ? totalCommunityAllocationFilters.quarter +
                  " " +
                  totalCommunityAllocationFilters.year
                : totalCommunityAllocationFilters.period === "Y"
                  ? totalCommunityAllocationFilters.year
                  : "")
          }
          subtitle={
            "Comm Allocation - Energy consumption (MWh) distribution across locations, visualized in a pie chart for easy comparison."
          }
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setTCA(values);
                setTotalCommunityAllocationFilters(values);
              }}
              allFilter={totalCommunityAllocationFilters}
              monthAllow={false}
              monthFilter={true}
              monthlySelect={true}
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
          title={
            intl.formatMessage({
              id: "SOCIAL.TIMELINES",
            }) +
            " - " +
            (timelineFilters.period === "M"
              ? monthNames[timelineFilters.month] + " " + timelineFilters.year
              : timelineFilters.period === "Q"
                ? timelineFilters.quarter + " " + timelineFilters.year
                : timelineFilters.period === "Y"
                  ? timelineFilters.year
                  : "")
          }
          subtitle={
            "Chart showcasing key achievements over time, highlighting milestones and progress along the timeline."
          }
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setTL(values);
                setTimelineFilters(values);
              }}
              allFilter={timelineFilters}
              monthAllow={false}
              monthFilter={true}
              monthlySelect={true}
              tittle={"TIMELINES"}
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
          title={
            intl.formatMessage({
              id: "SOCIAL_SPEND_ANALYTICS",
            }) +
            " - " +
            (socialSpendFilters.period === "M"
              ? monthNames[socialSpendFilters.month] +
                " " +
                socialSpendFilters.year
              : socialSpendFilters.period === "Q"
                ? socialSpendFilters.quarter + " " + socialSpendFilters.year
                : socialSpendFilters.period === "Y"
                  ? socialSpendFilters.year
                  : "")
          }
          subtitle={
            "Chart visualizing spending across Salaries, Benefits, CSR, Well-Being categories, comparing amounts spent for better sustainability insights."
          }
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setSSA(values);
                setSocialSpendFilters(values);
              }}
              allFilter={socialSpendFilters}
              monthAllow={false}
              monthFilter={true}
              monthlySelect={true}
              tittle={"SOCIAL_SPEND_ANALYTICS"}
            />
          }
          showMenu={true}
        >
          <SocialSpendAnalytics filters={socialSpendFilters} />
        </DashboardCard>
      ),
    }),
    [
      employeeTimeoutFilters,
      employeeTurnover,
      employmentCreationFilters,
      genderDiversity,
      impactFilters,
      intl,
      socialSpendFilters,
      timelineFilters,
      totalCommunityAllocationFilters,
      totalFatalitiesFilters,
      allFilterValues,
      newDataState,
      monthNames,
    ],
  );

  const onDragStart = useCallback((event: any) => {
    setDragElement(event.target);
    setIsDragging(true);
  }, []);

  const onDragEnd = useCallback(() => {
    setDragElement(null);
    setIsDragging(false);
  }, []);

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

const mappedData = {
  "Employee Gender Diversity": "GENDER_DIVERSITY",
  "Employment Creation": "EMPLOYMENT_CREATION",
  "Employee and Contractor Total Fatalities": "TOTAL_FATALITIES",
  "Employee Timeout": "EMPLOYEE_TIMEOUT",
  "Employee Turnover Rate by Gender and Cultural Diversity":
    "EMPLOYEE_TURNOVER",
  "Social Impact": "IMPACT",
  "Total Community Allocations": "TOTAL_COMMUNITY_ALLOCATION",
  Timelines: "TIMELINES",
  "Social Spend Analytics": "SOCIAL_SPEND_ANALYTICS",
};

const DEFAULT_ORDER = [
  "GENDER_DIVERSITY",
  "EMPLOYMENT_CREATION",
  "TOTAL_FATALITIES",
  "EMPLOYEE_TIMEOUT",
  "EMPLOYEE_TURNOVER",
  "IMPACT",
  "TOTAL_COMMUNITY_ALLOCATION",
  "TIMELINES",
  "SOCIAL_SPEND_ANALYTICS",
];

const SOCIAL_DASHBOARDS: React.FC<any> = () => {
  const intl = useIntl();
  const { currentUser } = useAuth();
  const { allFilterValues, setAllFilterValues, updateDashboard } =
    useDashboardFilter();
  const [showModal, setShowModal] = useState(false);

  const [showFreshCards, setShowFreshCards] = useState<boolean>(false);

  const { dashboardPermission } = usePermissionsContext();
  const [order, setOrder] = useState<string[]>(() => {
    const savedOrder = window.localStorage.getItem("SOCIAL_ITEMS");
    if (!savedOrder) {
      return DEFAULT_ORDER;
    }
    return JSON.parse(savedOrder);
  });

  const { data: userDataStatus, isLoading: isLoadingUserDataStatus } = useQuery(
    {
      queryKey: ["userDataStatus", currentUser?.tenantId],
      queryFn: () =>
        getUserDataStatusApi({
          tenantId: currentUser?.tenantId,
        }),
    },
  );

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

  const allChartsUpdate = (values: any) => {
    setAllFilterValues(values);
  };

  useEffect(() => {
    window.localStorage.setItem("SOCIAL_ITEMS", JSON.stringify(order));
  }, [order]);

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
          .map((item) => mappedData[item])
          .filter(
            (value) =>
              order.includes(value) && value !== undefined && value !== null,
          ),
      ),
    ).sort((a, b) => order.indexOf(a) - order.indexOf(b));
    setOrder(data);
  }, []);

  return (
    <>
      <PageTitle
        breadcrumbs={[]}
        leftComponent={
          <div className="d-flex flex-row-reverse">
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                allChartsUpdate(values);
              }}
              allFilter={allFilterValues}
              tittle={"social_dashboard"}
            />
            <OverlayTrigger
              placement="bottom"
              overlay={
                <Tooltip id="update-dashboard-tooltip">
                  {intl.formatMessage({ id: "UPDATE_DASHBOARD" })}
                </Tooltip>
              }
            >
              <div
                style={{
                  cursor: "pointer",
                  display: "inline-block",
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
                className="btn-sm border rounded  broder-1 border-dark bg-white py-1"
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
          </div>
        }
      >
        {intl.formatMessage({ id: "MENU.DASHBOARD.SOCIAL" })}
      </PageTitle>
      <div style={{ marginTop: -25 }} className="mx-3">
        <h3> {intl.formatMessage({ id: "MENU.DASHBOARD.SOCIAL" })}</h3>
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

      <SocialPage order={order} setOrder={setOrder} />
    </>
  );
};

export default SOCIAL_DASHBOARDS;
