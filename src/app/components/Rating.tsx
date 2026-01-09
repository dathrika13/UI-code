import { CSSProperties } from "react";
import { KTSVG } from "../../_metronic/helpers";

export const Rating = ({
  rating,
  starStyle,
}: {
  rating: number;
  starStyle?: CSSProperties;
}) => {
  return (
    <div className="rating justify-content-between">
      {Array.from({ length: rating })
        .map((_, i) => i + 1)
        .map((key) => {
          return (
            <div key={key} className="rating-label checked">
              <KTSVG style={starStyle} path="/media/icons/duotune/general/gen029.svg" />
            </div>
          );
        })}

      {Array.from({ length: 5 - rating })
        .map((_, i) => i + 1)
        .map((key) => {
          return (
            <div key={key} className="rating-label">
              <KTSVG style={starStyle} path="/media/icons/duotune/general/gen029.svg" />
            </div>
          );
        })}
    </div>
  );
};
