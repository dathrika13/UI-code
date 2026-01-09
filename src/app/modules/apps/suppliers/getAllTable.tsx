import { useEffect, useState } from "react";
import Icon1 from "../../../../../public/ai agent2.png";
import Icon3 from "../../../../../public/Shield grey background.svg";
import attachmentLogo from "../../../../../public/file attachments-02.svg";
import { Modal, OverlayTrigger, Tooltip } from "react-bootstrap";
import {
  UpdtateKpiDashboard,
  UpdtateKpiRowApiCall,
  useSaveConfidenceScore,
} from "./api";
import toast from "react-hot-toast";
import { HiLightBulb } from "react-icons/hi";
import "./suppliers.css";
import { IoIosArrowForward, IoMdInformationCircle } from "react-icons/io";
import { IoAddCircleOutline, IoChevronBackSharp } from "react-icons/io5";
import { MdCancelPresentation, MdModeEditOutline } from "react-icons/md";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import {
  useCreateMetric,
  useUpdateMetric,
} from "@/app/pages/kpi-metrics/apis/api";
import { FormattedMessage, useIntl } from "react-intl";
import { BsCheckSquareFill, BsSquare, BsStars } from "react-icons/bs";
import {
  FaChevronDown,
  FaRegThumbsDown,
  FaRegThumbsUp,
  FaRegCommentAlt,
  FaEdit,
} from "react-icons/fa";
import { useSearchParams } from "react-router-dom";
import { GiCancel } from "react-icons/gi";
import { getTagColor, updateKpiDetails } from "./utils";
import { useAuth } from "../../auth";
import CreateKpiMetrics from "../../../pages/kpi-metrics/component/CreateKpiMetrics";
import CommentsComponent from "@/app/pages/recommendations/CommentsComponent";
import { AttachDacument } from "./attachDacument";
import { FormatQuestionForServeyJs } from "@/app/pages/my-request/helper";
import axios from "axios";
import { a } from "@tanstack/react-query-devtools/build/legacy/ReactQueryDevtoolsPanel-D9deyZtU";
import Loaders from "@/app/components/loader/Loaders";
import { RiCloseFill } from "react-icons/ri";
import { CiEdit } from "react-icons/ci";
import { size } from "valibot";
import { AiOutlineCloseCircle } from "react-icons/ai";
import clsx from "clsx";
import {
  FaAngleDoubleLeft,
  FaAngleLeft,
  FaAngleRight,
  FaAngleDoubleRight,
} from "react-icons/fa";
import { CustomTablePagination } from "@/app/components/TableGrid/customTablePagination";
interface GetAllTableProps {
  metricsWithData?: any;
  showingKpiRecomendation?: any;
  refetchKpisData?: any;
  metricsInfo?: any;
  selectedName?: any;
  showModal: any;
  setShowModal: any;
  colorSelectState?: string;
}

