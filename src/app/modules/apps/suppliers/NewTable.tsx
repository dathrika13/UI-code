import { useEffect, useState } from "react";
import Icon1 from "../../../../../public/ai agent2.png";
import Icon2 from "../../../../../public/Save Button.png";
import Icon12 from "../../../../../public/Gery Button.png";
import Icon3 from "../../../../../public/Shield grey background.svg";
import IconEdited from "../../../../../public/SVG Edited.png";
import { Modal, OverlayTrigger, Tooltip } from "react-bootstrap";
import { UpdtateKpiRowApiCall, useSaveConfidenceScore } from "./api";
import toast from "react-hot-toast";
import { HiLightBulb } from "react-icons/hi";
import "./suppliers.css";
import { IoIosArrowForward, IoMdInformationCircle } from "react-icons/io";
import { IoAddCircleOutline, IoChevronBackSharp } from "react-icons/io5";
import attachmentLogo from "../../../../../public/file attachments-02.svg";
import { MdCancelPresentation, MdModeEditOutline } from "react-icons/md";
import ReactQuill from "react-quill";
import loaderIcon from "/loader.gif";
import "react-quill/dist/quill.snow.css";
import {
  useCreateMetric,
  useUpdateMetric,
} from "@/app/pages/kpi-metrics/apis/api";
import { FormattedMessage, useIntl } from "react-intl";
import { BsStars } from "react-icons/bs";
import {
  FaChevronDown,
  FaRegThumbsDown,
  FaRegThumbsUp,
  FaRegCommentAlt,
  FaEdit,
  FaAngleDoubleRight,
  FaAngleRight,
  FaAngleLeft,
  FaAngleDoubleLeft,
} from "react-icons/fa";
import { useSearchParams } from "react-router-dom";
import { GiCancel } from "react-icons/gi";
import { updateKpiDetails } from "./utils";
import { useAuth } from "../../auth";
import CreateKpiMetrics from "../../../pages/kpi-metrics/component/CreateKpiMetrics";
import { FormatQuestionForServeyJs } from "@/app/pages/my-request/helper";
import axios from "axios";
import Loaders from "@/app/components/loader/Loaders";
import { RiCloseFill } from "react-icons/ri";
import { CiEdit } from "react-icons/ci";
import { AiOutlineCloseCircle } from "react-icons/ai";
import clsx from "clsx";
import { AttachDacument } from "./attachDacument";
import CommentsComponent from "@/app/pages/recommendations/CommentsComponent";
import { CustomTablePagination } from "@/app/components/TableGrid/customTablePagination";

