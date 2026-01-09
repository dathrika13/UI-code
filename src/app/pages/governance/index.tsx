import { PageTitle } from "@/_metronic/layout/core";
import { FilterMenu } from "@/app/components/FilterMenu";
import { DashboardCard } from "@/app/modules/environment/components/DashboardCard";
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
import { BoardChart } from "./components/board";
import { BoardStructure } from "./components/boardStructure";
import { GenderDiversity } from "./components/genderDiversity";
import { GovernanceTimelineChart } from "./components/governanceTimeLine";
import { usePermissionsContext } from "@/app/context/permissions";
import { useDashboardFilter } from "../dashboard/dashboardFilterContext";
import { dashboardUpdate } from "../recommendations/api";
import toast from "react-hot-toast";
import { useAuth } from "@/app/modules/auth";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import refreseIcon from "../../../../public/refresh-square.svg";
import FreshDataImportCardsComponent from "../FreshDataImportCardsComponent/FreshDataImportCardsComponent";
import updateDashboardIcon from "../../../../assets/Dashboardicon.png";
import icon1 from "../../../../assets/3-steps.svg";
import icon2 from "../../../../assets/3-steps.svg";
import { useQuery } from "@tanstack/react-query";
import { getUserDataStatusApi } from "../GhgCalculator/api";
import updateDashboardIconNew from "../../../../assets/Refresh.svg";
import SupportForNewDashboard from "@/app/modules/environment/components/RequestForNewDashboard";
const Governance = ({
  order,
  setOrder,
}: {
  order: string[];
  setOrder: React.Dispatch<React.SetStateAction<string[]>>;
}) => {
  const [searchParam] = useSearchParams();
  const param = searchParam.get("param");
  const [dragElement, setDragElement] = useState<HTMLDivElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const intl = useIntl();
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

  const [newDataState, setNewDataState] = useState(allFilterValues);

  const [boardFilter, setboardFilter] =
    useState<BaseDashboardFilters>(allFilterValues);
  const [boardStructureFilter, setboardStructureFilter] =
    useState<BaseDashboardFilters>(allFilterValues);

  const [genderDivercityFilter, setgenderDivercityFilter] =
    useState<BaseDashboardFilters>(allFilterValues);

  const [govtTimeLineFilter, setgovtTimeLineFilter] =
    useState<BaseDashboardFilters>(allFilterValues);
  const [BS, setBS] = useState(null);

  const [BD, setBD] = useState(null);
  const [GT, setGT] = useState(null);
  const [IBGD, setIBGD] = useState(null);

  useEffect(() => {
    setboardFilter(BS || allFilterValues);
    setboardStructureFilter(BD || allFilterValues);
    setgenderDivercityFilter(IBGD || allFilterValues);
    setgovtTimeLineFilter(GT || allFilterValues);
  }, [allFilterValues, GT]);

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

        window.localStorage.setItem("GOVERNANCE_ITEMS", JSON.stringify(prev));

        return prev;
      });
    },
    [setOrder],
  );

  const elements = useMemo(
    () => ({
      BOARD_SIZE: (
        <DashboardCard
          showDrag={true}
          title={
            intl.formatMessage({
              id: "GOVERNANCE.BOARD_SIZE",
            }) +
            " - " +
            (boardFilter.period === "M"
              ? monthNames[boardFilter.month] + " " + boardFilter.year
              : boardFilter.period === "Q"
                ? boardFilter.quarter + " " + boardFilter.year
                : boardFilter.period === "Y"
                  ? boardFilter.year
                  : "")
          }
          subtitle={intl.formatMessage({
            id: "BOARD_SIZE_ENERGY_PIE",
          })}
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setBS(values);
                setboardFilter(values);
              }}
              allFilter={boardFilter}
              filterClass="text-warning"
              filterContainerStyle={{
                background: "rgb(255, 248, 221,0.2)",
                border: "none !important",
              }}
              monthAllow={false}
              monthFilter={true}
              monthlySelect={true}
              tittle={"GOVT_BOARD_SIZE"}
            />
          }
          showMenu={true}
        >
          <BoardChart filters={boardFilter as any} />
        </DashboardCard>
      ),

      BOARD_STRUCTURE: (
        <DashboardCard
          showDrag={true}
          title={
            intl.formatMessage({
              id: "GOVERNANCE.BOARD_STRUCTURE",
            }) +
            " - " +
            (boardStructureFilter.period === "M"
              ? monthNames[boardStructureFilter.month] +
                " " +
                boardStructureFilter.year
              : boardStructureFilter.period === "Q"
                ? boardStructureFilter.quarter + " " + boardStructureFilter.year
                : boardStructureFilter.period === "Y"
                  ? boardStructureFilter.year
                  : "")
          }
          subtitle={intl.formatMessage({
            id: "BOARD_STRUCTURE_ENERGY_PIE",
          })}
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setBD(values);
                setboardStructureFilter(values);
              }}
              allFilter={boardStructureFilter}
              filterClass="text-warning"
              filterContainerStyle={{
                background: "rgb(255, 248, 221,0.2)",
                border: "none !important",
              }}
              // monthAllow={true}
              // monthFilter={true}
              monthAllow={false}
              monthFilter={true}
              monthlySelect={true}
              tittle={"BOARD_STRUCTURE"}
            />
          }
          showMenu={true}
        >
          <BoardStructure filters={boardStructureFilter as any} />
        </DashboardCard>
      ),

      INCLUSIVE_BOARD_GENDER_DIVERSITY: (
        <DashboardCard
          showDrag={true}
          title={
            intl.formatMessage({
              id: "GOVERNANCE.INCLUSIVE_BOARD_GENDER_DIVERSITY",
            }) +
            " - " +
            (genderDivercityFilter.period === "M"
              ? monthNames[genderDivercityFilter.month] +
                " " +
                genderDivercityFilter.year
              : genderDivercityFilter.period === "Q"
                ? genderDivercityFilter.quarter +
                  " " +
                  genderDivercityFilter.year
                : genderDivercityFilter.period === "Y"
                  ? genderDivercityFilter.year
                  : "")
          }
          subtitle={intl.formatMessage({
            id: "BOARD_DIVERSITY_ENERGY_PIE",
          })}
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setIBGD(values);
                setgenderDivercityFilter(values);
              }}
              allFilter={genderDivercityFilter}
              filterClass="text-warning"
              filterContainerStyle={{
                background: "rgb(255, 248, 221,0.2)",
                border: "none !important",
              }}
              // monthAllow={true}
              // monthFilter={true}

              monthAllow={false}
              monthFilter={true}
              monthlySelect={true}
              tittle={"INCLUSIVE_BOARD_GENDER_DIVERSITY"}
            />
          }
          showMenu={true}
        >
          <GenderDiversity filters={genderDivercityFilter as any} />
        </DashboardCard>
      ),
      GOVERNANCE_TIMELINE: (
        <DashboardCard
          showDrag={true}
          title={
            intl.formatMessage({
              id: "GOVERNANCE.GOVERNANCE_TIMELINE",
            }) +
            " - " +
            (govtTimeLineFilter.period === "M"
              ? monthNames[govtTimeLineFilter.month] +
                " " +
                govtTimeLineFilter.year
              : govtTimeLineFilter.period === "Q"
                ? govtTimeLineFilter.quarter + " " + govtTimeLineFilter.year
                : govtTimeLineFilter.period === "Y"
                  ? govtTimeLineFilter.year
                  : "")
          }
          subtitle={intl.formatMessage({
            id: "KEY_ACHIEVEMENTS_TIMELINE",
          })}
          subTitleStyle="fs-8 text-muted mt-n2 w-75"
          menu={
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                setGT(values);
                setgovtTimeLineFilter(values);
              }}
              allFilter={govtTimeLineFilter}
              filterClass="text-warning"
              filterContainerStyle={{
                background: "rgb(255, 248, 221,0.2)",
                border: "none !important",
              }}
              tittle={"GOVERNANCE_TIMELINE"}
            />
          }
          showMenu={true}
        >
          <GovernanceTimelineChart filters={govtTimeLineFilter as any} />
        </DashboardCard>
      ),
    }),
    [
      intl,
      boardStructureFilter,
      boardFilter,
      genderDivercityFilter,
      govtTimeLineFilter,
      allFilterValues,
      newDataState,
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
      <div className="row" onDrop={onDrop} onDragOver={onDragOver}>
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
  "Board Size": "BOARD_SIZE",
  "Board Structure": "BOARD_STRUCTURE",
  "Governance Timelines": "GOVERNANCE_TIMELINE",
  "Inclusive Board Gender Diversity": "INCLUSIVE_BOARD_GENDER_DIVERSITY",
};
const DEFAULT_ORDER = [
  "BOARD_SIZE",
  "BOARD_STRUCTURE",
  "INCLUSIVE_BOARD_GENDER_DIVERSITY",
  "GOVERNANCE_TIMELINE",
];

