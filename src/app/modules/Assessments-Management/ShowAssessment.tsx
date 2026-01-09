import { useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { CreateSurvey } from "./CreateSurvey";
import { generateJSON } from "./generateQuestions";
import startCase from "lodash/startCase";
import { useGetAssessmentFormById } from "./assessments-api/api";
import { Model, Serializer } from "survey-core";
import { Survey } from "survey-react-ui";
export const ShowAssessment = ({ assessments = [] }: { assessments: any }) => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const view = searchParams.get("view");
  const [matchedAssessment, setMatchedAssessment] = useState<any>(null);

  const {
    data: assessmentById,
    isError,
    isLoading,
  } = useGetAssessmentFormById(id);
  useEffect(() => {
    if (!id) return;
    const item = assessments.find(
      (assessment: any) => assessment.id === Number(id),
    );
    setMatchedAssessment(item);
  }, [assessments, id]);

  const data = useMemo(() => {
    if (!assessmentById) return;
    return generateJSON(startCase(assessmentById.name ?? ""));
  }, [assessmentById]);
  const survey = useMemo(() => {
    if (!assessmentById) return null;
    Serializer.addProperty("question", {
      name: "score",
      type: "number",
      default: 0,
    });
    Serializer.addProperty("question", {
      name: "tags",
      type: "multiplevalues",
      choices: ["Critical", "Optional", "Reference", "Example"],
      category: "general",
      default: [],
      visibleIndex: 4,
      isArray: true,
    });
    const model = new Model(assessmentById?.data?.formData);
    model.onAfterRenderQuestion.add((sender, options) => {
      const surveyQuestion = options.question;
      const score = surveyQuestion.score; // Custom property: score
      const tags = surveyQuestion.tags; // Custom property: tags (array of strings)
      const titleElement = options.htmlElement.querySelector(
        ".sd-question__title",
      );

      if (titleElement) {
        // Append score next to the title
        if (score) {
          const scoreElement = document.createElement("span");
          scoreElement.style.marginLeft = "10px";
          scoreElement.style.color = "gray";
          scoreElement.innerHTML = `(Weightage: ${score})`;
          titleElement.appendChild(scoreElement);
        }

        // Append tags below the question title (within titleElement)
        if (tags && Array.isArray(tags) && tags.length > 0) {
          const tagsElement = document.createElement("div");
          tagsElement.style.marginTop = "5px";
          tagsElement.style.color = "gray";
          tagsElement.style.fontSize = "12px";
          tagsElement.style.paddingTop = "3px";
          tagsElement.innerHTML = `Tags: ${tags.join(", ")}`;
          titleElement.appendChild(tagsElement); // Add to titleElement, not options.htmlElement
        }
      }
    });
    // Set survey to readonly mode
    model.mode = "display"; // Makes it readonly
    model.showCompletedPage = false; // Hide completion page
    return model;
  }, [assessmentById]);
  if (!assessmentById) return null;
  if (view) {
    console.log(survey, "survey", assessmentById);
    return survey && <Survey model={survey} />;
  }
  return <CreateSurvey data={assessmentById?.data} />;
};
