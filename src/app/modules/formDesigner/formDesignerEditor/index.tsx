import { useLocation, useNavigate } from "react-router-dom";
import { SurveyCreatorComponent, SurveyCreator } from "survey-creator-react";
import { KTCard } from "../../../../_metronic/helpers";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import "survey-core/defaultV2.min.css";
import "survey-creator-core/survey-creator-core.min.css";
import { PageTitle } from "../../../../_metronic/layout/core";
import { useMutation } from "@tanstack/react-query";
import { fetchEditFormJsonData } from "../api";
import toast from "react-hot-toast";
import { getcontextApiCall } from "@/app/pages/notification/api";
import { useAuth } from "../../auth";
import { useGetLookup } from "../../Assessments-Management/assessments-api/api";
import { useIntl } from "react-intl";

const FormDesigner = () => {
  const intl = useIntl();

  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const { state } = useLocation();

  const isEditMode = useMemo(() => !!state, [state]);
  const [title, setTitle] = useState("Create a New Form");
  const [contextData, setContextData] = useState<any>(null);
  const categoryRef = useRef();
  const [category, setCategory] = useState("");
  const handleChange = (event) => {
    setCategory(event.target.value);
    categoryRef.current = event.target.value;
  };
  const contextApiCall = useCallback(async () => {
    const contextApiCallData = await getcontextApiCall({
      currentUserName: currentUser?.userName ? currentUser?.userName : "",
    });
    setContextData(contextApiCallData);
  }, [currentUser?.userName]);

  const { mutateAsync: createAForm } = useMutation({
    mutationKey: ["create-form-designer"],
    mutationFn: async (data: {
      title: string;

      formDesignerJson: any[];
      isEditMode?: boolean;
      formCategory: string;
      tenantId: number | string;
    }) => {
      return fetchEditFormJsonData(data);
    },
  });
  // Category list
  const { data: categoryList } = useGetLookup(
    currentUser?.tenantId,
    "FORM_DESIGNER_CATEGORY",
  );
  useEffect(() => {
    contextApiCall();
  }, [currentUser]);

  const creator = useMemo(() => {
    const _creator = new SurveyCreator({
      showPreviewTab: true,
      showLogicTab: false,
      showJSONEditorTab: false,
      isAutoSave: false,
    });

    if (state && (state as any)?.status !== "Active") {
      _creator.readOnly = true;
      toast.error(
        intl.formatMessage({ id: "Inactive forms are non-editable" }),
      );
    }

    if (state && !(state as any).editMode) {
      _creator.readOnly = true;

      _creator.activeTab = "test";
    }

    _creator.showSaveButton = true;
    _creator.saveSurveyFunc = async (surveyNo, callback) => {
      const payload = {
        title: _creator.JSON?.["title"],
        formCategory: _creator.JSON?.["title"],
        tenantId: contextData?.tenantId,
        formDesignerJson: [{ metaData: _creator.text }],
        isEditMode,
        formId: (state as any)?.id,
      };

      if (!payload.title) {
        toast.error(
          intl.formatMessage({ id: "Please enter the title for the form" }),
        );
        callback(surveyNo, false);
        return;
      }

      try {
        await createAForm(payload);
        if (isEditMode) {
          toast.success(intl.formatMessage({ id: "Updated the form" }));
        } else {
          toast.success(
            intl.formatMessage({ id: "Form Created Successfully" }),
          );
        }
        callback(surveyNo, true);
        navigate("/setup/form");
      } catch {
        toast.error(intl.formatMessage({ id: "Unable to save the form" }));
        callback(surveyNo, false);
      }
    };

    if (state) {
      const prevJSONData = (state as any)?.formDesignerJson[0]?.metaData;
      _creator.text = prevJSONData;

      //setTitle(`Update ${(state as any).title}`);
      setTitle("Update Form");
    }

    return _creator;
  }, [state, contextData, isEditMode, createAForm, navigate]);

  return (
    <KTCard>
      <PageTitle
        breadcrumbs={[
          {
            title: "Forms List",
            path: "/setup/form",
            isActive: true,
            isSeparator: false,
          },
        ]}
      >
        {title}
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
          Select Category
        </button>
        <div
          className="dropdown-menu"
          aria-labelledby="dropdownMenuButton"
          style={{ width: "165px" }}
        >
          {categoryList &&
            categoryList?.map((el) => (
              <div key={el.id} className="dropdown-item">
                <div className="form-check">
                  <input
                    className="form-check-input"
                    type="radio"
                    name="flexRadioDefault"
                    id="flexRadioDefault1"
                    value={el.categoryValue}
                    onChange={handleChange}
                  />
                  <label
                    className="form-check-label"
                    htmlFor="flexRadioDefault1"
                  >
                    {el.categoryValue}
                  </label>
                </div>
              </div>
            ))}
        </div>
      </div>
      <SurveyCreatorComponent creator={creator} />
    </KTCard>
  );
};

export default FormDesigner;
