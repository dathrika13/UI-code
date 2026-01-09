import { Survey } from "survey-react-ui";
import surveyJson from "./example.json";
import socialJson from "./social.json";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSurveyModel } from "../../hooks/useCreatorModel";

import "survey-core/defaultV2.min.css";
import clsx from "clsx";

const menuItems = [
  {
    title: "Environment",
    id: 0,
    data: surveyJson,
  },
  {
    title: "Social",
    id: 1,
    data: socialJson,
  },
  {
    title: "Governance",
    id: 2,
    data: surveyJson,
  },
  {
    title: "Review & Submit",
    id: 3,
    data: socialJson,
  },
];

const SurveyAttempt = () => {
  const [selectedData, setSelectedData] = useState<any>(null);

  const { model, isLoading } = useSurveyModel(selectedData);

  const [selectedIndex, setSelectedIndex] = useState(0);

  const [currentPage, setCurrentPage] = useState(0);

  useEffect(() => {
    setSelectedData(menuItems[0].data);
  }, []);

  const titles = useMemo(() => {
    if (!model) return [];
    const values: { title: string; subTitle: string }[] = [];
    model.pages.forEach((page) => {
      values.push({
        title: page.title || page.name,
        subTitle: page.description,
      });
    });

    return values;
  }, [model]);

  const component = useMemo(
    () => (model ? <Survey model={model} /> : null),
    [model]
  );

  /**
   * Function to handle Manual Navigation inside the
   */
  model?.onCurrentPageChanged.add((_, options) => {
    if (options.isPrevPage) {
      setCurrentPage(currentPage - 1);
    }
    if (options.isNextPage) {
      setCurrentPage(currentPage + 1);
    }
  });

  model?.onAfterRenderSurvey.add(() => {
    setCurrentPage(0);
  });

  const onExpandItem = useCallback((item: any) => {
    setSelectedIndex(item.id);
    setSelectedData(item.data);
  }, []);

  if (isLoading || !model) {
    return <h4>Loading....</h4>;
  }
  return (
    <div className="card p-2 mt-n20 d-flex flex-row">
      <div>
        {menuItems.map((item, index) => {
          const isExpanded = selectedIndex === item.id;
          return (
            <div key={index} className="p-2">
              <button
                onClick={() => onExpandItem(item)}
                className="btn text-gray-100 d-flex btn-light user-select-none align-items-center"
              >
                <i
                  className={clsx("bi fs-4 me-2", {
                    "bi-chevron-compact-down": isExpanded,
                    "bi-chevron-compact-right": !isExpanded,
                  })}
                ></i>
                <h4 className="m-0">{item.title}</h4>
              </button>
              {isExpanded && (
                <div className="stepper my-2 px-4 mw-100 mw-lg-450px py-5 card stepper-pills stepper-column d-flex flex-column flex-xl-row flex-row-fluid">
                  <div className="stepper-nav">
                    {titles.map((title, index) => {
                      const isEnd = titles.length - 1 === index;
                      const isCurrent = currentPage === index;
                      const isPending = index > currentPage;
                      const isCompleted = index < currentPage;
                      return (
                        <div
                          className={clsx("stepper-item", {
                            current: isCurrent,
                            completed: isCompleted,
                            pending: isPending,
                          })}
                          data-kt-stepper-element="nav"
                          key={index}
                        >
                          {/* begin::Wrapper*/}
                          <div className="stepper-wrapper">
                            {/* begin::Icon*/}
                            <div className="stepper-icon w-40px h-40px">
                              <i className="stepper-check fas fa-check"></i>
                              <span className="stepper-number">
                                {index + 1}
                              </span>
                            </div>
                            {/* end::Icon*/}

                            {/* begin::Label*/}
                            <div className="stepper-label">
                              <h3 className="stepper-title">{title.title}</h3>

                              <div className="stepper-desc fw-semibold">
                                {title.subTitle}
                              </div>
                            </div>
                            {/* end::Label*/}
                          </div>
                          {/* end::Wrapper*/}

                          {/* begin::Line*/}
                          {!isEnd && (
                            <div className="stepper-line h-40px"></div>
                          )}
                          {/* end::Line*/}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="ms-10 mt-10 w-100">{component}</div>
    </div>
  );
};

export default SurveyAttempt;
