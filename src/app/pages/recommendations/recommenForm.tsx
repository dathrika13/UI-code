import { useQuery } from "@tanstack/react-query";
import React, { useState, useEffect } from "react";
import { RiDeleteBin5Line } from "react-icons/ri";
import {
  comoTittle,
  deleteRecomandations,
  getRecommandation,
  priorityApi,
  saveRecomandation,
} from "./api";
import toast from "react-hot-toast";
import { AddProjectRowApiCall } from "../projecttracker/api";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/app/modules/auth";
import { TableActions } from "@/app/components/TableGrid/TableActions";
import "react-quill/dist/quill.snow.css";
import { IoIosSave } from "react-icons/io";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import { TiArrowSortedDown, TiArrowSortedUp } from "react-icons/ti";
import CommentsComponent from "./CommentsComponent";
import ReactQuill from "react-quill";
import logo1 from "../../../../public/Commentdesktop.svg";
import { useIntl } from "react-intl";

interface Recommendation {
  id?: number;
  label: string;
  title?: string;
}

interface RecommendationFormProps {
  keyId: number;
  recomendItem: any;
  tenentId: number;
  kpiTitles?: any;
  setKpiTitles?: any;
  metricsInfo?: any;
  onTitleChange?: (keyId: number, title: string) => void; // Callback prop
}

