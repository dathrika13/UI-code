import { useEffect, useMemo, useState } from "react";
import {
  IoIosCloseCircle,
  IoMdArrowRoundBack,
  IoMdSearch,
} from "react-icons/io";
import { useIntl } from "react-intl";
import { Dropdown, OverlayTrigger, Tooltip } from "react-bootstrap";
import { downloadFile, formatNumber } from "./utils";
import { TableGridComponent } from "@/app/components/TableGrid";
import { ColumnConfiguration } from "@/app/components/TableGrid/types";
import NewTable from "./NewTable";
import { IoArrowBack, IoFunnel } from "react-icons/io5";
import { ProgressEmissionBar } from "../../environment/components/ProgressEmissionBar";
import CreateIconsWhite from "/Create-white.svg";
import { useNavigate, useSearchParams } from "react-router-dom";
import CreateKpiMetrics from "@/app/pages/kpi-metrics/component/CreateKpiMetrics";
import GetAllTable from "./getAllTable";
import { CiExport, CiImport } from "react-icons/ci";
import { useAuth } from "../../auth";
import { filterObject } from "@/app/pages/import-export/common/importExportFunction";
import { exportDataList } from "@/app/pages/notification/api";
import { queryClient } from "@/queryClient";
import axios, { AxiosError } from "axios";
import toast from "react-hot-toast";
import { useMutation } from "@tanstack/react-query";
import Papa from "papaparse";
import { formatDate } from "@/app/utils/formateDate";
import Icon1 from "/public/ai agent2.png";
import { FormatQuestionForServeyJs } from "@/app/pages/my-request/helper";
import exportIcon from "../../../../../assets/Export-Icon.svg";
import importIcon from "../../../../../assets/Import 1.svg";

import {
  useCreateMetric,
  useUpdateMetricResponse,
} from "@/app/pages/kpi-metrics/apis/api";
import { GiConsoleController } from "react-icons/gi";
import { UpdtateKpiRowApiCall } from "./api";
import { useExportReport } from "@/app/pages/reports/api/boldReportApi";
import clsx from "clsx";

