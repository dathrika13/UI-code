import { useEffect, useMemo, useRef, useState } from "react";
import "survey-core/defaultV2.min.css";
import "survey-creator-core/survey-creator-core.min.css";
import { SurveyCreator, SurveyCreatorComponent } from "survey-creator-react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  useCreateAssessment,
  useGetAllTags,
  useGetLookup,
  useUpdateAssessment,
} from "./assessments-api/api";
import toast from "react-hot-toast";
import { useAuth } from "../auth";
import { Model, Question, Serializer } from "survey-core";
import {
  useCreateMetric,
  useUpdateMetric,
} from "@/app/pages/kpi-metrics/apis/api";
import {
  mapPayloadForSaveMetricsCreation,
  replaceElementNamesWithKpiIds,
} from "./assessments-api";
import { useIntl } from "react-intl";

export const CreateSurvey = ({ data }: { data?: assessmentFormRes }) => {
  const { currentUser, setIsloader } = useAuth();
  const intl = useIntl();
  const navigate = useNavigate();
  const { state } = useLocation();
  const categoryRef = useRef();
  const [category, setCategory] = useState("");
  const { mutateAsync: createAssessment } = useCreateAssessment();
  const { mutateAsync: updateAssessmentForm } = useUpdateAssessment();
  const { mutateAsync: createMetric } = useCreateMetric();
  const { mutateAsync: updateMetric } = useUpdateMetric();
  // Category list
  const { data: categoryList } = useGetLookup(
    currentUser?.tenantId,
    "ASSESSMENT_CATEGORY",
  );
  const { data: TagsList } = useGetAllTags(currentUser?.tenantId, true);
  console.log(data, "daas", state, TagsList);
  const handleChange = (event) => {
    setCategory(event.target.value);
    categoryRef.current = event.target.value;
  };
  const createUpdateMetrics = async (kpis, isUpdate: boolean) => {
    const payload = {
      requestId: "",
      kpis: kpis,
    };
    try {
      if (!isUpdate) {
        const response = await createMetric({
          data: payload,
        });
        return response?.data;
      } else {
      }
    } catch (error: any) {
      toast.error(error.message);
      console.log(error);
      setIsloader(false);
      return null;
    }
  };
  const uniqueTags = useMemo(() => {
    if (!TagsList) return [];

    const tagsSet = new Set<string>();

    Object.values(TagsList as TagsListType).forEach((item) => {
      if (Array.isArray(item.tags)) {
        item.tags.forEach((tag) => tagsSet.add(tag.trim()));
      }
    });

    return Array.from(tagsSet);
  }, [TagsList]);

  console.log(uniqueTags, "uniqueTags");
  useEffect(() => {
    if (!uniqueTags.length) return;
    Serializer.addProperty("question", {
      name: "tags",
      type: "multiplevalues",
      choices: uniqueTags ?? [],
      category: "general",
      default: [],
      visibleIndex: 4,
      isArray: true,
    });
  }, [uniqueTags]);
  const creator = useMemo(() => {
    const _creator = new SurveyCreator({
      showPreviewTab: true,
      showLogicTab: false,
      showJSONEditorTab: false,
      isAutoSave: false,
    });

    Serializer.addProperty("question", {
      name: "score",
      type: "number",
      category: "general",
      default: 0,
      visibleIndex: 5,
    });
    // Customize rendering for all survey instances (including preview)
    // Variable to track the current tab state
    let currentTab = "designer"; // Default to designer tab

    // Track tab changes using onActiveTabChanged
    _creator.onActiveTabChanged.add((sender, options) => {
      currentTab = options.tabName; // Update the current tab (e.g., "designer", "preview")
      console.log("Active Tab Changed - currentTab:", currentTab);
    });

    // Function to render the question title, score, and tags
    const renderQuestionElements = (
      survey,
      renderOptions,
      isPropertyUpdate = false,
    ) => {
      const surveyQuestion = renderOptions.question;
      const score = surveyQuestion.score;
      const tags = surveyQuestion.tags;
      const titleElement = renderOptions.htmlElement.querySelector(
        ".sd-question__title",
      );

      if (titleElement) {
        // Check if we've already rendered the custom layout
        const existingWrapper = titleElement.querySelector(".custom-wrapper");
        const existingTitleScoreLine =
          titleElement.querySelector(".title-score-line");
        const existingTitleElement =
          existingTitleScoreLine?.querySelector(".svc-string-editor"); // Look for the top-level svc-string-editor

        if (
          isPropertyUpdate &&
          existingWrapper &&
          existingTitleScoreLine &&
          existingTitleElement
        ) {
          // For property updates (score/tags), update only the score and tags, preserve the title
          const existingScoreElement =
            existingTitleScoreLine.querySelector(".custom-score");
          const existingTagsElement =
            existingWrapper.querySelector(".custom-tags");

          // Update score
          if (existingScoreElement) {
            existingScoreElement.remove();
          }
          if (score) {
            const scoreElement = document.createElement("span");
            scoreElement.className = "custom-score";
            scoreElement.style.marginLeft = "10px";
            scoreElement.style.color = "gray";
            scoreElement.style.display = "inline-block";
            scoreElement.style.whiteSpace = "nowrap";
            scoreElement.innerHTML = `(Weightage: ${score})`;
            existingTitleScoreLine.appendChild(scoreElement);
          }

          // Update tags
          if (existingTagsElement) {
            existingTagsElement.remove();
          }
          if (tags && Array.isArray(tags) && tags.length > 0) {
            const tagsElement = document.createElement("div");
            tagsElement.className = "custom-tags";
            tagsElement.style.display = "block";
            tagsElement.style.marginTop = "5px";
            tagsElement.style.color = "grey";
            tagsElement.style.fontSize = "12px";
            tagsElement.innerHTML = `Tags: ${tags.join(", ")}`;
            existingWrapper.appendChild(tagsElement);
          }

          console.log(
            "Updated score/tags, preserved title - titleScoreLine.innerHTML:",
            existingTitleScoreLine.innerHTML,
          );
          return; // Exit early since we only needed to update score/tags
        }

        // Remove existing custom elements to prevent duplicates (for initial render or preview tab)
        const existingCustomElements = titleElement.querySelectorAll(
          ".custom-score, .custom-tags, .custom-wrapper",
        );
        existingCustomElements.forEach((el) => el.remove());

        // Get the question number element
        const questionNumber =
          renderOptions.htmlElement.querySelector(".sd-question__num") ||
          renderOptions.htmlElement.querySelector(
            ".svc-question__content--number",
          ) ||
          renderOptions.htmlElement.querySelector(".sd-element__num");

        // Build custom layout
        const titleWrapper = document.createElement("div");
        titleWrapper.className = "custom-wrapper";
        titleWrapper.style.display = "block";
        titleWrapper.style.width = "100%";
        // Div for question number, title, and score (inline)
        const titleScoreLine = document.createElement("div");
        titleScoreLine.className = "title-score-line";
        titleScoreLine.style.display = "flex";
        titleScoreLine.style.alignItems = "center";
        titleScoreLine.style.flexWrap = "wrap";
        titleScoreLine.style.width = "100%";
        titleScoreLine.style.gap = "5px";

        // Add question number
        if (questionNumber) {
          const numberClone = questionNumber.cloneNode(true);
          numberClone.style.display = "inline-block";
          titleScoreLine.appendChild(numberClone);
          questionNumber.remove(); // Remove the original to avoid duplication
        } else {
          // Fallback: Manually add question number
          const numberFallback = document.createElement("span");
          numberFallback.innerHTML = surveyQuestion.visibleIndex + 1 + ".";
          numberFallback.style.display = "inline-block";
          titleScoreLine.appendChild(numberFallback);
        }

        // Add title
        const isPreviewMode =
          currentTab === "test" || renderOptions.area === "preview-tab";
        console.log(
          "isPreviewMode (using currentTab and area):",
          isPreviewMode,
        );

        if (!isPreviewMode) {
          // Designer tab: Preserve the full title editor structure
          const originalTitle =
            titleElement.querySelector(".svc-string-editor"); // Select the top-level svc-string-editor
          if (originalTitle) {
            // Minimize style overrides to preserve Survey Creator's default behavior
            originalTitle.style.display = "inline-block";
            originalTitle.style.flexGrow = "1";
            originalTitle.style.flexShrink = "0";
            // Ensure multi-line behavior is preserved by Survey Creator
            originalTitle.style.whiteSpace = "normal";
            originalTitle.style.height = "auto";
            titleScoreLine.appendChild(originalTitle);
          } else {
            // Fallback: Add title manually if not found
            const titleText = document.createElement("span");
            titleText.innerHTML = surveyQuestion.title || "Untitled Question";
            titleText.style.display = "inline-block";
            titleText.style.whiteSpace = "normal";
            titleText.style.flexGrow = "1";
            titleText.style.flexShrink = "0";
            titleScoreLine.appendChild(titleText);
          }
        } else {
          // Preview tab: Static title
          console.log("Preview Tab - surveyQuestion:", surveyQuestion);
          const titleValue =
            surveyQuestion.title ||
            surveyQuestion.getPropertyValue?.("title") ||
            surveyQuestion.getTitle?.() ||
            surveyQuestion.name ||
            "Untitled Question";
          console.log("Preview Tab - titleValue:", titleValue);
          const titleText = document.createElement("span");
          titleText.className = "custom-title";
          titleText.innerHTML = titleValue;
          titleText.style.display = "inline-block";
          titleText.style.whiteSpace = "normal";
          titleText.style.flexGrow = "1";
          titleText.style.flexShrink = "0";
          titleScoreLine.appendChild(titleText);
          console.log(
            "Preview Tab - titleText.innerHTML:",
            titleText.innerHTML,
          );
        }

        // Add score
        if (score) {
          const scoreElement = document.createElement("span");
          scoreElement.className = "custom-score";
          scoreElement.style.marginLeft = "10px";
          scoreElement.style.color = "gray";
          scoreElement.style.display = "inline-block";
          scoreElement.style.whiteSpace = "nowrap";
          scoreElement.innerHTML = `(Weightage: ${score})`;
          titleScoreLine.appendChild(scoreElement);
        }

        titleWrapper.appendChild(titleScoreLine);

        // Add tags in a separate div below
        if (tags && Array.isArray(tags) && tags.length > 0) {
          const tagsElement = document.createElement("div");
          tagsElement.className = "custom-tags";
          tagsElement.style.display = "block";
          tagsElement.style.marginTop = "5px";
          tagsElement.style.color = "grey";
          tagsElement.style.fontSize = "12px";
          tagsElement.innerHTML = `Tags: ${tags.join(", ")}`;
          titleWrapper.appendChild(tagsElement);
        }

        // Replace the entire content of titleElement (only for initial render or preview tab)
        titleElement.innerHTML = "";
        titleElement.appendChild(titleWrapper);

        // Debug log to confirm the final structure
        console.log(
          "Final - titleScoreLine.innerHTML:",
          titleScoreLine.innerHTML,
        );
      }
    };

    _creator.onSurveyInstanceCreated.add((sender, options) => {
      const survey = options.survey;

      // Initial rendering of questions
      survey.onAfterRenderQuestion.add((surveyInstance, renderOptions) => {
        renderQuestionElements(surveyInstance, renderOptions, false);
      });

      // Listen for modifications at the SurveyCreator level using onModified
      _creator.onModified.add((sender, options) => {
        console.log("Survey Modified:", options);

        // Check if the modification involves a question property change
        if (
          options.type === "PROPERTY_CHANGED" &&
          options.name &&
          (options.name === "score" || options.name === "tags")
        ) {
          const obj = options.target; // The question object
          const propertyName = options.name;
          const newValue = options.newValue;

          // Type guard to ensure obj has a name property
          if (
            obj &&
            typeof obj === "object" &&
            "name" in obj &&
            typeof obj.name === "string"
          ) {
            console.log(
              `Property ${propertyName} changed for object:`,
              obj,
              "New Value:",
              newValue,
            );

            // Get the current survey instance from the creator
            const survey = sender.survey;
            if (!survey) {
              console.log("Survey instance not found in creator");
              return;
            }

            // Find the corresponding question element in the DOM
            const question = survey.getQuestionByName(obj.name);
            if (question && question.htmlElement) {
              // Re-render the question with updated score/tags, preserving the title
              renderQuestionElements(
                survey,
                { question: obj, htmlElement: question.htmlElement },
                true,
              );
            } else {
              console.log("Question element not found for:", obj.name);
              // Fallback: Try to find the element in the DOM directly
              const questionElement = document
                .querySelector(`[data-name="${obj.name}"]`)
                ?.closest(".sd-question");
              if (questionElement) {
                renderQuestionElements(
                  survey,
                  { question: obj, htmlElement: questionElement },
                  true,
                );
              }
            }
          } else {
            console.log("Object does not have a valid name property:", obj);
          }
        }
      });
    });
    if (
      data
        ? (_creator.allowEditSurveyTitle = false)
        : (_creator.allowEditSurveyTitle = true)
    )
      _creator.showSaveButton = true;
    _creator.saveSurveyFunc = async (surveyNo, callback) => {
      const parsedData =
        data?.formData !== undefined && JSON.parse(data?.formData);
      if (
        currentUser?.tenantId !== 0 &&
        (parsedData?.title === "Timelines" || parsedData?.title === "Pledge")
      ) {
        toast.error(intl.formatMessage({ id: "Save action is disabled" }));
        callback(surveyNo, false);
        return;
      }
      const payload: assessmentCreateType = {
        id: data?.assessmentId,
        name: _creator.JSON["title"],
        status: "Active",
        tenantId: currentUser?.tenantId,
        assessmentFormRequestDto: {
          formData: _creator.text,
          version: "1",
          latest: true,
        },
        category: "",
      };
      if (!payload.name) {
        toast.error(
          intl.formatMessage({
            id: "Please enter the title for the Assessment",
          }),
        );
        callback(surveyNo, false);
        return;
      }
      try {
        if (!data) {
          payload.category = categoryRef.current as unknown as string;
          if (!payload.category) {
            toast.error(intl.formatMessage({ id: "Please select category" }));
            return;
          }
          setIsloader(true);
          const metricsRes = await createUpdateMetrics(
            mapPayloadForSaveMetricsCreation(
              JSON.parse(_creator.text)?.pages,
              categoryRef.current as unknown as string,
              currentUser?.tenantId,
            ),
            false,
          );
          if (metricsRes) {
            const text = replaceElementNamesWithKpiIds(
              JSON.parse(_creator.text),
              metricsRes?.data,
            );
            payload.assessmentFormRequestDto.formData = JSON.stringify(text);
          }
          const response = await createAssessment(payload);
          toast.success(
            intl.formatMessage({ id: "Assessment Created Successfully" }),
          );
        } else {
          payload.id = data?.assessmentId;
          payload.category = (state as any).category
            ? (state as any).category
            : "Electricity";
          // const metricsRes =await createUpdateMetrics(mapPayloadForSaveMetricsCreation(
          //   JSON.parse(_creator.text)?.pages,
          //   (state as any).category,
          //   currentUser?.tenantId
          // ),true)
          // if(metricsRes){
          //   console.log(metricsRes,"metricsRes");

          //   const text = replaceElementNamesWithKpiIds(JSON.parse(_creator.text),metricsRes?.data)
          //   payload.assessmentFormRequestDto.formData=JSON.stringify(text)
          // }
          const response = await updateAssessmentForm(payload);
          toast.success(
            intl.formatMessage({ id: "Assessment Updated Successfully" }),
          );
        }
        setIsloader(false);
        callback(surveyNo, true);
        navigate("/setup/assessments/list");
      } catch {
        toast.error(intl.formatMessage({ id: "Unable to save the form" }));
        setIsloader(false);
        callback(surveyNo, false);
      }
    };
    return _creator;
  }, [data, state, uniqueTags]);

  useEffect(() => {
    if (!data || !creator?.survey) return;

    console.log("Setting survey data...");
    creator.text = data.formData;
    if (
      state &&
      currentUser?.userName !== "admin" &&
      (state as any)?.tenantId === 0
    ) {
      creator.showSaveButton = false;
    }
  }, [creator, data]);
  // console.log( data.formData)
  return (
    <>
      {data ? (
        <div className="text-capitalize  h3 text-justify">
          {/* <FormattedMessage id="Assessment Title : " /> */}
          <div className="d-flex gap-10">
            <div>
              <button className="btn btn-success" type="button" disabled={true}>
                {data && (state as any)?.category
                  ? (state as any).category
                  : "Select Category"}
              </button>
            </div>
            {
              <p style={{ color: "rgb(25,179,148)" }}>
                {intl.formatMessage({ id: "Assessment Title : " })}
                {JSON.parse(data.formData)?.title}
              </p>
            }
          </div>
          <SurveyCreatorComponent creator={creator} />
        </div>
      ) : (
        <div>
          <div className="dropdown show">
            <button
              className="btn btn-success dropdown-toggle"
              type="button"
              id="dropdownMenuButton"
              data-bs-toggle="dropdown"
              aria-haspopup="true"
              aria-expanded="false"
            >
              {/* Select Category */}
              {category ? category : "Select Category"}
            </button>
            <div
              className="dropdown-menu"
              aria-labelledby="dropdownMenuButton"
              style={{ width: "165px" }}
            >
              {categoryList &&
                categoryList?.map((el) => (
                  <>
                    {currentUser?.tenantId !== 0 ? (
                      <>
                        {el.categoryValue !== "Timeline" &&
                          el.categoryValue !== "Pledge" && (
                            <>
                              <div key={el.id} className="dropdown-item">
                                <div className="form-check">
                                  <input
                                    className="form-check-input"
                                    type="radio"
                                    name="flexRadioDefault"
                                    value={el.categoryValue}
                                    onChange={handleChange}
                                    id={`flexRadioDefault${el.id}`}
                                  />
                                  <label
                                    className="form-check-label"
                                    htmlFor={`flexRadioDefault${el.id}`}
                                  >
                                    {el.categoryValue}
                                  </label>
                                </div>
                              </div>
                            </>
                          )}
                      </>
                    ) : (
                      <>
                        <div key={el.id} className="dropdown-item">
                          <div className="form-check">
                            <input
                              className="form-check-input"
                              type="radio"
                              name="flexRadioDefault"
                              value={el.categoryValue}
                              onChange={handleChange}
                              id={`flexRadioDefault${el.id}`}
                            />
                            <label
                              className="form-check-label"
                              htmlFor={`flexRadioDefault${el.id}`}
                            >
                              {el.categoryValue}
                            </label>
                          </div>
                        </div>
                      </>
                    )}
                  </>
                ))}
            </div>
          </div>
          <SurveyCreatorComponent creator={creator} />
        </div>
      )}
      {/* <SurveyCreatorComponent creator={creator} /> */}
    </>
  );
};
