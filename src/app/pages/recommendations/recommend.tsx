import { FormattedMessage, useIntl } from "react-intl";
import "./recommend.css";
import {
  IoMdArrowDropdown,
  IoMdArrowDropright,
  IoIosArrowBack,
  IoIosArrowForward,
  IoMdArrowDropup,
} from "react-icons/io";
import RecommandationForm from "./recommenForm";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { featchKpiQuestion, featchKpirecommend } from "./api";
import { AuthModel, getAuth, useAuth } from "@/app/modules/auth";
import { useKpiTableData } from "@/app/modules/apps/suppliers/api";
import { CustomTablePagination } from "@/app/components/TableGrid/customTablePagination";
import Loaders from "@/app/components/loader/Loaders";

export default function Recommendation({
  metricsInfo,
  metrisDataForRecommondations,
  globalSearchItem,
  dataKpi,
  selectedName,
  matrics,
}: {
  selectedName?: any;
  dataKpi?: any;
  globalSearchItem?: any;
  matrics?: string;
  metricsInfo?: any;
  metrisDataForRecommondations?: any;
}) {
  const auth: AuthModel | undefined = getAuth();
  const { currentUser, setIsloader } = useAuth();
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [openItem, setOpenItem] = useState<number>(
    metrisDataForRecommondations?.kpiId
      ? metrisDataForRecommondations.kpiId
      : 0,
  );
  const [show, setShow] = useState(
    metrisDataForRecommondations?.kpiId ? true : false,
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [sortDirection, setSortDirection] = useState<true | false>(false);
  const itemsPerPage = 10;
  const intl = useIntl();

  const filterKPIData = useMemo(() => {
    let data;
    switch (selectedName) {
      case "Metrics with data":
        data = dataKpi?.kpis?.filter((item) => {
          return item?.isKeyMetrics === true && item.value["2023"] !== null;
        });
        break;
      case "Key Metrics":
        data = dataKpi?.kpis?.filter((item) => item?.isKeyMetrics === true);
        break;
      default:
        data = dataKpi?.kpis;
    }
    return data;
  }, [selectedName, dataKpi]);

  const {
    data: listData1,
    isLoading: dataloading,
    refetch: refetchTitleData,
  } = useQuery({
    queryKey: ["fetch-kpi-question"],
    queryFn: () =>
      featchKpiQuestion([
        metricsInfo?.id ? metricsInfo?.id : auth?.tenantId,
        sortDirection,
      ]),
    refetchOnWindowFocus: false,
  });

  if (dataloading) {
    setIsloader(true);
  } else {
    setIsloader(false);
  }

  const {
    data: getAllRecomendation,
    isLoading: recommendationLoader,
    refetch: refetchallRecomend,
  } = useQuery({
    queryKey: ["fetch-all-recommend"],
    queryFn: () =>
      featchKpirecommend(metricsInfo?.id ? metricsInfo?.id : auth?.tenantId),
    refetchOnWindowFocus: false,
  });

  if (recommendationLoader) {
    setIsloader(true);
  } else {
    setIsloader(false);
  }

  const getHeader = useCallback(
    (i) => {
      const arrayList = getAllRecomendation[i]?.map((ele) => ele?.header);
      return arrayList;
    },
    [getAllRecomendation],
  );

  let kpiNameList: any = [];
  filterKPIData?.map((item: any) => kpiNameList?.push(item?.kpiShortname));

  let kpiQuestion: any = listData1?.filter((item: any) => {
    if (kpiNameList.includes(item.kpiShortName)) {
      return item;
    }
  });

  useEffect(() => {
    refetchTitleData();
  }, [sortDirection, refetchTitleData]);

  const [kpiTitles, setKpiTitles] = useState<{ [key: number]: string[] }>({});

  function checkdata(item) {
    return item.kpiShortName === metrisDataForRecommondations?.kpiShortname;
  }

  const kpiData = metrisDataForRecommondations?.kpiShortname
    ? kpiQuestion?.filter(checkdata)
    : matrics === "matricsValue"
      ? kpiQuestion
      : listData1;

  const totalPages = Math.ceil((kpiData?.length || 0) / itemsPerPage);
  const currentData = kpiData?.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage,
  );

  const openForm = (item) => {
    setShow(false);
    setOpenItem(item);
    setTimeout(() => {
      setShow(true);
    }, 10);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleSort = () => {
    const newDirection = sortDirection === false ? true : false;
    setSortDirection(newDirection);
  };

  // Pagination logic to show 10 pages at a time
  const [pageGroupStart, setPageGroupStart] = useState(1);

  const getPageNumbers = () => {
    const startPage = pageGroupStart;
    const endPage = Math.min(startPage + 9, totalPages); // Show 10 pages at a time
    return Array.from(
      { length: endPage - startPage + 1 },
      (_, i) => startPage + i,
    );
  };

  const handleNextGroup = () => {
    const newStart = pageGroupStart + 10;
    if (newStart <= totalPages) {
      setPageGroupStart(newStart);
      setCurrentPage(newStart); // Set current page to the first page of the new group
    }
  };

  const handlePrevGroup = () => {
    const newStart = pageGroupStart - 10;
    if (newStart >= 1) {
      setPageGroupStart(newStart);
      setCurrentPage(newStart); // Set current page to the first page of the new group
    }
  };

  return (
    <>
      <div className="row">
        <div className="row">
          <div className="col-3 text-end"></div>
        </div>

        <div className="row">
          <div className="d-flex flex-column">
            <div className="d-flex justify-content-center align-items-center pt-5">
              <table className="table table-hover">
                <thead className="fs-6 fw-bold">
                  <tr className="headerstyle">
                    <th className="headfirst">
                      <div className="px-10 headitam">
                        {intl.formatMessage({ id: "METRICS" })}
                      </div>
                    </th>
                    <th className="">
                      <div
                        className="text-start headitam px-2"
                        onClick={handleSort}
                      >
                        {intl.formatMessage({ id: "MENU.RECOMMENDATIONS" })}
                        {sortDirection === false ? (
                          <IoMdArrowDropup className="ms-2 fs-2" />
                        ) : sortDirection === true ? (
                          <IoMdArrowDropdown className="ms-2 fs-2" />
                        ) : null}
                      </div>
                    </th>
                    <th className="headlast">
                      <div className="text-center headitam">
                        {intl.formatMessage({ id: "Action" })}
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {dataloading ? (
                    <Loaders />
                  ) : (
                    <>
                      {currentData?.map((item, index) => (
                        <tr
                          key={index}
                          className="text-black fw-normal"
                          style={{ fontSize: "11.05px" }}
                        >
                          <td colSpan={3}>
                            <div className="d-flex">
                              <div className="fs-6 px-10 text-start headfirst">
                                {item?.kpiName}
                              </div>
                              <span
                                className="fs-6 px-10 text-start"
                                style={{ width: "60%" }}
                              >
                                {kpiTitles[item?.kpiId]?.length >= 0
                                  ? kpiTitles[item?.kpiId]?.join(", ")
                                  : getHeader(item?.kpiId)?.join(", ")}
                              </span>
                              <div className="">
                                <div className="Openicon">
                                  {openItem !== item?.kpiId ? (
                                    <span onClick={() => openForm(item?.kpiId)}>
                                      <IoMdArrowDropright
                                        className="text-primary"
                                        style={{ fontSize: "1.6vw" }}
                                      />
                                    </span>
                                  ) : (
                                    <div onClick={() => openForm(0)}>
                                      <IoMdArrowDropdown
                                        className="text-primary"
                                        style={{ fontSize: "1.6vw" }}
                                      />
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                            {openItem === item?.kpiId && (
                              <div
                                className={`forms-container start ${show ? "end" : ""}`}
                              >
                                <RecommandationForm
                                  metricsInfo={metricsInfo}
                                  setKpiTitles={setKpiTitles}
                                  kpiTitles={kpiTitles}
                                  keyId={item?.kpiId}
                                  tenentId={auth?.tenantId ?? 0}
                                  recomendItem={item}
                                />
                              </div>
                            )}
                          </td>
                          <td></td>
                          <td></td>
                        </tr>
                      ))}
                    </>
                  )}
                </tbody>
              </table>
            </div>
            {currentData?.length === 0 && (
              <div className="d-flex justify-content-center flex-column align-items-center m-5">
                <h2>{intl.formatMessage({ id: "No Records Found" })}</h2>
                <p>
                  {intl.formatMessage({
                    id: "Please Add Records To Display Here",
                  })}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Pagination Controls */}

        <CustomTablePagination
          currentPage={currentPage}
          totalItems={kpiData?.length || 0}
          itemsPerPage={rowsPerPage}
          onPageChange={(page) => setCurrentPage(page)}
          onItemsPerPageChange={(size) => {
            setRowsPerPage(size);
            setCurrentPage(1);
          }}
        />
      </div>
    </>
  );
}
