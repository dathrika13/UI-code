import { useParams } from "react-router-dom";
import { CreateSurvey } from "../../../modules/Assessments-Management/CreateSurvey";
import { useEffect, useMemo, useState } from "react";
import { generateJSON } from "../../../modules/Assessments-Management/generateQuestions";
import startCase from "lodash/startCase";

const PreviewTemplate = ({ assessments }: { assessments: any }) => {
  const { id } = useParams();
  const [matchedAssessment, setMatchedAssessment] = useState<any>(null);

  useEffect(() => {
    if (!id) return;
    const item = assessments.find(
      (assessment: any) => assessment.id === Number(id),
    );
    setMatchedAssessment(item);
  }, [assessments, id]);

  const data = useMemo(() => {
    if (!matchedAssessment) return;
    return generateJSON(startCase(matchedAssessment.title ?? ""));
  }, [matchedAssessment]);

  if (!matchedAssessment || !data) return null;
  const newData = {
    id: 15,
    version: "1",
    assessmentId: 1,
    latest: true,
    formData: JSON.stringify(data),
  };
  return <CreateSurvey data={newData} />;
};

export default PreviewTemplate;