const NewTable = ({
  metricsWithData,
  showingKpiRecomendation,
  refetchKpisData,
  metricsInfo,
  selectedName,
  colorSelectState,
}: {
  metricsWithData?: any;
  showingKpiRecomendation?: any;
  refetchKpisData?: any;
  metricsInfo?: any;
  selectedName?: any;
  colorSelectState?: string;
}) => {
  const [editableRow, setEditableRow] = useState<number | null>(null);
  const [editedData, setEditedData] = useState(metricsWithData);
  const [metricData, setMetricData] = useState<any>(null);
  const [metricDataAiView, setMetricDataAiView] = useState<boolean>(false);
  const { currentUser, setIsloader } = useAuth();
  const [loadingState, setLoadingState] = useState(false);
  const intl = useIntl();
  const [currentPage, setCurrentPage] = useState(1);
  const { mutateAsync: UpdateKpiData } = UpdtateKpiRowApiCall();
  const { mutateAsync: updateMetric } = useUpdateMetric();
  const { mutateAsync: updateConfidenceScore } = useSaveConfidenceScore();
  const [searchParams, setSearchParams] = useSearchParams();
  const [addTag, setAddTag] = useState<boolean>(false);
  const [tagName, setTagName] = useState("");
  const [requestId, setRequestId] = useState<number>();
  const [tagData, setTagData] = useState<any>(null);
  const [OpenComment, setOpenCommnet] = useState(false);
  const [openid, setOpenid] = useState();
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [editMetrics, setEditMetrics] = useState<{
    relativeIndex: number | null;
    absoluteIndex: number | null;
  } | null>(null);
  const [metricsProps, setMetricsProps] = useState<KpiDetails>();
  const [textareaValue, setTextareaValue] = useState<any>();
  const [showModal, setShowModal] = useState(false);
  const [addAttachment, setAddAttachment] = useState(false);
  const addAttach = () => {
    setAddAttachment(true);
    setShowModal(true);
  };

  const handleTextareaChange = (content: any) => {
    setTextareaValue(content);
  };

  const AiAutofill = async (metricData) => {
    console.log(metricData, "metric");
    setLoadingState(true);
    const surveyJSFormatQuestion = FormatQuestionForServeyJs(
      [metricData],
      "SOC PreScope Datasheet Orig (2) 1.xlsx",
    );
    const aiResponseAUtoFill = await axios.post(
      `${import.meta.env.REACT_APP_API_URL}/components/api/tenantCeibaKpi/getAutofilledData?tenantId=${metricsInfo?.id}`,
      surveyJSFormatQuestion,
    );
    setLoadingState(false);
    const values = Object.values(aiResponseAUtoFill.data);
    setTextareaValue((prev) => {
      if (
        (values?.length > 0 && values[0] !== prev) ||
        values[0] === 0 ||
        Boolean(values[0])
      ) {
        return values[0];
      } else {
        return prev;
      }
    });
  };

  console.log(searchParams.size);
  const UpdateMatrix = async (metricData) => {
    try {
      metricData.value[
        Object.keys(metricData.value).sort(
          (a, b) => parseInt(b) - parseInt(a),
        )[0]
      ] = textareaValue;

      await UpdateKpiData({
        data: [metricData],
        tenantId: metricsInfo?.id,
        requestId: metricsInfo.requestId ?? searchParams.get("request") ?? "",
      });

      toast.success(intl.formatMessage({ id: "UPDATE_SUCCESSFUL" }));
      setIsloader(false);
    } catch (error) {
      setIsloader(false);
      toast.error(intl.formatMessage({ id: "UPDATE_ERROR_OCCURRED" }));
      console.error("An error occurred while updating the matrix:", error);
    }
    setMetricDataAiView(false);
  };

  const getDynamicYearValue = (item: any) => {
    if (item?.value && typeof item.value === "object") {
      const yearWithValue = Object.keys(item.value)
        .sort((a, b) => parseInt(b) - parseInt(a))
        .find((year) => item.value[year] !== null && item.value[year] !== "");
      return yearWithValue ? item.value[yearWithValue] : "";
    }
    return "";
  };

  const onEditMetrics = (relativeIndex: number) => {
    const absoluteIndex = (currentPage - 1) * rowsPerPage + relativeIndex;
    setEditableRow(absoluteIndex);
  };
  const handleQuestionEdit = (relativeIndex: number, data: any) => {
    const absoluteIndex = (currentPage - 1) * rowsPerPage + relativeIndex;
    setEditMetrics({ relativeIndex, absoluteIndex });
    setMetricsProps(updateKpiDetails(data));
    setMetricData(data);
  };
  const saveAnswer = async (data: string) => {
    try {
      await UpdateKpiData({
        data: [
          {
            ...metricData,
            value: {
              ...metricData.value,
              2025: data,
            },
          },
        ],
        tenantId: currentUser?.tenantId,
        requestId: metricsInfo?.requestId ?? searchParams.get("request") ?? "",
      });
      await refetchKpisData();
    } catch (error) {
      console.log(error);
    } finally {
      setIsloader(false);
    }
    console.log(metricData, data, "dfdfdfdfdfdfd");
  };
  const handleCancelEditMetrics = (value) => {
    setEditMetrics(null);
    refetchKpisData();
  };

  useEffect(() => {
    setEditedData(metricsWithData);
  }, [metricsWithData]);

  const onSaveMetrics = async (relativeIndex: number) => {
    const absoluteIndex = (currentPage - 1) * rowsPerPage + relativeIndex;
    setEditableRow(null);

    await UpdateKpiData({
      data: [editedData[absoluteIndex]],
      tenantId: metricsInfo?.id,
      requestId: metricsInfo.requestId ?? searchParams.get("request") ?? "",
    });

    refetchKpisData();
    toast.success(intl.formatMessage({ id: "METRICS_DATA_UPDATED" }));
  };

  const handleInputChange = (
    relativeIndex: number,
    field: string,
    value: any,
  ) => {
    const absoluteIndex = (currentPage - 1) * rowsPerPage + relativeIndex;
    const updatedData = [...editedData];
    if (field === "value") {
      updatedData[absoluteIndex] = {
        ...updatedData[absoluteIndex],
        value: { ...updatedData[absoluteIndex].value, ...value },
      };
    } else {
      updatedData[absoluteIndex] = {
        ...updatedData[absoluteIndex],
        [field]: value,
      };
    }
    setEditedData(updatedData);
  };

  // Pagination logic
  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedData =
    selectedName === "Key Metrics"
      ? editedData?.slice(startIndex, startIndex + rowsPerPage)
      : editedData;

  const totalPages = Math.ceil(editedData?.length / rowsPerPage);

  const addTagsInKpiName = (i) => {
    setAddTag(true);
    setTagData(updateKpiDetails(i));
  };

  const saveTagsFromKpiName = async () => {
    const payload = {
      ...tagData,
      tags: tagData?.tags === null ? tagName : `${tagData.tags}, ${tagName}`,
    };
    try {
      await updateMetric(payload);
      await refetchKpisData();
      setAddTag(false);
      toast.success(intl.formatMessage({ id: "TAG_SUCCESSFULLY_ADDED" }));
    } catch (err) {
      console.log(err);
      setAddTag(false);
      toast.error(intl.formatMessage({ id: "SOMETHING_WENT_WRONG" }));
    }
  };

  const cancelTagsFromKpiName = () => {
    setAddTag(false);
  };

  const aiAgentMessage = (i) => {
    setTextareaValue(getDynamicYearValue(i));
    setMetricData(i);
    setMetricDataAiView(true);
  };
  const handleLikeDislike = async (
    responseId: number,
    confidenceScore: number,
  ) => {
    try {
      setIsloader(true);
      await updateConfidenceScore({ responseId, confidenceScore });
      await refetchKpisData();
    } catch (error) {
      toast.error((error as any)?.message);
      console.log(error);
    } finally {
      setIsloader(false);
    }
  };

  const commentBox = (item) => {
    setOpenCommnet(true);
    setOpenid(item.id);
  };

  return (
    <div
      className={`table-responsive px-6 p-0 py-0 ${selectedName !== "Key Metrics" ? "tableHeight" : "tableHeight2"}`}
    >
      <table
        id="insights_table"
        className="table align-middle gs-4 gy-4 fs-7 py-0"
      >
        <thead
          className="position-sticky top-0 bg-white my-0"
          style={{
            position: "sticky",
            top: 0,
            backgroundColor: "white",
            zIndex: 2,
            boxShadow: "0px 0.5px 0px rgba(176, 172, 172, 0.1)",
          }}
        >
          <tr className="text-start text-gray-800 fw-bolder text-uppercase gs-0 border-bottom border-grey-500">
            <th className="fs-6 col-lg-9 col-sm-7">
              {intl.formatMessage({ id: "REQUIREMENTS" })}
            </th>
            <th className="fs-6 col-lg-3 col-sm-5 mx-3 text-center">
              {intl.formatMessage({ id: "ACTIONS" })}
            </th>
          </tr>
        </thead>
        <tbody className="fw-normal pb-1">
          {editedData?.length !== 0 && (
            <>
              {paginatedData?.map((item, index) => {
                const absoluteIndex = startIndex + index;
                return (
                  <>
                    <tr
                      className={`py-5 rounded shadow-sm '
                        }`}
                      key={absoluteIndex}
                      style={{
                        backgroundColor: index % 2 === 0 ? "#d0d5dd2b" : "",
                      }}
                    >
                      <td className=" ">
                        <div className=" fs-6 pt-1 d-flex justify-content-between align-items-center">
                          <p
                            className=" fs-6 m-0 pb-1"
                            style={{
                              color: "#007bff",
                              cursor: `  ${searchParams.size < 3 && "pointer"}`,
                            }}
                          >
                            {" "}
                            {item?.name === null || item?.name === "" ? (
                              "--"
                            ) : (
                              <div className="d-flex gap-3">
                                <div
                                  className="d-flex gap-2"
                                  onClick={() =>
                                    searchParams.size < 3 &&
                                    showingKpiRecomendation(item)
                                  }
                                >
                                  <h6 className=" bg-light fs-6 mt-1">
                                    {intl.formatMessage({ id: "Q" })}:{" "}
                                  </h6>
                                  <p className=" ms-2">{item?.name}</p>
                                </div>
                                <div>
                                  {editMetrics?.relativeIndex !== index && (
                                    <OverlayTrigger
                                      placement="top"
                                      overlay={
                                        <Tooltip id="tooltip-bottom">
                                          {intl.formatMessage({
                                            id: "EDIT_METRICS",
                                          })}
                                        </Tooltip>
                                      }
                                    >
                                      <div className="text-truncate">
                                        <CiEdit
                                          size={18}
                                          onClick={() =>
                                            handleQuestionEdit(index, item)
                                          }
                                        />
                                      </div>
                                    </OverlayTrigger>
                                  )}
                                  {editMetrics &&
                                    editMetrics?.relativeIndex === index && (
                                      <OverlayTrigger
                                        placement="top"
                                        overlay={
                                          <Tooltip id="tooltip-bottom">
                                            {intl.formatMessage({
                                              id: "CANCEL",
                                            })}
                                          </Tooltip>
                                        }
                                      >
                                        <div className="text-truncate">
                                          <AiOutlineCloseCircle
                                            style={{
                                              cursor: "pointer",
                                            }}
                                            size={17}
                                            onClick={() => setEditMetrics(null)}
                                          />
                                        </div>
                                      </OverlayTrigger>
                                    )}
                                </div>
                              </div>
                            )}
                          </p>
                        </div>
                        <div>
                          <div
                            className="d-flex  "
                            style={{ cursor: "pointer" }}
                          >
                            <h6 className={`fs-6 `}>
                              {intl.formatMessage({ id: "A" })}:
                            </h6>
                            <div
                              className="ms-2  col-11"
                              onClick={() => onEditMetrics(index)}
                            >
                              {editableRow === absoluteIndex ? (
                                <ReactQuill
                                  className="border border-danger rounded w-100 mb-2 h-100"
                                  value={
                                    item?.value[metricsInfo?.year]
                                      ? item?.value[metricsInfo?.year]
                                      : item?.value[2025] || ""
                                  }
                                  onChange={(content) =>
                                    handleInputChange(index, "value", {
                                      [metricsInfo?.year
                                        ? metricsInfo?.year
                                        : 2025]: content,
                                    })
                                  }
                                  modules={{
                                    toolbar: [
                                      [{ font: [] }, { size: [] }],
                                      ["bold", "italic", "underline", "strike"],
                                      [{ color: [] }, { background: [] }],
                                      [{ script: "sub" }, { script: "super" }],
                                      [
                                        { header: 1 },
                                        { header: 2 },
                                        "blockquote",
                                        "code-block",
                                      ],
                                      [
                                        { list: "ordered" },
                                        { list: "bullet" },
                                        { indent: "-1" },
                                        { indent: "+1" },
                                      ],
                                      [{ align: [] }],
                                      ["link", "image", "video"],
                                      ["clean"],
                                    ],
                                  }}
                                  theme="snow"
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                      onSaveMetrics(index);
                                    }
                                  }}
                                />
                              ) : item?.value[metricsInfo?.year] ? (
                                <div
                                  dangerouslySetInnerHTML={{
                                    __html: item?.value[metricsInfo?.year],
                                  }}
                                  className="fw-normal"
                                />
                              ) : item?.value[2025] === null ||
                                item?.value[metricsInfo?.year] ? (
                                <div
                                  dangerouslySetInnerHTML={{
                                    __html: item?.value[metricsInfo?.year],
                                  }}
                                  className="fw-normal"
                                />
                              ) : item?.value[2025] === "" ? (
                                <div className="border border-danger py-6 mb-6 rounded ">
                                  {item?.value[metricsInfo?.year]}
                                </div>
                              ) : item?.value[metricsInfo?.year] ? (
                                <div
                                  dangerouslySetInnerHTML={{
                                    __html: item?.value[metricsInfo?.year],
                                  }}
                                  className="fw-normal"
                                />
                              ) : (
                                <div
                                  dangerouslySetInnerHTML={{
                                    __html: item?.value?.[2025] || "",
                                  }}
                                  className="fw-normal"
                                />
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="d-flex">
                          <h6 className="fs-6">
                            {intl.formatMessage({ id: "TAGS" })}:{" "}
                          </h6>
                          <div className="ms-2 d-flex flex-wrap gap-1">
                            {item?.tags?.split(",").map(
                              (tag, index) =>
                                tag && (
                                  <span
                                    key={index}
                                    className="badge bg-primary text-white fs-6"
                                  >
                                    {tag.trim()}{" "}
                                  </span>
                                ),
                            )}
                          </div>
                          <div className="ms-2 ">
                            {addTag && <></>}

                            {addTag ? (
                              tagData?.kpiId === item.kpiId && (
                                <>
                                  <input
                                    onChange={(e) => setTagName(e.target.value)}
                                    className="mx-1 rounded border border-secondary p-1 "
                                  />
                                  <button
                                    onClick={() => saveTagsFromKpiName()}
                                    className="bg-primary border-0 p-1 mx-1 text-white rounded"
                                  >
                                    {intl.formatMessage({ id: "SAVE" })}
                                  </button>
                                  <button
                                    onClick={() => cancelTagsFromKpiName()}
                                    className="bg-danger border-0 py-1 p-2 mx-0 text-white rounded"
                                  >
                                    <RiCloseFill />
                                  </button>
                                </>
                              )
                            ) : (
                              <h3
                                style={{
                                  cursor: "pointer",
                                  textAlign: "center",
                                }}
                                onClick={() => {
                                  addTagsInKpiName(item);
                                }}
                                className={`fs-6 text-center ${item?.tags ? "mt-1" : ""}`}
                              >
                                <IoAddCircleOutline />
                              </h3>
                            )}
                          </div>
                        </div>
                        {OpenComment && item.id === openid && (
                          <CommentsComponent setOpenCommnet={setOpenCommnet} />
                        )}
                      </td>
                      <td className=" fs-6 px-3 pt-0 d-flex justify-content-end align-items-center gap-1 table-hover">
                        {editableRow === absoluteIndex ? (
                          <>
                            <div>
                              <OverlayTrigger
                                placement="top"
                                overlay={
                                  <Tooltip id="tooltip-bottom">
                                    {intl.formatMessage({ id: "LIKE" })}
                                  </Tooltip>
                                }
                              >
                                <div className="text-truncate">
                                  <FaRegThumbsUp
                                    className={clsx("fs-5", {
                                      "text-primary":
                                        item?.confidenceScore === 100,
                                    })}
                                    style={{ cursor: "pointer" }}
                                    onClick={() =>
                                      handleLikeDislike(item?.responseId, 100)
                                    }
                                  />
                                </div>
                              </OverlayTrigger>

                              <OverlayTrigger
                                placement="top"
                                overlay={
                                  <Tooltip id="tooltip-bottom">
                                    {intl.formatMessage({ id: "REVIEW" })}
                                  </Tooltip>
                                }
                              >
                                <div className="text-truncate">
                                  <FaRegThumbsDown
                                    className={clsx("fs-5", {
                                      "text-danger":
                                        item?.confidenceScore === 0,
                                    })}
                                    style={{ cursor: "pointer" }}
                                    onClick={() =>
                                      handleLikeDislike(item?.responseId, 0)
                                    }
                                  />
                                </div>
                              </OverlayTrigger>
                            </div>
                            <OverlayTrigger
                              placement="top"
                              overlay={
                                <Tooltip id="tooltip-bottom">
                                  {intl.formatMessage({
                                    id: "AI_AGENT_PROCESSED",
                                  })}
                                </Tooltip>
                              }
                            >
                              <div className="text-truncate mx-1 py-1">
                                <img
                                  src={Icon1}
                                  alt={intl.formatMessage({
                                    id: "AI_AGENT_ALT_TEXT",
                                  })}
                                  height={25}
                                  width={25}
                                />
                              </div>
                            </OverlayTrigger>

                            <OverlayTrigger
                              placement="top"
                              overlay={
                                <Tooltip id="tooltip-bottom">
                                  {intl.formatMessage({ id: "DATA_ASSURANCE" })}
                                </Tooltip>
                              }
                            >
                              <div className="text-truncate mx-1 py-1">
                                <img
                                  src={Icon3}
                                  alt={intl.formatMessage({
                                    id: "DATA_ASSURANCE_ALT_TEXT",
                                  })}
                                  height={25}
                                />
                              </div>
                            </OverlayTrigger>
                            <OverlayTrigger
                              placement="top"
                              overlay={
                                <Tooltip id="tooltip-bottom">
                                  {intl.formatMessage({ id: "ATTACHMENT" })}
                                </Tooltip>
                              }
                            >
                              <div className="text-truncate mx-1 py-1">
                                <img
                                  src={attachmentLogo}
                                  alt={intl.formatMessage({
                                    id: "ATTACHMENT_ALT_TEXT",
                                  })}
                                  height={25}
                                />
                              </div>
                            </OverlayTrigger>
                          </>
                        ) : (
                          <>
                            <OverlayTrigger
                              placement="top"
                              overlay={
                                <Tooltip id="tooltip-bottom">
                                  {intl.formatMessage({ id: "UPDATED" })}
                                </Tooltip>
                              }
                            >
                              <div className="text-truncate mx-1 py-1">
                                {item?.isUpdated && (
                                  <HiLightBulb size={25} color="#FFD700" />
                                )}
                              </div>
                            </OverlayTrigger>
                            <div>
                              <div>
                                <OverlayTrigger
                                  placement="top"
                                  overlay={
                                    <Tooltip id="tooltip-bottom">
                                      {intl.formatMessage({ id: "LIKE" })}
                                    </Tooltip>
                                  }
                                >
                                  <div className="text-truncate">
                                    <FaRegThumbsUp
                                      className={clsx("fs-5", {
                                        "text-primary":
                                          item?.confidenceScore === 100,
                                      })}
                                      style={{ cursor: "pointer" }}
                                      onClick={() =>
                                        handleLikeDislike(item?.responseId, 100)
                                      }
                                    />
                                  </div>
                                </OverlayTrigger>

                                <OverlayTrigger
                                  placement="top"
                                  overlay={
                                    <Tooltip id="tooltip-bottom">
                                      {intl.formatMessage({ id: "REVIEW" })}
                                    </Tooltip>
                                  }
                                >
                                  <div className="text-truncate">
                                    <FaRegThumbsDown
                                      className={clsx("fs-5", {
                                        "text-danger":
                                          item?.confidenceScore === 0,
                                      })}
                                      style={{ cursor: "pointer" }}
                                      onClick={() =>
                                        handleLikeDislike(item?.responseId, 0)
                                      }
                                    />
                                  </div>
                                </OverlayTrigger>
                              </div>
                            </div>
                            <OverlayTrigger
                              placement="top"
                              overlay={
                                <Tooltip id="tooltip-bottom">
                                  {intl.formatMessage({
                                    id: "AI_AGENT_PROCESSED",
                                  })}
                                </Tooltip>
                              }
                            >
                              <div
                                className="text-truncate mx-1 py-1"
                                onClick={() => aiAgentMessage(item)}
                              >
                                <img
                                  src={Icon1}
                                  alt={intl.formatMessage({
                                    id: "AI_AGENT_ALT_TEXT",
                                  })}
                                  height={25}
                                  width={25}
                                  style={{ cursor: "pointer" }}
                                />
                              </div>
                            </OverlayTrigger>

                            <OverlayTrigger
                              placement="top"
                              overlay={
                                <Tooltip id="tooltip-bottom">
                                  {intl.formatMessage({ id: "DATA_ASSURANCE" })}
                                </Tooltip>
                              }
                            >
                              <div className="text-truncate mx-1 py-1">
                                <img
                                  src={Icon3}
                                  alt={intl.formatMessage({
                                    id: "DATA_ASSURANCE_ALT_TEXT",
                                  })}
                                  height={25}
                                />
                              </div>
                            </OverlayTrigger>
                            <OverlayTrigger
                              placement="top"
                              overlay={
                                <Tooltip id="tooltip-bottom">
                                  {intl.formatMessage({ id: "ATTACHMENT" })}
                                </Tooltip>
                              }
                            >
                              <div
                                className="text-truncate mx-1 py-1"
                                onClick={() => addAttach()}
                              >
                                <img
                                  src={attachmentLogo}
                                  alt={intl.formatMessage({
                                    id: "ATTACHMENT_ALT_TEXT",
                                  })}
                                  height={25}
                                />
                              </div>
                            </OverlayTrigger>
                          </>
                        )}
                      </td>
                    </tr>
                    {editMetrics?.relativeIndex === index && (
                      <CreateKpiMetrics
                        metricsProps={metricsProps}
                        setEditMetrics={handleCancelEditMetrics}
                        saveAnswer={saveAnswer}
                      />
                    )}
                    <div className="col-12"></div>
                  </>
                );
              })}
            </>
          )}
        </tbody>
      </table>
      {editedData?.length === 0 && (
        <div className="d-flex justify-content-center flex-column align-items-center m-5">
          {colorSelectState === "red" ? (
            <h2>{intl.formatMessage({ id: "All_Questions_Answered" })}</h2>
          ) : (
            <>
              <h2>{intl.formatMessage({ id: "NO_RECORDS_FOUND" })}</h2>
              <p>{intl.formatMessage({ id: "PLEASE_ADD_RECORDS" })}</p>
            </>
          )}
        </div>
      )}
      {selectedName === "Key Metrics" && editedData?.length !== 0 && (
        <CustomTablePagination
          currentPage={currentPage}
          totalItems={editedData?.length || 0}
          itemsPerPage={rowsPerPage}
          onPageChange={(page) => setCurrentPage(page)}
          onItemsPerPageChange={(size) => {
            setRowsPerPage(size);
            setCurrentPage(1);
          }}
        />
      )}

      <Modal
        show={metricDataAiView}
        size="lg"
        onHide={() => setMetricDataAiView(false)}
      >
        <Modal.Header closeButton>
          <Modal.Title>{metricData?.name}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="w-100 " style={{ height: 300 }}>
            {loadingState ? (
              <>
                <Loaders />
              </>
            ) : (
              <>
                <ReactQuill
                  className="border border-dark rounded w-100 h-75"
                  value={textareaValue}
                  onChange={handleTextareaChange}
                  modules={{
                    toolbar: [
                      [{ font: [] }, { size: [] }],
                      ["bold", "italic", "underline", "strike"],
                      [{ color: [] }, { background: [] }],
                      [{ script: "sub" }, { script: "super" }],
                      [
                        { header: 1 },
                        { header: 2 },
                        "blockquote",
                        "code-block",
                      ],
                      [
                        { list: "ordered" },
                        { list: "bullet" },
                        { indent: "-1" },
                        { indent: "+1" },
                      ],
                      [{ align: [] }],
                      ["link", "image", "video"],
                      ["clean"],
                    ],
                  }}
                  theme="snow"
                />
              </>
            )}
          </div>
        </Modal.Body>
        <Modal.Footer>
          <div className="d-flex w-100 justify-content-between align-items-center ">
            <div className="d-flex align-items-center gap-1">
              <button
                className="btn btn-primary px-2 btn-sm"
                style={{ cursor: "pointer" }}
                onClick={() => AiAutofill(metricData)}
              >
                <BsStars className="fs-5 me-1" />
                {intl.formatMessage({ id: "AI_ASSIST_IMPROVE_RESPONSE" })}
                <IoMdInformationCircle className="fs-5 ms-1" />
              </button>
            </div>
            <div>
              <button
                className="btn btn-secondary btn-sm mx-3"
                onClick={() => setMetricDataAiView(false)}
              >
                <FormattedMessage id="Cancel" />
              </button>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => UpdateMatrix(metricData)}
              >
                <FormattedMessage id="Accept" />
              </button>
            </div>
          </div>
        </Modal.Footer>
      </Modal>

      {showModal && (
        <AttachDacument
          showModal={showModal}
          setShowModal={setShowModal}
          refetchKpisData={refetchKpisData}
          addAttachment={addAttachment}
        />
      )}
    </div>
  );
};

export default NewTable;