interface RowData {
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

const SustainabilitTables = ({
  allResponse,
  // openItem,
  // dataKpi,
  refetchKpisData,
  globalSearchItem,
  // globalSearchItemLength,
  filterdDataTab1,
  filterdDataTab2,
  filterdDataTab3,
  setGlobalSearchItem,
  metricsInfo,
  setActiveTabMain,
  setMetrisDataForRecommondations,
  commonDataAllkpis,
  selectedName,
  setSelectedName,
}: // openItemCollaps,

{
  allResponse: any;
  selectedName: any;
  setSelectedName: any;
  globalSearchItem: string;
  refetchKpisData?: any;
  openItem: string;
  dataKpi: RowData[];
  globalSearchItemLength: number;
  filterdDataTab1: RowData[];
  filterdDataTab2: RowData[];
  filterdDataTab3: RowData[];
  metricsInfo: any;
  setActiveTabMain: any;
  setMetrisDataForRecommondations: any;
  setGlobalSearchItem: (text: string) => void;
  openItemCollaps: (item: string) => void;
  commonDataAllkpis: any;
}) => {
  const { currentUser, setIsloader } = useAuth();
  const navigate = useNavigate();
  const [isPending, setisPending] = useState<boolean>(false);
  const intl = useIntl();
  // create?:boolean;
  //   setCreate?
  const [createMetrics, setCreateMetrics] = useState(false);
  const [activeTab, setActiveTab] = useState<any>("yearly");
  const [searchParams, setSearchParams] = useSearchParams();
  const page = searchParams.get("page");
  const [colorSelectState, setColorSelectState] = useState<any>("green");
  const [filteredData, setFilteredData] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  const [answerValue, setAnswerValue] = useState();
  const [matrixwithnodata, setMatrixwithnodata] = useState<any>();
  const [matricsWithData, setMatricsWithData] = useState<any>();
  const { mutateAsync: updateMetrics } = useUpdateMetricResponse();
  const { mutateAsync: UpdateKpiData } = UpdtateKpiRowApiCall();
  const { mutateAsync: exportReports } = useExportReport();
  console.log(window.location.hash, "window");
  const exportCalculator = useMutation({
    mutationKey: ["export-Knowledge-Hub"],
    mutationFn: exportDataList,
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["expport  Calculator List"],
      });
    },
    onError: (error) => {
      if (error instanceof AxiosError && error.response?.status === 409) {
        toast.error(intl.formatMessage({ id: "Export  Calculator List" }));
        return;
      }
    },
  });

  console.log(colorSelectState, "createMetrics");

  const getDynamicYearValue = (item: any) => {
    if (item?.value && typeof item.value === "object") {
      const yearWithValue = Object.keys(item.value)
        .sort((a, b) => parseInt(b) - parseInt(a))
        .find((year) => item.value[year] !== null && item.value[year] !== "");
      return yearWithValue ? item.value[yearWithValue] : "";
    }
    return "";
  };

  const handleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedName(event.target.value);
  };

  const showingKpiRecomendation = (row) => {
    setActiveTabMain("recommendations");
    setMetrisDataForRecommondations(row);
  };

  const closeItem = () => setGlobalSearchItem("");

  const metricsWithData = useMemo(() => {
    return commonDataAllkpis?.filter(
      (item) =>
        // item?.isKeyMetrics === true &&
        // item.value[2021] !== null &&
        // item.value[2022] !== null &&
        !item.value[2023] && !item.value[2024] && !item.value[2025],
    );
  }, [commonDataAllkpis]);

  const metricsKeyData = useMemo(() => {
    if (selectedName === "Key Metrics") {
      return commonDataAllkpis; // show all key responses
    }
    return commonDataAllkpis?.filter((item) => item?.isKeyMetrics === true);
  }, [commonDataAllkpis, selectedName]);

  const percentage = useMemo(() => {
    if (allResponse) {
      if (!commonDataAllkpis) {
        return "";
      }
      const metricswithdataNew = commonDataAllkpis?.filter((item) =>
        getDynamicYearValue(item),
      );

      setMatricsWithData(metricswithdataNew);
      setAnswerValue(metricswithdataNew.length);
      const percent = Math.ceil(
        (metricswithdataNew.length / commonDataAllkpis?.length) * 100,
      );
      return percent;
    } else {
      if (!metricsKeyData) {
        return "";
      }
      const metricswithdataNew = metricsKeyData?.filter(
        (item) => item.value[2025] != null && item.value[2025] !== "",
      );
      const filteredData = commonDataAllkpis.filter((entry) => {
        const values = Object.values(entry.value);
        return values.every((val) => val === null || val === "");
      });

      setMatrixwithnodata(filteredData);

      setMatricsWithData(metricswithdataNew);
      setAnswerValue(metricswithdataNew.length);

      const percent = Math.ceil(
        (metricswithdataNew.length / metricsKeyData?.length) * 100,
      );
      return percent;
    }
  }, [metricsKeyData, metricsInfo, commonDataAllkpis]);

  // Sort filterdDataTab3 so that rows with 2023 data are first
  // const sortedDataAllMetrics = useMemo(() => {
  //   if (!filterdDataTab3) return [];
  //   return [...filterdDataTab3].sort((a, b) => {
  //     const aHasData =
  //       a.value?.["2023"] !== null && a.value?.["2023"] !== undefined;
  //     const bHasData =
  //       b.value?.["2023"] !== null && b.value?.["2023"] !== undefined;

  //     if (aHasData && !bHasData) return -1; // a comes before b
  //     if (!aHasData && bHasData) return 1; // b comes before a
  //     return 0; // no change in order
  //   });
  // }, [filterdDataTab3]);

  const sortedDataAllMetrics = useMemo(() => {
    if (!filterdDataTab3) return [];

    return [...filterdDataTab3].sort((a, b) => {
      const aValue = a?.value?.["2025"];
      const bValue = b?.value?.["2025"];

      const aHasData =
        aValue !== null &&
        aValue !== undefined &&
        (typeof aValue === "string" ? aValue !== "" : true);

      const bHasData =
        bValue !== null &&
        bValue !== undefined &&
        (typeof bValue === "string" ? bValue !== "" : true);

      if (aHasData && !bHasData) return -1; // a comes before b
      if (!aHasData && bHasData) return 1; // b comes before a
      return 0; // no change in order
    });
  }, [filterdDataTab3]);

  const sortedKeyMetrics = useMemo(() => {
    if (!metricsKeyData) return [];
    const data = [...metricsKeyData].sort((a, b) => {
      const aHasData =
        a.value?.["2025"] !== null &&
        a.value?.["2025"] !== undefined &&
        a.value?.["2025"] !== "";
      const bHasData =
        b.value?.["2025"] !== null &&
        b.value?.["2025"] !== undefined &&
        b.value?.["2025"] !== "";

      if (aHasData && !bHasData) return -1; // a comes before b
      if (!aHasData && bHasData) return 1; // b comes before a
      return 0; // no change in order
    });
    // setFilteredData(data)
    return data;
  }, [metricsKeyData, globalSearchItem, metricsInfo]);

  useEffect(() => {
    if (colorSelectState === "green") {
      if (allResponse) {
        setFilteredData(
          commonDataAllkpis?.filter((item) => getDynamicYearValue(item)),
        );
      } else {
        setFilteredData(
          sortedKeyMetrics?.filter(
            (item) =>
              // item.value[2023] !== null &&
              // item.value[2023] !== undefined &&
              // item.value[2023] !== "",
              item.value[2025] != null &&
              // item.value[2025] !== undefined &&
              item.value[2025] !== "",
          ),
        );
      }
    } else if (colorSelectState === "red") {
      if (allResponse) {
        setFilteredData(
          commonDataAllkpis?.filter((item) => !getDynamicYearValue(item)),
        );
      } else {
        setFilteredData(
          sortedKeyMetrics?.filter(
            // (item) => item.value[2023] === null || item.value[2023] === undefined || item.value[2023] === "",
            (item) =>
              item.value[2025] === null ||
              item.value[2025] === undefined ||
              item.value[2025] === "",
          ),
        );
      }
    } else if (colorSelectState === "yellow") {
      if (allResponse) {
        setFilteredData(commonDataAllkpis);
      } else {
        // Use the full key metrics data so both answered and unanswered questions appear
        setFilteredData(metricsKeyData);
      }
    } else {
      if (allResponse) {
        setFilteredData(commonDataAllkpis);
      } else if (selectedName === "Key Metrics") {
        // For the Key Metrics tab, show all questions regardless of answer status
        setFilteredData(commonDataAllkpis);
      } else {
        setFilteredData(sortedKeyMetrics);
      }
    }
  }, [
    colorSelectState,
    globalSearchItem,
    selectedName,
    metricsInfo,
    sortedKeyMetrics,
  ]); // Removed filteredData from dependencies

  const columnConfig: ColumnConfiguration<any>[] = useMemo(() => {
    return [
      {
        id: "name",
        title: intl.formatMessage({ id: "Metrics" }),
        render: function (item, items, index, isLoading) {
          if (isLoading) return <span>--</span>;

          return (
            <span
              onClick={() => showingKpiRecomendation(item)}
              className="fs-6 fw-normal hoverNameSupplier"
              style={{ cursor: "pointer" }}
            >
              {item.name}
            </span>
          );
        },

        size: 200,
        isSearchable: true,
        sort: {
          value: (value) => value?.name,
        },
      },
      {
        id: "2025",
        title: intl.formatMessage({ id: "2025" }),
        render: function (item, items, index, isLoading) {
          if (isLoading) return <span>--</span>;

          const value2023 = item?.value?.["2025"];

          return value2023 !== null &&
            value2023 !== undefined &&
            value2023 !== "" ? (
            typeof value2023 === "string" && isNaN(Number(value2023)) ? (
              // <div className="  m-0 p-2 text-gray bgFor2024 ">{value2023}</div>
              <OverlayTrigger
                placement="top"
                overlay={<Tooltip id="tooltip-bottom">{value2023}</Tooltip>}
              >
                <div className="mx-3 py-2" style={{ maxWidth: "180px" }}>
                  {/* {value2023.length} */}
                  {value2023.slice(0, 50)} {value2023.length > 50 && "..."}
                </div>
              </OverlayTrigger>
            ) : (
              <div className=" text-gray p-2 bgFor2024">
                {formatNumber(value2023.toString())}
              </div>
            )
          ) : (
            <div className="  text-gray p-2 bgFor2024">--</div>
          );
        },

        size: 200,

        isSearchable: true,
        sort: {
          value: (value) => value.kpiShortname,
        },
      },
      {
        id: "2024",
        title: intl.formatMessage({ id: "2024*" }),
        render: function (item, items, index, isLoading) {
          if (isLoading) return <span>--</span>;

          const value2024 = item?.value?.["2024"];
          return value2024 !== null && value2024 !== undefined ? (
            typeof value2024 === "string" && isNaN(Number(value2024)) ? (
              <div
                className="  m-0 p-2 text-white bgFor2024"
                style={{ backgroundColor: "rgb(58, 184, 101)" }}
              >
                {value2024}
              </div>
            ) : (
              <div
                style={{ backgroundColor: "rgb(58, 184, 101)" }}
                className=" text-white p-2 bgFor2024"
              >
                {formatNumber(value2024.toString())}
              </div>
            )
          ) : (
            <div
              // style={{ backgroundColor: "rgb(58, 184, 101)" }}
              className="  text-dark p-2 bgFor2024"
            >
              --
            </div>
          );
        },
        size: 200,
        isSearchable: true,
        sort: {
          value: (value) => value.kpiShortname,
        },
      },
      {
        id: "2023",
        title: intl.formatMessage({ id: "2023" }),
        render: function (item, items, index, isLoading) {
          if (isLoading) return <span>--</span>;

          const value2023 = item?.value?.["2023"];

          return value2023 !== null &&
            value2023 !== undefined &&
            value2023 !== "" ? (
            typeof value2023 === "string" && isNaN(Number(value2023)) ? (
              // <div className="  m-0 p-2 text-gray bgFor2024 ">{value2023}</div>
              <OverlayTrigger
                placement="top"
                overlay={<Tooltip id="tooltip-bottom">{value2023}</Tooltip>}
              >
                <div className="mx-3 py-2" style={{ maxWidth: "180px" }}>
                  {/* {value2023.length} */}
                  {value2023.slice(0, 50)} {value2023.length > 50 && "..."}
                </div>
              </OverlayTrigger>
            ) : (
              <div className=" text-gray p-2 bgFor2024">
                {formatNumber(value2023.toString())}
              </div>
            )
          ) : (
            <div className="  text-gray p-2 bgFor2024">--</div>
          );
        },

        size: 200,

        isSearchable: true,
        sort: {
          value: (value) => value.kpiShortname,
        },
      },
      {
        id: "2022",
        title: intl.formatMessage({ id: "2022" }),
        render: function (item, items, index, isLoading) {
          if (isLoading) return <span>--</span>;

          const value2022 = item?.value?.["2022"];
          return value2022 !== null && value2022 !== undefined ? (
            typeof value2022 === "string" && isNaN(Number(value2022)) ? (
              <OverlayTrigger
                placement="top"
                overlay={<Tooltip id="tooltip-bottom">{value2022}</Tooltip>}
              >
                <div className="mx-3 py-2" style={{ maxWidth: "180px" }}>
                  {/* {value2022}{" "} */}
                  {value2022.slice(0, 50)} {value2022?.length > 50 && "..."}
                </div>
              </OverlayTrigger>
            ) : (
              <div className=" text-gray p-2 bgFor2024">
                {formatNumber(value2022.toString())}
              </div>
            )
          ) : (
            <div className="  text-gray p-2 bgFor2024">--</div>
          );
        },

        size: 200,

        isSearchable: true,
        sort: {
          value: (value) => value.kpiShortname,
        },
      },
      {
        id: "2021",
        title: intl.formatMessage({ id: "2021" }),
        render: function (item, items, index, isLoading) {
          if (isLoading) return <span>--</span>;

          const value2021 = item?.value?.["2021"];
          return value2021 !== null && value2021 !== undefined ? (
            typeof value2021 === "string" && isNaN(Number(value2021)) ? (
              <OverlayTrigger
                placement="top"
                overlay={<Tooltip id="tooltip-bottom">{value2021}</Tooltip>}
              >
                <div className="mx-3 py-2" style={{ maxWidth: "180px" }}>
                  {/* {value2021}{" "} */}
                  {value2021?.slice(0, 50)} {value2021?.length > 50 && "..."}
                </div>
              </OverlayTrigger>
            ) : (
              <div className=" text-gray p-2 bgFor2024">
                {formatNumber(value2021.toString())}
              </div>
            )
          ) : (
            <div className="  text-gray p-2 bgFor2024">--</div>
          );
        },

        size: 200,

        isSearchable: true,
        sort: {
          value: (value) => value.kpiShortname,
        },
      },
    ];
  }, [intl]);

  const tableProps1: any = useMemo(() => {
    return {
      items: sortedDataAllMetrics,
      // items: filterdDataTab3 || [],
      // items: commonDataAllkpis || [],
      columnConfig,
      // isLoading: isLoading,
      // isError: isError,
      isSelectable: false,
      // messages: {
      //   error: <FormattedMessage id="ERROR IN LOADING LIST" />,
      //   empty: <FormattedMessage id="NO LIST AVAILABLE" />,
      // },
      messages: {
        error: (
          <>
            <h3> {intl.formatMessage({ id: "No Records Found " })}</h3>
            <p>
              {intl.formatMessage({ id: "Please Add Records To Display Here" })}
            </p>{" "}
          </>
        ),
        empty: (
          <>
            <h3> {intl.formatMessage({ id: "No Records Found " })}</h3>
            <p>
              {intl.formatMessage({ id: "Please Add Records To Display Here" })}
            </p>{" "}
          </>
        ),
      },
      isSearchFilter: false,
      Pagination: true,
    };
  }, [columnConfig, intl, sortedDataAllMetrics]);

  if (isPending)
    return (
      <div
        style={{
          color: "white",
          marginTop: "150px",
          fontSize: "18px",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          alignContent: "center",
          marginBottom: "100px",
        }}
      >
        Loading....
      </div>
    );

  const clickedRed = () => {
    setColorSelectState("red");
  };

  const clickedGreen = () => {
    setColorSelectState("green");
  };

  const clickedAll = () => {
    setColorSelectState("");
  };

  const clickedYellow = () => {
    setColorSelectState("yellow");
    // toast.success("Data will Come Soon");
  };
  const handleCancelCreateMetrics = (value) => {
    refetchKpisData();
    setCreateMetrics(value);
  };

  // EXPERT  all kpi data ---

  const onExport = async () => {
    setIsloader(true);
    const payload = {
      jobName: "exportKnowledgeHubJob",
      tenantId: currentUser?.tenantId,
      templateId: 1,
      fileType: "json",
    };
    let CallData: any = await exportCalculator.mutateAsync(payload);

    // let ObjectValue = CallData.map((ele) => {
    //   const jsonString = ele.metaData;
    //   const jsonObject = jsonString && JSON.parse(jsonString);
    //   const formattedText = jsonObject && JSON.stringify(jsonObject);
    //   console.log()
    //   return { ...ele, metaData: formattedText ? formattedText : "" };
    // });
    // let formDesginData = CallData.map(filterObject);
    try {
      const formattedDate = formatDate(new Date());
      const csv = await Papa.unparse(CallData);

      var csvData = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      var csvURL = window.URL.createObjectURL(csvData);

      var testLink = document.createElement("a");

      testLink.href = csvURL;
      testLink.setAttribute("test", "test.csv");
      testLink.download = "KnowledgeHub_" + formattedDate + ".csv";

      testLink.click();
      setIsloader(false);
      toast.success(intl.formatMessage({ id: "Data Exported Successfully" }));
    } catch (error) {
      setIsloader(false);
      toast.error(intl.formatMessage({ id: "unable to download data" }));
    }
  };

  //autoFill APi
  console.log(matrixwithnodata);
  // const autofilAnswer = async () => {
  //   setIsloader(true);
  //   const surveyJSFormatQuestion = FormatQuestionForServeyJs(
  //     matrixwithnodata,
  //     "SOC PreScope Datasheet Orig (2) 1.xlsx"
  //   );

  //   const aiResponseAUtoFill: any = await axios.post(
  //     // `${import.meta.env.REACT_APP_API_URL}/ai/ai-services/copilot_svc`,
  //     `${import.meta.env.REACT_APP_API_URL}/components/api/tenantCeibaKpi/getAutofilledData?tenantId=${currentUser?.tenantId}`,
  //     surveyJSFormatQuestion,

  //   )

  //   // here i will call update api
  //   if (aiResponseAUtoFill) {

  //     const updateLastYearValue = (data, updates) => {
  //       return data.map(item => {
  //         const kpiId = item.kpiId;
  //         if (updates.hasOwnProperty(kpiId)) {
  //           const newValue = updates[kpiId];
  //           // Check if the new value is not null or empty string

  //           // Dynamically find the last year in the value object
  //           const years = Object.keys(item.value).sort((a: string, b: string) => parseInt(b) - parseInt(a)); // Sort years in descending order
  //           const lastYear = years[0]; // Get the last year
  //           item.value[lastYear] = newValue; // Update the last year's value

  //         }
  //         return item;
  //       });
  //     };

  //     // Call the function to update the data
  //     const updatedData = updateLastYearValue(matrixwithnodata, aiResponseAUtoFill.data);

  //     console.log(updatedData);
  //   if(updatedData.length>0){
  //     await UpdateKpiData({
  //       data: updatedData,
  //       tenantId: currentUser?.tenantId,
  //       requestId: metricsInfo?.requestId ?? searchParams.get("request") ?? "",
  //     });

  //     setIsloader(false);
  //   }

  //   }

  // }

  const autofilAnswer = async () => {
    setIsloader(true); // Start loader

    try {
      // Format questions for SurveyJS
      const surveyJSFormatQuestion = FormatQuestionForServeyJs(
        matrixwithnodata,
        "SOC PreScope Datasheet Orig (2) 1.xlsx",
      );

      // Call API to get autofilled data
      const aiResponseAUtoFill = await axios.post(
        `${import.meta.env.REACT_APP_API_URL}/components/api/tenantCeibaKpi/getAutofilledData?tenantId=${metricsInfo?.id}`,
        surveyJSFormatQuestion,
      );

      // If API response is successful, proceed to update data
      if (aiResponseAUtoFill) {
        // Function to update the last year's value dynamically
        const updateLastYearValue = (data, updates) => {
          return data.map((item) => {
            const kpiId = item.kpiId;
            if (updates.hasOwnProperty(kpiId)) {
              const newValue = updates[kpiId];
              // Check if the new value is not null or empty string
              if (newValue !== null && newValue !== "") {
                // Dynamically find the last year in the value object
                const years = Object.keys(item.value).sort(
                  (a: string, b: string) => parseInt(b) - parseInt(a),
                ); // Sort years in descending order
                const lastYear = years[0]; // Get the last year
                item.value[lastYear] = newValue; // Update the last year's value
              }
            }
            return item;
          });
        };

        // Call the function to update the data
        const updatedData = updateLastYearValue(
          matrixwithnodata,
          aiResponseAUtoFill.data,
        );

        console.log(updatedData);

        // If updatedData has items, call the update API
        if (updatedData.length > 0) {
          await UpdateKpiData({
            data: updatedData,
            tenantId: currentUser?.tenantId,
            requestId:
              metricsInfo?.requestId ?? searchParams.get("request") ?? "",
          });

          // Show success toast message
          toast.success(
            intl.formatMessage({ id: "Data updated successfully!" }),
          );
        }
      }
    } catch (error) {
      // Handle errors and show error toast message
      console.error("Error in autofilAnswer:", error);
      toast.error(
        intl.formatMessage({ id: "Something went wrong. Please try again." }),
      );
    } finally {
      // Stop loader in both success and error cases
      setIsloader(false);
    }
  };
  async function exportCallApi() {
    const parameters2 = `{'tenantId':['${currentUser?.tenantId}']}`;
    setIsloader(true);
    const payload = {
      // ReportId: "ae62aedf-4756-40c4-9f18-034abdf298d6",
      ServerPath: `Sample Reports/Supplier Sustainability Report`,
      ExportType: "Pdf",
      FilterParameters: parameters2,
    };
    try {
      const resp = await exportReports(payload);
      if (resp?.data) {
        downloadFile(resp?.data?.FileContent, metricsInfo?.displayName, `.Pdf`);
      }
      setIsloader(false);

      toast.success(
        intl.formatMessage({ id: `Reports Downloaded successfully` }),
      );
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      setIsloader(false);
      toast.error(
        intl.formatMessage({ id: "Something went wrong: " }) + error.message,
      );
    }
  }

  return (
    <>
      <div className="fs-6 tabs border-0 d-flex align-items mt-6  justify-content-between mx-0 flex-reverse">
        <div className="d-flex justify-content-left align-items-center">
          {!createMetrics && (
            <div
              className="rounded  d-flex justify-content-left align-items-center border bg-light-gray mx-1 border-secondary "
              style={{ minWidth: "200px", borderColor: "gray" }}
            >
              <IoMdSearch
                size={30}
                className="fs-1 px-1 text-center bg-white mt-1 "
              />
              <input
                placeholder={intl.formatMessage({ id: "Search" })}
                // style={{ width: "250px" }}

                className="form-control border-0 shadow-none p-2"
                value={globalSearchItem}
                onChange={(e) => {
                  setGlobalSearchItem(e.target.value);
                }}
              />
            </div>
          )}
          {globalSearchItem.length > 0 && (
            <>
              <IoIosCloseCircle
                onClick={() => closeItem()}
                style={{ cursor: "pointer", width: "30px" }}
                className="fs-1 px-1 text-dark bg-white mt-1"
              />
            </>
          )}
        </div>
        <div className="d-flex flex-end align-items-center w-50 mb-0">
          {/* Group for Status and Color Pills */}
          {allResponse && !createMetrics && (
            <>
              {/* <OverlayTrigger
                placement="bottom"
                overlay={
                  <Tooltip id="NotificationListImportTooltip">
                    {intl.formatMessage({ id: "IMPORT" })}
                  </Tooltip>
                }
              >
                <div
                //  className="global-button import-export-button-drop import-export-button"
                >
                  <CiImport
                    // onClick={() => {
                    //   navigate("/setup/import-export/process?type=import", {
                    //     state: {
                    //       resource: "Knowledge Hub",
                    //       resourceId: 22,
                    //       service: "Knowledge-Hub",
                    //       type: "KnowledgeHub",
                    //       sampleFile: "KnowledgeHub",
                    //     },
                    //   });
                    // }}

                    size={40}
                    className="text-primary mx-1"
                    style={{ fontSize: 30, cursor: "pointer" }}
                  />
                </div>
              </OverlayTrigger> */}
              <div
                className="d-flex align-items-center p-1 mx-1 px-3 border border-dark gap-2 cursor-pointer"
                style={{ borderRadius: "3px" }}
                onClick={() => setShowModal(true)}
              >
                <img src={importIcon} alt="" height={23} />
                <p className="m-0 text-dark  py-2 px-2 ">
                  {intl.formatMessage({ id: "IMPORT" })}
                </p>
              </div>

              <div
                style={{ display: "inline-block" }}
                //  onMouseEnter={handleMouseEnterExport}
                //  onMouseLeave={handleMouseLeaveExport}
              >
                {/* <OverlayTrigger
                  placement="bottom"
                  overlay={
                    <Tooltip id="projectTrackerExportTooltip">
                      {intl.formatMessage({ id: "Export" })}
                    </Tooltip>
                  }
                >
                  <div onClick={onExport}>
                    <CiExport
                      size={40}
                      className="text-primary mx-1"
                      style={{ fontSize: 30, cursor: "pointer" }}
                    />
                  </div>
                </OverlayTrigger> */}
                <div
                  onClick={onExport}
                  className="d-flex align-items-center p-1 mx-1 px-3 border border-dark gap-2 cursor-pointer"
                  style={{ borderRadius: "4px" }}
                >
                  <img src={exportIcon} alt="" height={23} />
                  <p className="m-0 text-dark  py-2 px-2 ">
                    {intl.formatMessage({ id: "EXPORT" })}
                  </p>
                </div>
              </div>
            </>
          )}

          {!createMetrics && (
            <div className="d-flex flex-column align-items-center">
              {/* Status Section */}
              <div
                className="w-100 bg-light-secondary rounded mt-0 mb-0 px-3"
                // style={{ padding: "10 px" }}
              >
                {/* <ProgressEmissionBar
                  commonDataAllkpis={commonDataAllkpis}
                  answerValue={answerValue}
                  title="Status"
                  value={percentage ? percentage : 0}
                  color="#4CAF50"
                  className="w-100"
                /> */}
                <div className="d-flex fw-bold justify-content-between gap-1">
                  <p className={clsx("mb-0 py-2 fs-5")}>
                    {intl.formatMessage({ id: "Status" })}
                  </p>
                  {commonDataAllkpis && (
                    <p className={clsx("mb-0 py-2 fs-5")}>
                      {filteredData?.length ?? 0}/
                      {commonDataAllkpis?.length ?? 0}
                    </p>
                  )}
                </div>
                {allResponse && (
                  <div className="d-flex gap-3 mb-2">
                    <div
                      style={{
                        cursor: "pointer",
                        width: "60px",
                        height: "10px",
                        borderRadius: "10px",
                      }}
                      onClick={() => clickedGreen()}
                      className="bg-success"
                    ></div>
                    <div
                      style={{
                        cursor: "pointer",
                        width: "60px",
                        height: "10px",
                        borderRadius: "10px",
                      }}
                      onClick={() => clickedYellow()}
                      className="bg-warning"
                    ></div>
                    <div
                      style={{
                        cursor: "pointer",
                        width: "60px",
                        height: "10px",
                        borderRadius: "10px",
                      }}
                      onClick={() => clickedRed()}
                      className="bg-danger"
                    ></div>
                  </div>
                )}

                {selectedName === "Key Metrics" && (
                  <div className="d-flex gap-3 mb-2">
                    <div
                      style={{
                        cursor: "pointer",
                        width: "60px",
                        height: "10px",
                        borderRadius: "10px",
                      }}
                      onClick={() => clickedGreen()}
                      className="bg-success"
                    ></div>
                    <div
                      style={{
                        cursor: "pointer",
                        width: "60px",
                        height: "10px",
                        borderRadius: "10px",
                      }}
                      onClick={() => clickedYellow()}
                      className="bg-warning"
                    ></div>
                    <div
                      style={{
                        cursor: "pointer",
                        width: "60px",
                        height: "10px",
                        borderRadius: "10px",
                      }}
                      onClick={() => clickedRed()}
                      className="bg-danger"
                    ></div>
                  </div>
                )}
                {selectedName === "Metrics with data" &&
                  window.location.hash === "#/tenant/suppliers" && (
                    <div className="d-flex gap-3 mb-2">
                      <div
                        style={{
                          cursor: "pointer",
                          width: "60px",
                          height: "10px",
                          borderRadius: "10px",
                        }}
                        onClick={() => clickedGreen()}
                        className="bg-success"
                      ></div>
                      <div
                        style={{
                          cursor: "pointer",
                          width: "60px",
                          height: "10px",
                          borderRadius: "10px",
                        }}
                        onClick={() => clickedYellow()}
                        className="bg-warning"
                      ></div>
                      <div
                        style={{
                          cursor: "pointer",
                          width: "60px",
                          height: "10px",
                          borderRadius: "10px",
                        }}
                        onClick={() => clickedRed()}
                        className="bg-danger"
                      ></div>
                    </div>
                  )}
                {selectedName === "All Metrics" &&
                  window.location.hash === "#/tenant/suppliers" && (
                    <div className="d-flex gap-3 mb-2">
                      <div
                        style={{
                          cursor: "pointer",
                          width: "60px",
                          height: "10px",
                          borderRadius: "10px",
                        }}
                        onClick={() => clickedGreen()}
                        className="bg-success"
                      ></div>
                      <div
                        style={{
                          cursor: "pointer",
                          width: "60px",
                          height: "10px",
                          borderRadius: "10px",
                        }}
                        onClick={() => clickedYellow()}
                        className="bg-warning"
                      ></div>
                      <div
                        style={{
                          cursor: "pointer",
                          width: "60px",
                          height: "10px",
                          borderRadius: "10px",
                        }}
                        onClick={() => clickedRed()}
                        className="bg-danger"
                      ></div>
                    </div>
                  )}
              </div>
            </div>
          )}
          {/* {!allResponse && !createMetrics && (
            <>
              <IoFunnel className="me-2 fs-3 text-gray" />
              <select
                style={{ cursor: "pointer", maxWidth: "35%" }}
                value={selectedName}
                onChange={handleChange}
                className="form-select mb-0 border-gray "
              >
                <option value="Metrics with data">Responses with data</option>
                <option value="Key Metrics">Key Responses</option>
                <option value="All Metrics">All Responses</option>
              </select>
            </>
          )} */}

          {!allResponse && (
            <OverlayTrigger
              placement="top"
              overlay={
                <Tooltip id="tooltip-bottom">
                  {intl.formatMessage({ id: "AI_AGENT" })}
                </Tooltip>
              }
            >
              <div className="text-truncate mx-2" onClick={autofilAnswer}>
                <img
                  src={Icon1}
                  alt=""
                  height={38}
                  width={45}
                  style={{ cursor: "pointer" }}
                />
              </div>
            </OverlayTrigger>
          )}

          {(!allResponse ||
            page ||
            window.location.hash !== "#/tenant/suppliers") && (
            <div>
              <div
                className="global-button add-button mx-2 text-white"
                style={{ margin: 0 }}
                onClick={() => setCreateMetrics(true)}
              >
                {/* <img
                    src={CreateIconsWhite}
                    alt="Create Icon"
                    className="mx-3"
                  /> */}
                <h5 className="m-0 text-white text-capitalize d-flex flex-wrap">
                  + {intl.formatMessage({ id: "Add new metric" })}
                </h5>
              </div>
            </div>
          )}
          {currentUser?.userType === "Supplier" && !page && (
            <Dropdown>
              <Dropdown.Toggle
                variant="success"
                className="btn btn-success btn-md px-4"
                id="dropdown-basic"
                style={{ fontSize: "14px" }}
              >
                {intl.formatMessage({ id: "EXPORT" })}
              </Dropdown.Toggle>
              <Dropdown.Menu>
                <Dropdown.Item onClick={exportCallApi} eventKey="PDF">
                  {intl.formatMessage({ id: "PDF" })}
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          )}
        </div>
      </div>

      {createMetrics && window.location.hash !== "#/tenant/suppliers" && (
        <div className="d-flex gap-3 align-items-center justify-content-start">
          <div
            className="d-flex align-items-center justify-content-center"
            style={{
              cursor: "pointer",
              backgroundColor: "#EBEBEB",
              borderRadius: "50%",
              width: "30px",
              height: "30px",
              marginBottom: "4px",
            }}
            onClick={() => navigate(-1)}
          >
            <IoMdArrowRoundBack
              className="fs-1 mt-1"
              style={{
                fontSize: "1.5rem",
                color: "#59636E",
              }}
            />
          </div>
          <h2 className="">
            {intl.formatMessage({ id: "Create New Metric" })}
          </h2>
        </div>
      )}
      <hr className="mt-0" />

      {createMetrics && (
        <CreateKpiMetrics
          setCreate={handleCancelCreateMetrics}
          create={createMetrics}
          metricsInfo={metricsInfo}
        />
      )}
      {!createMetrics && (
        <div className="tab-content" style={{ marginTop: "-30px" }}>
          {selectedName === "Metrics with data" && allResponse && (
            <>
              <GetAllTable
                showModal={showModal}
                setShowModal={setShowModal}
                metricsWithData={filteredData}
                showingKpiRecomendation={showingKpiRecomendation}
                refetchKpisData={refetchKpisData}
                metricsInfo={metricsInfo}
                selectedName={selectedName}
                colorSelectState={colorSelectState}
              />
            </>
          )}

          {selectedName === "Metrics with data" && !allResponse && (
            <>
              <NewTable
                metricsWithData={metricsWithData}
                showingKpiRecomendation={showingKpiRecomendation}
                refetchKpisData={refetchKpisData}
                metricsInfo={metricsInfo}
                selectedName={selectedName}
                colorSelectState={colorSelectState}
              />
            </>
          )}

          {selectedName === "Key Metrics" && (
            <>
              <NewTable
                metricsWithData={filteredData}
                showingKpiRecomendation={showingKpiRecomendation}
                refetchKpisData={refetchKpisData}
                metricsInfo={metricsInfo}
                selectedName={selectedName}
                colorSelectState={colorSelectState}
              />
            </>
          )}

          {selectedName === "All Metrics" && (
            <TableGridComponent {...tableProps1} Pagination={true} />
          )}
        </div>
      )}
    </>
  );
};

export default SustainabilitTables;
