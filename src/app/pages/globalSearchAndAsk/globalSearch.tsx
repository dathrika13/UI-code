import { KTCard } from "@/_metronic/helpers";
import Suppliers from "@/app/modules/apps/suppliers";
import MetricsAndRecomedationsSupplier from "@/app/modules/apps/suppliers/MetricsAndRecomedationsSupplier";
import DocumentRepository from "@/app/modules/documentRepository";
import React, { useEffect, useMemo, useState } from "react";
import { FaPaperclip } from "react-icons/fa";
import {
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import AssessmentCard from "./AssessmentsCard";
import { useAuth } from "@/app/modules/auth";
import { useQuery } from "@tanstack/react-query";
import { fetchSuppliersList } from "@/app/modules/apps/suppliers/api";
import { useContextService } from "@/app/hooks/useContextService";

const GlobalSearch = () => {
  const [search, setSearch] = useState("");
  const [screen, setScreen] = useState("");
  const location = useLocation();
  const navigate = useNavigate();
  const [showMetrics, setShowMetrics] = useState<boolean>(false);
  const { currentUser } = useAuth();
  const [message, setMessage] = useState("");
  const [activeCard, setActiveCard] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const { data: UserDetails } = useContextService(currentUser?.userName);
  const PARAMS = useMemo(() => {
    return {
      id: currentUser?.tenantId,
      displayName: UserDetails?.companyName,
    };
  }, [currentUser, UserDetails]);
  const [params, setPARAMS] = useState(PARAMS);
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: [`suppliers Data`],
    queryFn: () => fetchSuppliersList("suppliers"),
    refetchOnWindowFocus: false,
    refetchInterval: 100000,
  });
  const [cards] = useState([
    "Show Metrics",
    "Show Recommendations",
    "Generate Reports",
    "Insights",
    "More",
  ]);

  const handleCardClick = (index) => {
    setActiveCard(activeCard === index ? null : index);
  };

  const updateQueryParam = (searchValue) => {
    const params = new URLSearchParams(location.search);
    params.set("page", searchValue);
    if (searchParams.get("place")) {
      params.delete("place");
    }
    navigate(`${location.pathname}?${params.toString()}`, { replace: true });
  };
  useEffect(() => {
    setScreen("request");
    updateQueryParam("request");
  }, []);
  const handleChange = (e) => {
    setSearch(e.target.value);
    setScreen("");
  };

  const handleSearch = () => {
    // Check if the search matches "metrics" condition

    if (
      search.includes("Metrics") ||
      search.includes("metric") ||
      search.includes("metrics")
    ) {
      // Only update PARAMS if "metrics" condition is met
      const matchingData = searchSupplierData(search, data?.data);
      if (matchingData.length > 0) {
        const { id, displayName } = matchingData[0]; // Use the first match or customize the logic
        setPARAMS((prevParams) => ({
          ...prevParams,
          id,
          displayName,
        }));
      } else {
        if (search.toLowerCase().includes("my")) {
          setPARAMS({
            id: currentUser?.tenantId,
            displayName: currentUser?.firstName + " " + currentUser?.lastName,
          });
        } else {
          setPARAMS({
            id: undefined,
            displayName: "This supplier doesn't exist",
          });
        }
      }
      setScreen("Metrics");
      updateQueryParam("Metrics");
    } else if (search.includes("supplier") || search.includes("suppliers")) {
      setScreen("supplier");
      updateQueryParam("suppliers");
    } else if (
      search.includes("engagement") ||
      search.includes("engagements") ||
      search.includes("Engagements") ||
      search.includes("Engagement")
    ) {
      setScreen("engagement");
      updateQueryParam("engagement");
    } else if (
      search.includes("recommendations") ||
      search.includes("recommendation") ||
      search.includes("Recommendation")
    ) {
      setScreen("recommendation");
      updateQueryParam("reccomendation");
    } else if (
      search.includes("report") ||
      search.includes("Report") ||
      search.includes("Reports") ||
      search.includes("reports")
    ) {
      setScreen("reports");
      updateQueryParam("reports");
    } else if (
      search.toLowerCase().includes("request") ||
      search.toLowerCase().includes("my request")
    ) {
      setScreen("request");
      updateQueryParam("request");
    }
  };
  const handleAttachDocument = () => {
    setScreen("datahub");
    updateQueryParam("attach-document");
  };
  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };
  return (
    <div>
      <div className="mb-3">
        {/* <label htmlFor="help" className="form-label fs-1 fw-bold mb-3">
          How can I help?
        </label>
        <div className="d-flex">
          <input
            type="email"
            className="form-control"
            id="help"
            placeholder="name@example.com"
            name="search"
            value={search}
            onChange={handleChange}
          />
          <button className="btn btn-secondary" onClick={handleSearch}>
            Search
          </button>
        </div> */}
        <div className="col-12">
          {/* <div className="col-12 text-center ">
            <h1 style={{ fontSize: "2rem", marginTop: screen ? "1vh" : "8vh" }}>
              How Can I Help?
            </h1>
          </div> */}
          <div
            className={`d-flex justify-content-center mt-${screen ? 0 : 20}`}
          >
            {/* <div
              className="d-flex flex-column p-1 rounded-4 h-100 w-50"
              style={{ backgroundColor: "#d4d4d442" }}
            >
              <input
                type="text"
                placeholder="Ask anything"
                className="form-control border-0 "
                style={{ backgroundColor: "#d4d4d400" }}
                name="search"
                value={search}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
              />
              <FaPaperclip
                onClick={handleAttachDocument}
                className=" mt-1 fs-1 mx-2 cursor-pointer text-start"
                style={{ color: "#99a1b7" }}
              />
            </div> */}
          </div>
          {/* <div className="mt-4 d-flex justify-content-center">
            <div className="row gx-3 gy-2">
              {cards.map((card, index) => (
                <div key={index} className="col-auto">
                  <div
                    onClick={() => handleCardClick(index)}
                    style={{
                      cursor: "pointer",
                      minWidth: "100px",
                      minHeight: "50px",
                      border:
                        activeCard === index
                          ? "2px solid #0d6efd"
                          : "1px solid #dee2e6",
                      boxShadow:
                        activeCard === index
                          ? "0 0.5rem 1rem rgba(0,0,0,0.15)"
                          : "none",
                      transition: "all 0.3s ease",
                      backgroundColor:
                        activeCard === index ? "#f2f3ed" : "#f2f3ed",
                      borderRadius: "12px", // Smooth rounded corners
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: "5px 1px",
                    }}
                    className="card text-center"
                  >
                    <div className="card-body p-2">
                      <p
                        className="mb-0 fw-medium"
                        style={{ fontSize: "14px", whiteSpace: "nowrap" }}
                      >
                        {card}
                        {index === cards.length - 1 && (
                          <span className="ms-2" style={{ fontSize: "1.2em" }}>
                            •••
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div> */}
        </div>
        {/* <div><button onClick={handleAttachDocument}>attach</button></div> */}
        {screen === "supplier" && (
          <MetricsAndRecomedationsSupplier
            metricsInfo={params}
            setShowMetrics={setShowMetrics}
          />
        )}
        {screen === "engagement" && (
          <MetricsAndRecomedationsSupplier
            metricsInfo={params}
            setShowMetrics={setShowMetrics}
          />
        )}
        {screen === "Metrics" && (
          <MetricsAndRecomedationsSupplier
            metricsInfo={params}
            setShowMetrics={setShowMetrics}
          />
        )}
        {screen === "recommendation" && (
          <MetricsAndRecomedationsSupplier
            metricsInfo={params}
            setShowMetrics={setShowMetrics}
          />
        )}
        {screen === "request" && (
          <MetricsAndRecomedationsSupplier
            metricsInfo={params}
            setShowMetrics={setShowMetrics}
          />
        )}
        {/* {screen === "DocumentRepository" && <DocumentRepository />} */}
        {screen === "datahub" && (
          <MetricsAndRecomedationsSupplier
            metricsInfo={params}
            setShowMetrics={setShowMetrics}
          />
        )}

        {screen === "reports" && <AssessmentCard />}
      </div>
    </div>
  );
};

export default GlobalSearch;
function searchSupplierData(sentence, dataArray) {
  const lowerCaseSentence = sentence.toLowerCase();
  const requiredKeywords = ["metrics", "metric"];
  const optionalKeywords = ["me", "my", "supplier", "suppliers"];

  const includesRequiredKeywords = requiredKeywords.some((keyword) =>
    lowerCaseSentence.includes(keyword),
  );
  const includesOptionalKeywords = optionalKeywords.some((keyword) =>
    lowerCaseSentence.includes(keyword),
  );
  if (includesRequiredKeywords && includesOptionalKeywords) {
    const filterData = dataArray.filter((item, i) => {
      const { name, displayName, pcFirstName } = item;
      return (
        (name && lowerCaseSentence.includes(name.toLowerCase())) ||
        (displayName &&
          lowerCaseSentence.includes(displayName.toLowerCase())) ||
        (pcFirstName && lowerCaseSentence.includes(pcFirstName.toLowerCase()))
      );
    });
    return filterData;
  }
  return [];
}
