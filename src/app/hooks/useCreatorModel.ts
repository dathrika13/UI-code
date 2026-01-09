import get from "lodash.get";
import { useEffect, useState } from "react";
import { Model } from "survey-core";

export const useSurveyModel = (modelJson: any) => {
  const [model, setModel] = useState<Model>();

  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!model) {
      setModel(new Model({}));
      return;
    }
    setIsLoading(true);
    const modelPages = get(modelJson, "pages", []);
    const transformedPages = modelPages.map((page: any) => {
      (page.elements || []).map((element: any) => {
        if (element.type === "rating") {
          element["displayMode"] = "buttons";
        }

        return element;
      });
      return page;
    });

    modelJson["pages"] = transformedPages;

    const _model = new Model(modelJson);

    _model.showTitle = false;

    // _model.showNavigationButtons = false;

    setModel(_model);
    setIsLoading(false);
  }, [modelJson]);

  return { model: model, isLoading };
};
