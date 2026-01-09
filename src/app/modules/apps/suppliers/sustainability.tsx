import { useMemo, useState } from "react";
import { useKpiTableData } from "./api";
import SustainabilitTables from "./SustainabilitTables";

export interface RowData {
  id: boolean;
  kpiId: string | number;
  kpiShortname: string | null;
  value: {
    2021?: number | null;
    2022?: number | null;
    2023?: number | null;
    2024?: number | null;
  };
  units: string | null;
  kpiIndicator: number | null;
  category: string;
  kpiType: number;
  rwKpiUnits: string | null;
  sector: {
    type: string;
    name: string;
    min: number | null;
    max: number | null;
    med: number | null;
  };
  industry: {
    type: string;
    name: string;
    min: number | null;
    max: number | null;
    med: number | null;
  };
  name: string;
  children?: null;
}

function Sustainability({
  allResponse,
  metricsInfo,
  setActiveTab,
  setMetrisDataForRecommondations,
  globalSearchItem,
  setGlobalSearchItem,
  dataKpi,
  selectedName,
  setSelectedName,
  refetchKpisData,
}: {
  allResponse?: any;
  refetchKpisData?: any;
  selectedName?: any;
  setSelectedName?: any;
  globalSearchItem?: any;
  setGlobalSearchItem?: any;
  metricsInfo?: any;
  setActiveTab?: any;
  dataKpi?: any;
  setMetrisDataForRecommondations: any;
}) {
  const [openItem, setOpenItem] = useState<string>("");

  console.log(dataKpi, "mericsinfo 1");

  console.log(metricsInfo, "mericsinfo");

  const filterdDataTab1 = useMemo(() => {
    const filterYearData1 = dataKpi?.kpis?.filter(
      (kpi: RowData) =>
        !kpi?.value?.["2023"] ||
        !kpi?.value?.["2022"] ||
        !kpi?.value?.["2021"] ||
        !kpi?.value?.["2024"] ||
        !kpi?.value?.["2025"],
    );

    return filterYearData1?.filter(
      (i: {
        name: string;
        sector: Record<string, undefined>;
        value: Record<string, undefined>;
      }) =>
        i?.name?.toLocaleLowerCase()?.includes(globalSearchItem.toLowerCase()),
    );
  }, [dataKpi, globalSearchItem]); // Recompute when dataKpi or globalSearchItem changes

  // Memoize filter logic for Tab 2
  const filterdDataTab2 = useMemo(() => {
    const filterYearData2 = dataKpi?.kpis?.filter(
      (kpi: RowData) =>
        !kpi?.value?.["2023"] ||
        !kpi?.value?.["2022"] ||
        !kpi?.value?.["2021"] ||
        !kpi?.value?.["2024"] ||
        !kpi?.value?.["2025"],
    );

    return filterYearData2?.filter(
      (i: {
        name: string;
        sector: Record<string, undefined>;
        value: Record<string, undefined>;
      }) =>
        i?.name?.toLocaleLowerCase()?.includes(globalSearchItem.toLowerCase()),
    );
  }, [dataKpi, globalSearchItem]);

  //years Data
  const filterYearData = dataKpi?.kpis?.filter(
    (kpi: RowData) =>
      kpi?.value?.["2023"] !== null ||
      kpi?.value?.["2023"] !== "" ||
      kpi?.value?.["2022"] !== null ||
      kpi?.value?.["2021"] !== null,
  );

  const filterdDataTab3 = useMemo(() => {
    return dataKpi?.kpis?.filter(
      (i: {
        name: string;
        sector: Record<string, undefined>;
        value: Record<string, undefined>;
        isKeyMetrics: boolean;
      }) =>
        i?.name?.toLocaleLowerCase()?.includes(globalSearchItem.toLowerCase()),
      // && i?.isKeyMetrics === true
      // i?.value?.["2023"] !== null ||
      // i?.value?.["2022"] !== null ||
      // i?.value?.["2021"] !== null
    );
  }, [dataKpi?.kpis, globalSearchItem]);

  const commonDataAllkpis = useMemo(() => {
    return dataKpi?.kpis?.filter(
      (i: {
        name: string;
        sector: Record<string, undefined>;
        value: Record<string, undefined>;
      }) =>
        i?.name?.toLocaleLowerCase()?.includes(globalSearchItem.toLowerCase()),
      //   &&
      // i?.value?.["2023"] !== null ||
      // i?.value?.["2022"] !== null ||
      // i?.value?.["2021"] !== null
    );
  }, [dataKpi, globalSearchItem]);
  // console.log(filterdDataTab3)
  const openItemCollaps = (itemId: string) => {
    setOpenItem(itemId);
  };
  return (
    <>
      <SustainabilitTables
        allResponse={allResponse}
        selectedName={selectedName}
        setSelectedName={setSelectedName}
        openItem={openItem}
        dataKpi={dataKpi?.kpis}
        globalSearchItem={globalSearchItem}
        globalSearchItemLength={globalSearchItem.length}
        openItemCollaps={openItemCollaps}
        filterdDataTab1={filterdDataTab1}
        filterdDataTab2={filterdDataTab2}
        filterdDataTab3={filterdDataTab3}
        setGlobalSearchItem={setGlobalSearchItem}
        metricsInfo={metricsInfo}
        setActiveTabMain={setActiveTab}
        setMetrisDataForRecommondations={setMetrisDataForRecommondations}
        commonDataAllkpis={commonDataAllkpis}
        refetchKpisData={refetchKpisData}
      />
    </>
  );
}

export default Sustainability;