export default function RecommendationForm(props: RecommendationFormProps) {
  const {
    keyId,
    recomendItem,
    tenentId,
    onTitleChange,
    setKpiTitles,
    metricsInfo,
  } = props;

  const intl = useIntl();

  const { mutateAsync: addNewProject } = AddProjectRowApiCall();
  const [openCommnet, setOpenCommnet] = useState<boolean>(false);
  const [recomendationId, setRecommendationid] = useState("");

  const navigate = useNavigate();
  const { currentUser, setIsloader } = useAuth();

  // Fetch recommendations using react-query
  // const {
  //   data: kpiRecomandate,
  //   isLoading,
  //   isError,
  //   refetch: getRecomendationLlist,
  // } = useQuery({
  //   queryKey: ["fetch-getRecommandation", keyId],
  //   queryFn: () => getRecommandation(keyId),
  // });

  // Helper function to extract the title from HTML content

  // State to hold the list of recommendations with titles
  const [kpiRecomandate, setkpiRecomandate] = useState<any>([]);
  useEffect(() => {
    getRecomendationLlist();
  }, []);

  const getRecomendationLlist = async () => {
    const data = await getRecommandation(keyId);
    data.length > 0 && setkpiRecomandate(data);
  };

  const [recommendations, setRecommendations] = useState<any[]>([]);

  // Initialize recommendations with titles when data is fetched

  // State to manage the new recommendation input fields

  const [newRecommendations, setNewRecommendations] = useState<
    Recommendation[]
  >(
    kpiRecomandate?.length === 0
      ? [
          { title: "", label: "" },
          { title: "", label: "" },
          { title: "", label: "" },
        ]
      : [],
  );
  useEffect(() => {
    setNewRecommendations(
      kpiRecomandate?.length === 0
        ? [
            { title: "", label: "" },
            { title: "", label: "" },
            { title: "", label: "" },
          ]
        : [],
    );
  }, [kpiRecomandate]);
  useEffect(() => {
    saveRecommendationsAPI();
  }, [recommendations]);
  const saveRecommendationsAPI = async () => {
    // getRecomendationLlist();
    let tittle: any = recommendations.map((rec) => {
      return rec.header;
    });

    const obj = {};
    obj[keyId] = tittle;
    setKpiTitles(obj);
  };

  const openCommentsBox = (item) => {
    setRecommendationid(item);
    setOpenCommnet(true);
  };

  useEffect(() => {
    if (kpiRecomandate) {
      const updatedRecommendations = kpiRecomandate.map((rec: any) => {
        // const title = extractTitle(rec.recommendation);
        // Invoke the callback with the extracted title
        if (onTitleChange) {
          onTitleChange(keyId, rec.header);
        }
        return {
          id: rec.id,
          label: rec.recommendation,
          title: rec.header,
        };
      });
      setRecommendations(kpiRecomandate);
    }
  }, [kpiRecomandate]);

  // Add a new recommendation input field

  const addRecommendationField = () => {
    setNewRecommendations([...newRecommendations, { title: "", label: "" }]);
  };

  const handleNewRecommendationChange = (
    index: number,
    field: string,
    value: string,
  ) => {
    const updatedRecommendations = [...newRecommendations];
    updatedRecommendations[index][field as keyof any] = value;
    setNewRecommendations(updatedRecommendations);
  };

  // Save all new recommendations at once
  const saveRecommendations = async () => {
    try {
      const promises = newRecommendations.map(async (rec) => {
        if (rec.label.trim() === "") return null; // Skip empty recommendations
        const params = {
          recommendation: rec.label,
          header: rec.title,
          kpiId: keyId.toString(),
          tenentId: tenentId,
        };

        const response = await saveRecomandation(params);

        return response ? { ...rec, id: response.id } : null;
      });
      setIsloader(true);
      const results = await Promise.all(promises);
      const successfulResults = results.filter(
        (res) => res !== null,
      ) as Recommendation[];

      if (successfulResults.length > 0) {
        setIsloader(false);

        toast.success(
          intl.formatMessage({ id: "Recommendations successfully added" }),
        );

        // Update the recommendations state with new recommendations including titles
        const updatedList = [
          ...recommendations,
          ...successfulResults.map((rec, index) => ({
            id: rec.id || recommendations.length + index + 1, // Fallback ID if not provided
            label: rec.label,
            title: rec.title,
          })),
        ];
        setRecommendations(updatedList);
        // Invoke the callback for each new title
        if (onTitleChange) {
          successfulResults.forEach((rec) => {
            if (rec.title) {
              onTitleChange(keyId, rec.title);
            }
          });
        }
        setNewRecommendations([]);
        getRecomendationLlist();
        // Clear the new input fields after saving
      } else {
        toast.error(
          intl.formatMessage({ id: "No recommendations were added" }),
        );
      }
    } catch (error) {
      toast.error(
        intl.formatMessage({
          id: "An error occurred while saving recommendations",
        }),
      );
      console.error(error);
    }
  };

  // Delete a recommendation
  const deleteRecommendation = async (id: number) => {
    setIsloader(true);
    const response = await deleteRecomandations([id]);
    if (response) {
      toast.success(
        intl.formatMessage({ id: "Recommendation deleted successfully" }),
      );
      setRecommendations(recommendations.filter((item) => item.id !== id));
    } else {
      toast.error(
        intl.formatMessage({ id: "Failed to delete recommendation" }),
      );
    }
    setIsloader(false);
  };

  // Delete a new recommendation input field
  const deleteNewRecommendationField = (index: number) => {
    const updatedFields = newRecommendations.filter((_, i) => i !== index);
    setNewRecommendations(updatedFields);
  };

  // Convert dates to epoch (if needed elsewhere)
  function convertDatesToEpoch(obj: any) {
    const dateFields = ["validTo", "validFrom", "start_date", "end_date"];
    const isDateField = (key: string) => dateFields.includes(key);
    Object.keys(obj).forEach((key) => {
      if (isDateField(key) && typeof obj[key] === "string") {
        obj[key] = new Date(obj[key]).getTime();
      } else if (Array.isArray(obj[key])) {
        obj[key].forEach((item) => convertDatesToEpoch(item)); // Recursively handle arrays
      } else if (typeof obj[key] === "object" && obj[key] !== null) {
        convertDatesToEpoch(obj[key]); // Recursively handle nested objects
      }
    });

    return obj;
  }

  // Function to add a project using the recommendation's title and description
  const addProject = async (recomendation: any) => {
    console.log(recomendation, "recommendation");
    console.log(metricsInfo, "metricsInfo");

    const tempElement = document.createElement("div");
    tempElement.innerHTML = recomendation.recommendation;
    // Extract the plain text
    const plainText = tempElement.textContent || tempElement.innerText;
    const payload = {
      title: recomendation.header,
      description: plainText,
      validTo: new Date().setDate(new Date().getDate() + 90),
      validFrom: new Date().getTime(),
      notes: "",
      criticality: "medium",
      status: "new",
      childTenantId: metricsInfo?.id,
      projectTrackerStakeHolders: [
        {
          userId: currentUser?.userId,
        },
      ],
      cost_actual: 0,
      cost_estimated: 0,
      projectTrackerMileStones: [],
      tenantId: currentUser?.tenantId,

      imageUrl:
        "https://redwoods-s3.s3.us-east-2.amazonaws.com/0/Project_Images/Ai%20Brain.jpg",
      projectTrackerNotes: [
        {
          notes: "",
          dateTime: new Date().getTime(),
        },
      ],
      projectTrackerReferences: [
        {
          reference: "DOC12345",
          documentType: "Contract",
        },
      ],
    };

    const addpayload = convertDatesToEpoch(payload);
    try {
      const response = await addNewProject(addpayload);

      if (response.status === 201) {
        toast.success(intl.formatMessage({ id: "Project successfully added" }));
        navigate("/project-tracker");
      } else {
        // Handle other status codes if necessary
        toast.error(
          `${intl.formatMessage({ id: "Failed to add project:" })} ${response.statusText}`,
        );
      }
    } catch (error: any) {
      if (error.response) {
        toast.error(error.response.data.message);
      } else if (error.request) {
        toast.error(intl.formatMessage({ id: "No response from the server" }));
      } else {
        toast.error(intl.formatMessage({ id: "Error setting up the request" }));
      }
      console.error(error);
    }
  };

  const takeAction = (
    <Tooltip placement="top" className="z-4 in" id="tooltip-top">
      <div className="text-primary">
        {intl.formatMessage({ id: "Take Action" })}
      </div>
    </Tooltip>
  );

  const saveRecomandationComment = (
    <Tooltip placement="top" className="z-4 in" id="tooltip-top">
      <div className="text-success">
        {intl.formatMessage({ id: "Save Recommendation" })}
      </div>
    </Tooltip>
  );

  const deleteRecomandationComment = (
    <Tooltip placement="top" className="z-4 in" id="tooltip-top">
      <div className="text-danger">
        {intl.formatMessage({ id: "Delete Recommendation" })}
      </div>
    </Tooltip>
  );

  const addComment = (
    <Tooltip placement="top" className="z-4 in" id="tooltip-top">
      <div className="text-secondery">
        {intl.formatMessage({ id: "Add Comment" })}
      </div>
    </Tooltip>
  );

  const moveUp = async (index: number) => {
    if (index > 0) {
      const updatedRecommendations = [...recommendations];
      [updatedRecommendations[index], updatedRecommendations[index - 1]] = [
        updatedRecommendations[index - 1],
        updatedRecommendations[index],
      ];
      setRecommendations(updatedRecommendations);
      // orderAPI(updatedRecommendations);
      let orderData = getOrderObject(updatedRecommendations);
      await priorityApi(orderData, tenentId);
    }

    // await priorityApi(getOrderObject, tenentId);
  };

  // Function to handle moving an item down
  const moveDown = async (index: number) => {
    if (index < recommendations.length - 1) {
      const updatedRecommendations = [...recommendations];
      [updatedRecommendations[index], updatedRecommendations[index + 1]] = [
        updatedRecommendations[index + 1],
        updatedRecommendations[index],
      ];

      setRecommendations(updatedRecommendations);

      // orderAPI();

      let orderData = getOrderObject(updatedRecommendations);
      await priorityApi(orderData, tenentId);
    }
  };
  // const orderAPI = async()=>{
  //   await priorityApi(getOrderObject, tenentId);

  // }

  // Convert current order to desired object format
  const getOrderObject = (updatedRecommendations) => {
    const orderObject = updatedRecommendations.reduce(
      (
        acc: { [x: string]: any },
        item: { id: string | number },
        index: number,
      ) => {
        acc[item.id] = index + 1;
        return acc;
      },
      {} as Record<number, number>,
    );
    return orderObject;
  };

  return (
    <div className="container mt-3">
      {/* Existing Recommendations */}
      <div className="d-flex justify-content-between gap-2">
        <div className={`${openCommnet ? "col-9" : "col-12"}`}>
          {recommendations.map((recommendation, index) => (
            <div
              key={recommendation.id}
              className="fs-6 row d-flex  mb-3 bg-light rounded p-3 shadow-sm"
            >
              <div className="col-7">
                <p className="fw-bold">{recommendation.header}</p>
                {/* <p className="fw-normal">{recommendation.recommendation}</p> */}
                <div
                  dangerouslySetInnerHTML={{
                    __html: recommendation.recommendation,
                  }}
                  className="fw-normal"
                />
              </div>

              <div className=" col-4  d-flex align-items-center justify-content-end gap-2">
                <OverlayTrigger placement="top" overlay={takeAction}>
                  <button
                    className="btn btn-primary btn-sm "
                    onClick={() => addProject(recommendation)}
                  >
                    {intl.formatMessage({ id: "Take Action" })}
                  </button>
                </OverlayTrigger>
                <OverlayTrigger
                  placement="top"
                  overlay={deleteRecomandationComment}
                >
                  <button
                    className="btn btn-danger btn-sm me-2 "
                    onClick={() => deleteRecommendation(recommendation.id!)}
                  >
                    <RiDeleteBin5Line className="fs-3" />
                  </button>
                </OverlayTrigger>
                <OverlayTrigger placement="top" overlay={addComment}>
                  <div onClick={() => openCommentsBox(recommendation.id)}>
                    <img
                      src={logo1}
                      style={{
                        cursor: "pointer",
                        width: "25px",
                        height: "25px",
                      }}
                    ></img>
                  </div>
                </OverlayTrigger>
              </div>
              <div
                className=" col-1 d-flex flex-column align-items-end mt-0 "
                style={{ fontSize: "1.7rem" }}
              >
                <TiArrowSortedUp
                  onClick={() => moveUp(index)}
                  className={`cursor-pointer ${index === 0 ? "text-muted" : ""}`}
                  style={{ pointerEvents: index === 0 ? "none" : "auto" }}
                />
                <TiArrowSortedDown
                  onClick={() => moveDown(index)}
                  className={`cursor-pointer ${
                    index === recommendations.length - 1 ? "text-muted" : ""
                  }`}
                  style={{
                    pointerEvents:
                      index === recommendations.length - 1 ? "none" : "auto",
                  }}
                />
              </div>
            </div>
          ))}
        </div>
        {openCommnet && (
          <div className="col-3 mx-4">
            {openCommnet && (
              <CommentsComponent
                recomendid={recomendationId}
                setOpenCommnet={setOpenCommnet}
              />
            )}
          </div>
        )}
      </div>

      {/* New Recommendations */}
      {newRecommendations.map((rec, index) => (
        <div
          key={index}
          className="row align-items-center mb-3 bg-white rounded p-3 border"
        >
          <div className="col-9">
            <input
              type="text"
              className="form-control mb-2"
              placeholder={intl.formatMessage({
                id: "Title",
              })}
              value={rec.title}
              onChange={(e) =>
                handleNewRecommendationChange(index, "title", e.target.value)
              }
            />
            {/* <textarea
                className="form-control"
                placeholder="Recommendation"
                value={rec.label}
                onChange={(e) =>
                  handleNewRecommendationChange(index, "label", e.target.value)
                }
              /> */}

            <ReactQuill
              className="w-auto h-100"
              value={rec.label}
              onChange={(value) =>
                handleNewRecommendationChange(index, "label", value)
              }
              placeholder={`${intl.formatMessage({ id: "Recommendation" })}
 ${recommendations.length + index + 1}`}
              theme="snow"
              modules={{
                toolbar: [
                  [{ font: [] }, { size: [] }], // Font & Size
                  ["bold", "italic", "underline", "strike"], // Formatting
                  [{ color: [] }, { background: [] }], // Colors
                  [{ script: "sub" }, { script: "super" }], // Subscript/Superscript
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
              }}
            />
          </div>
          {/* Optionally display the title as it's being typed */}

          <div className="d-flex col-3 text-end ">
            <OverlayTrigger
              placement="top"
              overlay={deleteRecomandationComment}
            >
              <button
                className="btn btn-danger btn-sm me-2 "
                onClick={() => deleteNewRecommendationField(index)}
              >
                <RiDeleteBin5Line className="fs-3" />
              </button>
            </OverlayTrigger>
            <OverlayTrigger placement="top" overlay={saveRecomandationComment}>
              <button
                className="btn btn-success btn-sm"
                disabled={!rec.label.trim()}
                onClick={saveRecommendations}
                data-bs-toggle="tooltip"
                title="This project completed"
              >
                <IoIosSave className="fs-3" />
              </button>
            </OverlayTrigger>
          </div>
          {/* {rec.title && <p className="mt-2 fw-bold">Title: {rec.title}</p>} */}
        </div>
      ))}

      {/* Add Recommendation Button */}
      <div className="text-center mt-4">
        <button
          onClick={addRecommendationField}
          className="btn btn-success text-capitalize rounded-pill"
        >
          + {intl.formatMessage({ id: "Add New Recommendation" })}
        </button>
      </div>
    </div>
  );
}