const GOVERNANCE_DASHBOARDS: React.FC<any> = (
  {
    // allFilterValues,
    // setAllFilterValues,
  },
) => {
  const intl = useIntl();
  const { currentUser, setIsloader } = useAuth();
  const { allFilterValues, setAllFilterValues, updateDashboard } =
    useDashboardFilter();
  const [showFreshCards, setShowFreshCards] = useState<boolean>(false);
  const [showModal, setShowModal] = useState(false);

  const { dashboardPermission } = usePermissionsContext();
  const [order, setOrder] = useState<string[]>(() => {
    const savedOrder = window.localStorage.getItem("GOVERNANCE_ITEMS");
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

  const showNewCreateDashBoard = () => {
    setShowModal(true);
  };

  const showNewImportCards = () => {
    userDataStatus?.dataExists && setShowFreshCards(!showFreshCards);
    userDataStatus?.dataExists &&
      toast.success(
        intl.formatMessage({
          id: "SUSTAINABILITY_MOTIVATION",
        }),
      );
  };

  // const [allFilterValues, setAllFilterValues] = useState<BaseDashboardFilters>({
  //   month: "",
  //   period: "Y",
  //   year: "",
  //   quarter: "",
  // });

  const allChartsUpdate = (values: any) => {
    setAllFilterValues(values);
  };

  useEffect(() => {
    window.localStorage.setItem("GOVERNANCE_ITEMS", JSON.stringify(order));
  }, [order]);

  const _updateOrder = useCallback((data: string[]) => {
    console.log("_updateOrder...", _updateOrder);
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
  console.log(order, "gov order", dashboardPermission);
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
        {intl.formatMessage({ id: "MENU.DASHBOARD.GOVERNANCE" })}
      </PageTitle> */}

      <div className="d-flex justify-content-between">
        <div style={{ marginTop: 10 }} className="mx-4">
          <h3>{intl.formatMessage({ id: "MENU.DASHBOARD.GOVERNANCE" })}</h3>
        </div>
        <div className="d-flex flex-row-reverse ">
          <div className="">
            <FilterMenu<BaseDashboardFilters>
              onSubmit={(values, helper) => {
                // setCarbonFootPrint(values);
                allChartsUpdate(values);
              }}
              allFilter={allFilterValues}
              tittle={"gov_dashboard"}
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
              className="btn-sm border rounded broder-1 border-dark bg-white py-1"
              onClick={() => showNewCreateDashBoard()}
            >
              <div className="d-flex gap-3 p-1 px-2 justify-content-center align-item-center bg-white ">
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
      {/* <div style={{ marginTop: -25 }} className="mx-3">
        <h3>{intl.formatMessage({ id: "MENU.DASHBOARD.GOVERNANCE" })}</h3>
      </div> */}
      <>{showFreshCards && <FreshDataImportCardsComponent />}</>
      <>
        {showModal && (
          <SupportForNewDashboard
            showModal={showModal}
            setShowModal={setShowModal}
          />
        )}
      </>

      <Governance
        // allFilterValues={allFilterValues}
        order={order}
        setOrder={setOrder}
      />
    </>
  );
};

export default GOVERNANCE_DASHBOARDS;
