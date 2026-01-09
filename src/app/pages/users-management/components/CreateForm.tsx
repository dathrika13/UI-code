import { SurveyCreatorComponent, SurveyCreator } from "survey-creator-react";

import { PageTitle } from "../../../../_metronic/layout/core";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useMutation } from "@tanstack/react-query";

import "survey-core/defaultV2.min.css";
import "survey-creator-core/survey-creator-core.min.css";
import {
  fetchEditFormJsonData,
  useGetFormByCategory,
} from "../../../modules/formDesigner/api";
import { FormattedMessage } from "react-intl";
import { getcontextApiCall } from "../../notification/api";
import { useAuth } from "@/app/modules/auth";

export const CreateForm = () => {
  const [contextData, setContextData] = useState<any>(null);
  const { currentUser } = useAuth();

  const contextApiCall = async () => {
    const contextApiCallData = await getcontextApiCall({
      currentUserName: currentUser?.userName ? currentUser?.userName : "",
    });
    setContextData(contextApiCallData);
  };

  const { mutateAsync: createAForm } = useMutation({
    mutationKey: ["create-form-designer"],
    mutationFn: async (data: {
      title: string;
      formDesignerJson: any[];
      isEditMode?: boolean;
      formCategory: string;
      tenantId: number | string;
    }) => {
      try {
        await contextApiCall();
      } catch (error) {
        console.log(error);
      }
      return fetchEditFormJsonData(data);
    },
  });

  useEffect(() => {
    // Call contextApiCall when the component mounts
    contextApiCall();
  }, []);
  const { data: modelData } = useGetFormByCategory("Create Users");

  const creator = useMemo(() => {
    const _model = new SurveyCreator({
      showPreviewTab: true,
      showLogicTab: false,
      showJSONEditorTab: false,
      isAutoSave: false,
    });

    _model.showSaveButton = true;
    const data = modelData?.data;
    const metaData = modelData?.data.formDesignerJson[0].metaData;
    if (metaData) {
      _model.text = metaData as string;
    }
    _model.saveSurveyFunc = async (surveyNo, callback) => {
      const payload = {
        title: _model.JSON?.["title"],
        formCategory: "Create Users",
        // version: surveyNo,
        tenantId: contextData?.tenantId,
        // metaData: _model.JSON,
        formDesignerJson: [{ metaData: _model.text }],
        // isEditMode,
        // formId: (state as any)?.id,
      };

      if (metaData) {
        payload["isEditMode"] = true;
        payload["formId"] = data?.id;
      }

      await createAForm(payload);

      if (!payload.title) {
        toast.error(
          <FormattedMessage id="Please enter the title for the form" />,
        );
        callback(surveyNo, false);
        return;
      }

      try {
        toast.success(<FormattedMessage id="Saved the form" />);
        callback(surveyNo, true);
      } catch {
        toast.error(<FormattedMessage id="Unable to save the form" />);
        callback(surveyNo, false);
      }
    };

    return _model;
  }, [modelData]);

  return (
    <>
      <PageTitle
        breadcrumbs={[
          {
            title: "Users List",
            path: "/setup/user-management",
            isActive: false,
            isSeparator: true,
          },
        ]}
      >
        {modelData ? (
          <FormattedMessage id="Update the form" />
        ) : (
          <FormattedMessage id="Create User Management form" />
        )}
        ``
      </PageTitle>
      <SurveyCreatorComponent creator={creator} />
    </>
  );
};
