import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../../auth";
import { fetchKpiData } from "../api";
import { Loader } from "@/app/components/Loader";
import { EmptyState } from "@/app/components/Error";
import { useEffect, useMemo } from "react";

const questionsAndAnswers = [
  {
    question: "tage one",
    answer: "1312",
  },
  {
    question: "tage 2",
    answer: "2353",
  },
  {
    question: "tage 3",
    answer: "387",
  },
];

export function KpiData({
  setSelectItem,
  filters,
  selectedItem,
  kpiFetch,
}: {
  setSelectItem: any;
  filters: BaseDashboardFilters;
  selectedItem: any;
  kpiFetch: any;
}) {
  const { currentUser } = useAuth();
  const i = 1;
  const {
    data: kpiResult,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: [`${"kpi-dasboard"}`, filters],
    queryFn: () => fetchKpiData(currentUser, filters.year),
    // enabled: Boolean(filters.year),
    // refetchOnWindowFocus: false,
    structuralSharing: false,
  });

  useEffect(() => {
    RefatchAPi();
  }, [kpiFetch]);

  const RefatchAPi = async () => {
    const response = await refetch();
  };

  const questionsAndAnswers = useMemo(() => {
    const tagAns =
      kpiResult &&
      Object.entries(kpiResult).map(([question, answer]) => ({
        question,
        answer,
      }));

    const tenantId = currentUser?.tenantId; // Example tenantId
    const transformedData: any =
      tagAns &&
      tagAns?.map((item, index) => ({
        id: index + 1, // Generate a unique ID (starting from 1)
        tenantId: tenantId, // Use the provided tenantId
        tag: item.question, // Use the question as the tag
        tagOrder: index + 1, // Generate a tagOrder (starting from 1)
      }));

    return { dashbord: tagAns, orderlist: transformedData };
  }, [kpiResult, filters, selectedItem]);

  useEffect(() => {
    if (questionsAndAnswers) {
      setSelectItem(questionsAndAnswers?.orderlist);
    }
  }, [kpiResult]);

  if (isLoading) return <Loader />;
  if (isError) return <EmptyState isError />;
  return (
    <div className="scrollable-container">
      {/* <h1 className="text-center mb-4">Questions and Answers</h1> */}
      <div className="row">
        {questionsAndAnswers?.dashbord &&
          questionsAndAnswers?.dashbord?.map(
            (item, index) =>
              item.question !== "message" && (
                <div key={index} className="col-6 mb-4">
                  <div className="d-flex  justify-content-between fw-bold">
                    <p> {item.question}</p>
                    <p>{item.answer}</p>
                  </div>
                  <div
                    className="progress"
                    style={{
                      backgroundColor: "#FCDADA",
                      height: 5,
                      color: "",
                    }}
                  >
                    <div
                      role="progressbar"
                      className="progress-bar"
                      aria-valuenow={0}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    ></div>
                  </div>
                </div>
              ),
          )}
      </div>
    </div>
  );
}