const GetAllTable: React.FC<GetAllTableProps> = ({
  showModal,
  setShowModal,
  metricsWithData,
  showingKpiRecomendation,
  refetchKpisData,
  metricsInfo,
  selectedName,
  colorSelectState,
}) => {
  const intl = useIntl();
  const [editableRow, setEditableRow] = useState<number | null>(null);
  const [editedData, setEditedData] = useState(metricsWithData);
  const [metricData, setMetricData] = useState<any>(null);
  const [metricDataAiView, setMetricDataAiView] = useState<boolean>(false);
  const { currentUser, setIsloader } = useAuth();
  const [currentPage, setCurrentPage] = useState(1);
  const { mutateAsync: UpdateKpiData } = UpdtateKpiRowApiCall();
  const { mutateAsync: UpdateDashboard } = UpdtateKpiDashboard();
  const { mutateAsync: updateMetric } = useUpdateMetric();
  const { mutateAsync: updateConfidenceScore } = useSaveConfidenceScore();
  const [searchParams] = useSearchParams();
  const [addTag, setAddTag] = useState<boolean>(false);
  const [tagName, setTagName] = useState("");
  const [tagData, setTagData] = useState<any>(null);
  const [OpenComment, setOpenCommnet] = useState(false);
  const [openid, setOpenid] = useState();
  const [textareaValue, setTextareaValue] = useState<any>();
  const [selectedRows, setSelectedRows] = useState(false);
  const [selectMultiple, setselectMultiple] = useState<any>([]);
  const [loadingState, setLoadingState] = useState(false);
  const [addAttachment, setAddAttachment] = useState(false);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [AttachItem, setAttachItem] = useState();
  console.log(colorSelectState, "colorSelectState");
  const toolbarOptions = {
    toolbar: [
      [{ font: [] }, { size: [] }], // Font & Size
      ["bold", "italic", "underline", "strike"], // Formatting
      [{ color: [] }, { background: [] }], // Text & Background Color
      [{ script: "sub" }, { script: "super" }], // Subscript & Superscript
      [{ header: 1 }, { header: 2 }, "blockquote", "code-block"], // Headers & Blocks
      [
        { list: "ordered" },
        { list: "bullet" },
        { indent: "-1" },
        { indent: "+1" },
      ], // Lists & Indentation
      [{ align: [] }], // Text Alignment
      ["link", "image", "video"], // Media
      ["clean"], // Clear Formatting
    ],
  };

  const [editMetrics, setEditMetrics] = useState<{
    relativeIndex: number | null;
    absoluteIndex: number | null;
  } | null>(null);
  const [metricsProps, setMetricsProps] = useState<any>();

  // Get the first year with a value
  const getDynamicYearValue = (item: any) => {
    if (item?.value && typeof item.value === "object") {
      const yearWithValue = Object.keys(item.value)
        .sort((a, b) => parseInt(b) - parseInt(a))
        .find((year) => item.value[year] !== null && item.value[year] !== "");

      return yearWithValue ? item.value[yearWithValue] : ""; // Return only a string
    }
    return "";
  };
  const handleUnselectAll = async (item) => {
    const id = item.id;
    setselectMultiple((prevSet) => prevSet.filter((item) => item !== id));
    await UpdateDashboard({
      kpiId: item.kpiId,
      tenantId: currentUser?.tenantId,
      flag: false,
      // requestId: "",
    });
  };

  const handleSelectAll = async (item) => {
    const id = item.id;
    console.log(item);

    setselectMultiple((prevSet) => [
      ...prevSet,
      ...(Array.isArray(id) ? id : [id]), // Ensure `id` is always iterable (array)
    ]);
    await UpdateDashboard({
      kpiId: item.kpiId,
      tenantId: currentUser?.tenantId,
      flag: true,
      // requestId: "",
    });
  };

  const handleTextareaChange = (coontext: any) => {
    setTextareaValue(coontext);
  };
  const AiAutofill = async (metricData) => {
    setLoadingState(true);
    const surveyJSFormatQuestion = FormatQuestionForServeyJs(
      [metricData],
      "SOC PreScope Datasheet Orig (2) 1.xlsx",
    );
    // console.log("efb..........");

    const aiResponseAUtoFill = await axios.post(
      `${import.meta.env.REACT_APP_API_URL}/components/api/tenantCeibaKpi/getAutofilledData?tenantId=${currentUser?.tenantId}`,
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

  const UpdateMatrix = async (metricData) => {
    // setIsloader(true);

    try {
      // Update the metricData with the new value
      const datachanged =
        metricData.value[
          Object.keys(metricData.value).sort(
            (a, b) => parseInt(b) - parseInt(a),
          )[0]
        ];
      metricData.value[
        Object.keys(metricData.value).sort(
          (a, b) => parseInt(b) - parseInt(a),
        )[0]
      ] = textareaValue;

      // Call the UpdateKpiData function and await its completion
      await UpdateKpiData({
        data: [metricData],
        tenantId: currentUser?.tenantId,
        // requestId: "",
      });

      // Optionally, you can add some success handling here
      refetchKpisData();
      toast.success(intl.formatMessage({ id: "UPDATE_SUCCESSFUL" }));
      setMetricDataAiView(false);
      setIsloader(false);
    } catch (error) {
      setMetricDataAiView(false);
      // Handle any errors that occur during the execution
      setIsloader(false);
      console.error("An error occurred while updating the matrix:", error);

      // Optionally, you can rethrow the error or handle it in a specific way
      // throw error;
    }
  };

  // Handle editing a row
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
  // Handle saving edited metrics
  const onSaveMetrics = async (relativeIndex: number) => {
    const absoluteIndex = (currentPage - 1) * rowsPerPage + relativeIndex;

    const yearWithValue = Object.keys(editedData[absoluteIndex]?.value).find(
      (year) => editedData[absoluteIndex]?.value[year],
    );
    await UpdateKpiData({
      data: [
        {
          ...editedData[absoluteIndex],
          value: {
            [yearWithValue || 2025]:
              editedData[absoluteIndex]?.value[yearWithValue || 2025],
          },
        },
      ],
      tenantId: currentUser?.tenantId,
      requestId: metricsInfo?.requestId ?? searchParams.get("request") ?? "",
    });

    refetchKpisData();

    toast.success(intl.formatMessage({ id: "METRICS_DATA_UPDATED" }));
    setEditableRow(null);
  };

  // Handle input changes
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

  const handleCancelEditMetrics = (value) => {
    setEditMetrics(null);
    refetchKpisData();
  };

  // Handle adding tags
  const addTagsInKpiName = (item: any) => {
    setAddTag(true);
    setTagData(updateKpiDetails(item));
  };

  // Save tags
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

  // Cancel adding tags
  const cancelTagsFromKpiName = () => {
    setAddTag(false);
  };

  // Handle AI agent message
  const aiAgentMessage = (item: any) => {
    setTextareaValue(getDynamicYearValue(item));

    setMetricData(item);
    setMetricDataAiView(true);
  };

  // Pagination logic
  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedData = editedData?.slice(startIndex, startIndex + rowsPerPage);
  const totalPages = Math.ceil(editedData?.length / rowsPerPage);
  useEffect(() => {
    setEditedData(metricsWithData);
  }, [metricsWithData]);

  const commentBox = (item) => {
    setOpenCommnet(true);
    setOpenid(item.id);
  };

  const addAnswers = (metricData) => {
    onSaveMetrics(1);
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

  const addAttach = (item) => {
    setAttachItem(item);
    setAddAttachment(true);
    setShowModal(true);
  };

  return (
    <div className={` px-6 p-0 py-0 tableHeight2`}>
      <div className="d-flex col-12">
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
            {editedData?.length !== 0 ? (
              paginatedData?.map((item, index) => {
                const absoluteIndex = startIndex + index;
                return (
                  <>
                    <tr
                      key={absoluteIndex}
                      style={{
                        backgroundColor: index % 2 === 0 ? "#d0d5dd2b" : "",
                      }}
                    >
                      <td>
                        <div className="fs-6 pt-1 d-flex justify-content-between align-items-center">
                          <p
                            className="fs-6 m-0 pb-1"
                            style={{
                              color: "#007bff",
                              //  cursor: "pointer"
                            }}
                          >
                            {item?.name === null || item?.name === "" ? (
                              "--"
                            ) : (
                              <div className="d-flex ">
                                <div
                                  // onClick={() => showingKpiRecomendation(item)}
                                  className="d-flex gap-2"
                                >
                                  <h6 className="bg-light fs-6 mt-1">
                                    {intl.formatMessage({ id: "Q" })}:{" "}
                                  </h6>
                                  <p className="ms-2">{item?.name}</p>
                                </div>

                                <div>
                                  {editMetrics?.relativeIndex !== index && (
                                    <OverlayTrigger
                                      placement="top"
                                      overlay={
                                        <Tooltip>
                                          {intl.formatMessage({
                                            id: "EDIT_METRICS",
                                          })}
                                        </Tooltip>
                                      }
                                    >
                                      <CiEdit
                                        size={18}
                                        onClick={() =>
                                          handleQuestionEdit(index, item)
                                        }
                                      />
                                    </OverlayTrigger>
                                  )}
                                  {editMetrics?.relativeIndex === index && (
                                    <OverlayTrigger
                                      placement="top"
                                      overlay={
                                        <Tooltip>
                                          {intl.formatMessage({ id: "CANCEL" })}
                                        </Tooltip>
                                      }
                                    >
                                      <AiOutlineCloseCircle
                                        style={{
                                          cursor: "pointer",
                                          color: "rgb(13, 110, 253)",
                                        }}
                                        size={17}
                                        onClick={() => setEditMetrics(null)}
                                      />
                                    </OverlayTrigger>
                                  )}
                                </div>
                              </div>
                            )}
                          </p>
                        </div>
                        <div className="d-flex" style={{ cursor: "pointer" }}>
                          <h6 className="fs-6">
                            {intl.formatMessage({ id: "A" })}:
                          </h6>
                          <div
                            className="ms-2 col-11"
                            onClick={() => onEditMetrics(index)}
                          >
                            {editableRow === absoluteIndex ? (
                              <div className="d-flex">
                                <ReactQuill
                                  key={index}
                                  className="border border-danger rounded w-100 mb-2 h-100"
                                  value={getDynamicYearValue(item)}
                                  onChange={(content) => {
                                    handleInputChange(index, "value", {
                                      2025: content,
                                    });
                                  }}
                                  modules={toolbarOptions}
                                  theme="snow"
                                  // Remove the Enter key handler if you only want the button to trigger saves
                                  // onKeyDown={(e) => {
                                  //   if (e.key === "Enter") onSaveMetrics(index);
                                  // }}
                                />
                                <button
                                  className="btn btn-primary ms-2 mt-20 align-self-start"
                                  onClick={() => {
                                    onSaveMetrics(index);
                                  }}
                                >
                                  {intl.formatMessage({ id: "SAVE" })}
                                </button>
                              </div>
                            ) : (
                              <div
                                className={`${
                                  !getDynamicYearValue(item)
                                    ? "border border-danger py-5 mb-6 rounded"
                                    : ""
                                }`}
                                dangerouslySetInnerHTML={{
                                  __html: getDynamicYearValue(item),
                                }}
                              />
                            )}
                          </div>
                        </div>
                        <div className="d-flex">
                          <h6 className="fs-6">
                            {intl.formatMessage({ id: "TAGS" })}:{" "}
                          </h6>
                          <div className="ms-2 d-flex flex-wrap gap-1">
                            {item?.tags?.split(",").map(
                              (tag, idx) =>
                                tag.trim() && (
                                  <div
                                    key={idx}
                                    className="m-1 px-2 py-1 rounded text-white d-flex align-items-center"
                                    style={{
                                      backgroundColor: getTagColor(tag),
                                    }}
                                  >
                                    <span>{tag.trim()}</span>
                                  </div>
                                ),
                            )}
                          </div>
                          <div className="ms-2">
                            {addTag && tagData?.kpiId === item.kpiId ? (
                              <>
                                <input
                                  onChange={(e) => setTagName(e.target.value)}
                                  className="mx-1 rounded border border-secondary p-1"
                                />
                                <button
                                  onClick={saveTagsFromKpiName}
                                  className="bg-primary border-0 p-1 mx-1 text-white rounded"
                                >
                                  {intl.formatMessage({ id: "SAVE" })}
                                </button>
                                <button
                                  onClick={cancelTagsFromKpiName}
                                  className="bg-danger border-0 py-1 p-2 mx-0 text-white rounded"
                                >
                                  <RiCloseFill />
                                </button>
                              </>
                            ) : (
                              <h3
                                style={{
                                  cursor: "pointer",
                                  textAlign: "center",
                                }}
                                onClick={() => addTagsInKpiName(item)}
                                className={`fs-2 font-weight-bold text-center ${item?.tags ? "mt-1" : ""}`}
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

                              {/* <OverlayTrigger
                                placement="top"
                                overlay={
                                  <Tooltip id="tooltip-bottom">{intl.formatMessage({ id: "COMMENT" })}</Tooltip>
                                }
                              >
                                <div className="text-truncate">
                                  <FaRegCommentAlt
                                    className="fs-5"
                                    style={{ cursor: "pointer" }}
                                  />
                                </div>
                              </OverlayTrigger> */}
                            </div>
                            <OverlayTrigger
                              placement="top"
                              overlay={
                                <Tooltip id="tooltip-bottom">
                                  {intl.formatMessage({ id: "AI_AGENT" })}
                                </Tooltip>
                              }
                            >
                              <div className="text-truncate mx-1 py-1">
                                <img
                                  src={Icon1}
                                  alt=""
                                  height={30}
                                  width={30}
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
                                <img src={Icon3} alt="" height={25} />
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
                                <img src={attachmentLogo} alt="" height={25} />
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
                                  <HiLightBulb
                                    size={25}
                                    color="#FFD700"
                                    // style={{ cursor: "pointer" }}
                                  />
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

                                {/* <OverlayTrigger
                                  placement="top"
                                  overlay={
                                    <Tooltip id="tooltip-bottom">
                                      {intl.formatMessage({ id: "COMMENT" })}
                                    </Tooltip>
                                  }
                                >
                                  <div
                                    className="text-truncate"
                                    onClick={() => commentBox(item)}
                                  >
                                    <FaRegCommentAlt
                                      className="fs-5"
                                      style={{ cursor: "pointer" }}
                                    />
                                  </div>
                                </OverlayTrigger> */}
                              </div>
                            </div>
                            <OverlayTrigger
                              placement="top"
                              overlay={
                                <Tooltip id="tooltip-bottom">
                                  {intl.formatMessage({ id: "AI_AGENT" })}
                                </Tooltip>
                              }
                            >
                              <div
                                className="text-truncate mx-1 py-1"
                                onClick={() => aiAgentMessage(item)}
                              >
                                <img
                                  src={Icon1}
                                  alt=""
                                  height={30}
                                  width={30}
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
                                <img src={Icon3} alt="" height={25} />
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
                                onClick={() => addAttach(item)}
                              >
                                <img src={attachmentLogo} alt="" height={25} />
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
                  </>
                );
              })
            ) : (
              <div className="d-flex justify-content-center flex-column align-items-center m-5">
                {colorSelectState === "red" ? (
                  <h2>
                    {intl.formatMessage({ id: "All_Questions_Answered" })}
                  </h2>
                ) : (
                  <>
                    <h2>{intl.formatMessage({ id: "NO_RECORDS_FOUND" })}</h2>
                    <p>{intl.formatMessage({ id: "PLEASE_ADD_RECORDS" })}</p>
                  </>
                )}
              </div>
            )}
          </tbody>
        </table>
      </div>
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
      <Modal
        show={metricDataAiView}
        size="lg"
        onHide={() => setMetricDataAiView(false)}
      >
        <Modal.Header closeButton>
          <Modal.Title>{metricData?.name}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="w-100" style={{ height: 300 }}>
            {loadingState ? (
              <>
                <Loaders />
              </>
            ) : (
              <>
                <ReactQuill
                  className="border border-dark rounded w-100 h-75"
                  value={textareaValue} // Bind value to state
                  onChange={handleTextareaChange} // Update state on change
                  modules={{
                    toolbar: [
                      [{ font: [] }, { size: [] }], // Font & Size
                      ["bold", "italic", "underline", "strike"], // Formatting
                      [{ color: [] }, { background: [] }], // Colors
                      [{ script: "sub" }, { script: "super" }], // Subscript/Superscript
                      [
                        { header: 1 },
                        { header: 2 },
                        "blockquote",
                        "code-block",
                      ], // Headers & Blocks
                      [
                        { list: "ordered" },
                        { list: "bullet" },
                        { indent: "-1" },
                        { indent: "+1" },
                      ], // Lists & Indentation
                      [{ align: [] }], // Text Alignment
                      ["link", "image", "video"], // Media
                      ["clean"], // Clear Formatting
                    ],
                  }}
                  theme="snow" // Use Quill's default theme
                />
              </>
            )}
          </div>
        </Modal.Body>
        <Modal.Footer>
          <div className="d-flex w-100 justify-content-between align-items-center">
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
                <FormattedMessage id="CANCEL" />
              </button>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => UpdateMatrix(metricData)}
              >
                <FormattedMessage id="ACCEPT" />
              </button>
            </div>
          </div>
        </Modal.Footer>
      </Modal>
      {showModal && (
        <AttachDacument
          AttachItem={AttachItem}
          showModal={showModal}
          setShowModal={setShowModal}
          refetchKpisData={refetchKpisData}
          addAttachment={addAttachment}
        />
      )}
    </div>
  );
};

export default GetAllTable;
