import { FaAward } from "react-icons/fa";
import { useIsRTL } from "../../hooks/useIsRTL";
import { Rating } from "../../components/Rating";
import { useIntl } from "react-intl";
import badge from "/public/badge.svg";
import { toAbsoluteUrl } from "./Customization";
import { useQuery } from "@tanstack/react-query";
import { getDashboardYearScore } from "./apis";
import { useAuth } from "@/app/modules/auth";
import { Loader } from "@/app/components/Loader";
import { EmptyState } from "@/app/components/Error";
import { IoStarOutline } from "react-icons/io5";
// import { IoIosStar } from "react-icons/io";
import { IoIosStar, IoIosStarHalf, IoIosStarOutline } from "react-icons/io";
export const ESGBadge = () => {
  const { currentUser } = useAuth();
  const intl = useIntl();
  const {
    data: esgyear,
    isLoading: esgyearLoading,
    isError: isESGyearError,
  } = useQuery({
    queryKey: ["get-esg-score"],
    queryFn: () => getDashboardYearScore(currentUser?.tenantId),
  });

  if (esgyearLoading) return <Loader icon={true} />;
  if (isESGyearError) return <EmptyState isError />;

  const getStarRating = (score) => {
    const normalizedScore = Math.min(Math.max(score, 0), 100);
    const starValue = normalizedScore / 20;
    const fullStars = Math.floor(starValue);
    const hasHalfStar = starValue - fullStars >= 0.5;
    return { fullStars, hasHalfStar };
  };

  const renderStars = (score) => {
    const { fullStars, hasHalfStar } = getStarRating(score || 0);
    const starSize = 35;
    const totalStars = 5;
    const stars: JSX.Element[] = [];

    for (let i = 0; i < totalStars; i++) {
      if (i < fullStars) {
        stars.push(
          <IoIosStar
            key={i}
            size={starSize}
            className="text-warning"
            style={{ color: "#ffc107", transition: "all 0.3s ease" }}
          />,
        );
      } else if (i === fullStars && hasHalfStar) {
        stars.push(
          <IoIosStarHalf
            key={i}
            size={starSize}
            className="text-warning"
            style={{ color: "#ffc107", transition: "all 0.3s ease" }}
          />,
        );
      } else {
        stars.push(
          <IoIosStarOutline
            key={i}
            size={starSize}
            className="text-secondary"
            style={{ color: "#98a2b340", transition: "all 0.3s ease" }}
          />,
        );
      }
    }

    return stars;
  };

  const score = esgyear?.esgScore || 0;
  const starSize = 35;
  const starGap = 4;
  const totalStarWidth = 5 * starSize + 4 * starGap;

  return (
    <div className="d-flex align-items-center justify-content-center mx-auto flex-column flex-md-row">
      <div className="w-100">
        <div className="d-flex align-items-center justify-content-center h-100 p-4">
          <div className="d-flex flex-column text-center">
            <h1 className="fw-bold text-black">
              {intl.formatMessage({ id: "Score" })}
            </h1>
            <p className="fs-4 text-muted mt-1 fw-bold">
              as of{" "}
              {new Date().toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
              })}
            </p>
            <h1 style={{ fontSize: "4rem" }}>{score}</h1>
            <div className="d-flex flex-column text-black align-items-center">
              <div
                className="d-flex justify-content-center gap-1"
                style={{ width: `${totalStarWidth}px` }} // Fixed width for stars
              >
                {renderStars(score)}
              </div>
              <div
                className="mt-4 w-100"
                style={{ maxWidth: `${totalStarWidth}px` }} // Match star width
              >
                {/* <input
                  type="range"
                  min="0"
                  max="100"
                  value={score}
                  disabled // Read-only since it's for display
                  className=" h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                  style={{
                    accentColor: score > 0 ? "#4f46e5" : "#d1d5db", // Primary color if score > 0, gray if 0
                    height: "12px", // Consistent height
                    border: "1px solid #d1d5db", // Border always visible
                    background: score === 0 ? "#e5e7eb" : undefined, // Gray background when empty
                    width:"100%"
                  }}
                /> */}
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={score}
                  style={{
                    accentColor: score > 0 ? "#4f46e5" : "#d1d5db",
                    height: "12px",
                    border: "1px solid #d1d5db",
                    background: score === 0 ? "#e5e7eb" : undefined,
                    width: "100%",
                  }}
                  // onChange={(e) => setScore(Number(e.target.value))}
                  className=" h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
