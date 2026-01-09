import { PageTitle } from "@/_metronic/layout/core";
import "survey-core/defaultV2.min.css";
import "survey-creator-core/survey-creator-core.min.css";
import {
  useAssignAssessment,
  useCreateAssessment,
  useGetLookup,
} from "@/app/modules/Assessments-Management/assessments-api/api";
import { useAuth } from "@/app/modules/auth";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import toast from "react-hot-toast";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { SurveyCreator, SurveyCreatorComponent } from "survey-creator-react";
import { useIntl } from "react-intl"; // Add this import

function CreateAssessmentsFromMetrics() {
  const intl = useIntl(); // Add this hook
  const { currentUser, setIsloader } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const params = useParams();
  const categoryRef = useRef<any>();
  const [category, setCategory] = useState("");
  const { mutateAsync: createAssessment } = useCreateAssessment();
  const { mutateAsync: assignAssessmentAPI } = useAssignAssessment();

  const { data: categoryList } = useGetLookup(
    currentUser?.tenantId,
    "ASSESSMENT_CATEGORY",
  );

  const handleChange = (event) => {
    setCategory(event.target.value);
    categoryRef.current = event.target.value;
  };

  const assignAssessmentsCall = useCallback(
    async (data) => {
      const start = new Date().getTime();
      const end = (state as any)?.dueDate.getTime();
      const payload: assignAssessmentType = {
        supplierList: [currentUser?.tenantId!!],
        assessmentIdList: [data.data],
        tenantId: currentUser?.tenantId,
        start: start,
        end: end,
        notificationName: "0-ASSIGNASSESSMENT",
        duration: 1,
        frequency: "monthly",
      };
      try {
        const response = await assignAssessmentAPI(payload);
        console.log("assigned assessments", response);
        // toast.success("Assessment assigned  successfully");
        if (response.data) {
          navigate("/my-request/autofill-status", {
            state: { assignedRes: response.data, assessmentId: data.data },
          });
        }
      } catch (error: unknown) {
        toast.error((error as any)?.message);
      }
    },
    [currentUser, state],
  );

  const creator = useMemo(() => {
    const _creator = new SurveyCreator({
      showPreviewTab: true,
      showLogicTab: false,
      showJSONEditorTab: false,
      isAutoSave: false,
    });
    _creator.showSaveButton = true;
    _creator.saveSurveyFunc = async (surveyNo, callback) => {
      const payload: assessmentCreateType = {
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
          intl.formatMessage({ id: "Please_Enter_Title_Assessment" }),
        );
        callback(surveyNo, false);
        return;
      }
      try {
        payload.category = categoryRef.current as unknown as string;
        if (!payload.category) {
          toast.error(intl.formatMessage({ id: "Please_Select_Category" }));
          return;
        }
        setIsloader(true);
        const response = await createAssessment(payload);
        toast.success(
          intl.formatMessage({ id: "Assessment_Created_Successfully" }),
        );
        if (response?.data && params.place === "request") {
          console.log("created assessments", response);
          assignAssessmentsCall(response?.data);
        } else {
          navigate("/metrics/list");
        }
        callback(surveyNo, true);
      } catch {
        toast.error(intl.formatMessage({ id: "Unable_To_Save_Form" }));
        callback(surveyNo, false);
      } finally {
        setIsloader(false);
      }
    };
    return _creator;
  }, [currentUser, intl]);

  useEffect(() => {
    if (!state) return;
    creator.text = (state as any)?.item;
    if (params.place === "request") {
      setCategory("Questionnaire");
      categoryRef.current = "Questionnaire";
    }
  }, [creator, state, params]);

  return (
    <>
      <div>
        <PageTitle
          breadcrumbs={[
            {
              title: intl.formatMessage({ id: "Metric_List" }),
              path: "/metrics/list",
              isActive: false,
              isSeparator: false,
            },
          ]}
        >
          {/* <FormattedMessage id="Update User" /> */}
          {intl.formatMessage({ id: "Create_Metric_Assessment" })}
        </PageTitle>
        <div className="dropdown show">
          <button
            className="btn btn-success dropdown-toggle"
            type="button"
            id="dropdownMenuButton"
            data-bs-toggle="dropdown"
            aria-haspopup="true"
            aria-expanded="false"
          >
            {category
              ? category
              : intl.formatMessage({ id: "Select_Category" })}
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
      {/* <SurveyCreatorComponent creator={creator} /> */}
    </>
  );
}

export default CreateAssessmentsFromMetrics;
