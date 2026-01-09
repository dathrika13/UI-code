import { useState } from "react";
const OrgMenuCards = ({ tab, setTab, MENU_CARD, isShowGenInfo }) => {
  return (
    <>
      <div className="row d-flex flex-wrap gap-5 justify-content-between ">
        {MENU_CARD.map((el, i) => (
          <>
            <div
              key={el.title}
              className="col-lg-3 col-md-4 col-sm-12 text-center align-item-center cursor-pointer "
            >
              <div
                className="card hover-elevate-up  parent-hover d-flex align-items-center p-0"
                onClick={() => {
                  if (i <= 2) {
                    if (isShowGenInfo?.data?.isLeaf && i === 2) {
                      setTab(0);
                    } else {
                      setTab(i + 1);
                    }
                  } else {
                    setTab(0);
                  }
                }}
                style={{
                  width: "160px",
                  height: "100px",
                  opacity: !isShowGenInfo?.data?.isLeaf
                    ? i > 1
                      ? 0.3
                      : 1
                    : i > 1
                      ? 0.3
                      : 1,
                }}
              >
                <div className="card-body align-items p-0 py-3">
                  <div className="svg-icon fs-1"> {el.icon}</div>
                  <span className="ms-3 ">{el.title}</span>
                </div>
              </div>
            </div>
          </>
        ))}
      </div>
    </>
  );
};
export default OrgMenuCards;
