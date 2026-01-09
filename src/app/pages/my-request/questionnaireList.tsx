import { KTCard } from "@/_metronic/helpers";
import { PageTitle } from "@/_metronic/layout/core";
import { TableGridComponent } from "@/app/components/TableGrid";
import { ColumnConfiguration } from "@/app/components/TableGrid/types";
import React, { useMemo } from "react";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import { MdOutlineAddCircle } from "react-icons/md";
import { RiDeleteBin5Line } from "react-icons/ri";
import { useIntl } from "react-intl";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useCreateMetric, useGetKpiList } from "../kpi-metrics/apis/api";
import { useAuth } from "@/app/modules/auth";
import { FormValues } from "../kpi-metrics/component/metricSchema";

const QuestionnaireList = () => {
  const intl = useIntl();
  const { state } = useLocation();
  const navigate = useNavigate();
  const { currentUser, setIsloader } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const page = searchParams.get("page");
  const updateQueryParam = (searchValue) => {
    const updatedParams = new URLSearchParams(searchParams);
    updatedParams.set("page", searchValue);
    if (searchParams.get("request") && typeof +searchParams.get("request")!!) {
      updatedParams.set("request", "");
    }
    if (searchParams.get("place") === "create-request") {
      updatedParams.set("place", "request");
    }
    setSearchParams(updatedParams);
  };
  console.log("page", page);
  const {
    data: KPILISTDATA,
    isLoading,
    refetch,
  } = useGetKpiList(currentUser?.tenantId);

  //create metrics then create assessments assign the assessment then
  //  auto fill the assessments and save the assessments
  const handleCreateAssessments = async () => {
    const updatedSurveyQuestions = (state as any)?.updatedSurveyQuestions;
    if (!updatedSurveyQuestions) return;

    try {
      setIsloader(true);
      if (updatedSurveyQuestions?.length > 0) {
        // 1. Create Metrics
        const metricsPayload = {
          requestId: "",
          kpis: updatedSurveyQuestions,
        };
        // const response = await createMetric(metricsPayload);

        // if (!response) throw new Error("Failed to create metrics");
      }

      // 2. Refetch KPI List & Ensure Data is Updated
      const updatedKpiList = await refetch();

      if (!updatedKpiList?.data)
        throw new Error("Failed to fetch updated KPI list");

      // 3. Filter & Format Questions
      const metricsForAssessments = FilterQuestionFromListAterCreateMetrics(
        (state as any).uploadedQuestion,
        updatedKpiList.data, // Use fresh KPI data
      );

      const surveyJSFormatQuestion = FormatQuestionForServeyJs(
        metricsForAssessments,
        (state as any).title,
      );

      // 4. Navigate with Updated Data
      const today = new Date();
      today.setMonth(today.getMonth() + 1);
      navigate("/my-request/questionnaire-assessments/request", {
        state: { item: JSON.stringify(surveyJSFormatQuestion), dueDate: today },
      });
    } catch (error) {
      console.error("Error creating metrics:", error);
    } finally {
      setIsloader(false);
    }
  };

  const columnConfig = useMemo(
    (): ColumnConfiguration<QuestionDataType>[] => [
      {
        id: "question",
        title: intl.formatMessage({ id: "Question" }),
        render: function (item, items, index, isLoading) {
          if (isLoading) return <span>--</span>;

          return <span className="fs-6 fw-normal">{item?.question}</span>;
        },
        sort: {
          value: (value) => value?.question,
        },
      },
    ],
    [intl],
  );
  return (
    <div>
      <KTCard>
        <PageTitle
          breadcrumbs={[
            {
              title: intl.formatMessage({ id: "Create Request" }),
              path: "/my-request/create-metric-assessments",
              isActive: false,
              isSeparator: false,
            },
          ]}
        >
          {/* <FormattedMessage id="Update User" /> */}
          Uploaded Questions
        </PageTitle>
        <TableGridComponent<QuestionDataType>
          items={(state as any).uploadedQuestion ?? []}
          columnConfig={columnConfig}
          isSelectable={false}
          Pagination={true}
          isSearchFilter={false}
          messages={{
            error: (
              <>
                <h3> {intl.formatMessage({ id: "No Records Found" })}</h3>
                <p>
                  {intl.formatMessage({
                    id: "Please Add Data To Display Here",
                  })}
                </p>{" "}
              </>
            ),
            empty: (
              <>
                <h3> {intl.formatMessage({ id: "No Records Found" })}</h3>
                <p>
                  {intl.formatMessage({
                    id: "Please Add Records To Display Here",
                  })}
                </p>{" "}
              </>
            ),
          }}
          actions={[
            {
              component: (
                <div>
                  <div
                  // style={{ display: "inline-block" }}
                  //   onMouseEnter={handleMouseEnterCreate}
                  //   onMouseLeave={handleMouseLeaveCreate}
                  >
                    <OverlayTrigger
                      placement="bottom"
                      overlay={
                        <Tooltip id="Create Assessment">
                          {intl.formatMessage({ id: "Create Assessment" })}
                        </Tooltip>
                      }
                    >
                      <div
                        className="global-button add-button mx-2 text-center"
                        onClick={handleCreateAssessments}
                      >
                        <MdOutlineAddCircle size={24} />
                        <span className="fs-6 ps-2">
                          {" "}
                          {intl.formatMessage({ id: "Assessment" })}
                        </span>
                      </div>
                    </OverlayTrigger>
                  </div>
                </div>
              ),
            },
          ]}
        />
      </KTCard>
    </div>
  );
};

export default QuestionnaireList;
function FilterQuestionFromListAterCreateMetrics(
  questionList: QuestionDataType[],
  kpiList: FormValues[],
): FormValues[] {
  return kpiList.filter((kpi) =>
    questionList.some((q) => q.question === kpi.kpiName),
  );
}

function FormatQuestionForServeyJs(question: FormValues[], title: string) {
  const data = question?.map((el) => {
    return {
      title: el?.kpiName,
      type: +el?.kpiType === 8 ? "boolean" : "text",
      name: el?.kpiId!!.toString(),
    };
  });
  const formatedAssessments = {
    title: title,
    logoPosition: "right",
    pages: [
      {
        name: "page1",
        elements: data,
      },
    ],
  };
  return formatedAssessments;
}
