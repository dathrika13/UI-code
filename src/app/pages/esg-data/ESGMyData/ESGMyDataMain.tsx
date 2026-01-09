import React, { useCallback } from "react";
import Accordion from "react-bootstrap/Accordion";
import "survey-core/defaultV2.min.css";
import { Model } from "survey-core";
import { Survey } from "survey-react-ui";
import { useCreateWaterManagementApi } from "../api";
import toast from "react-hot-toast";
import { useAuth } from "@/app/modules/auth";
import { useIntl } from "react-intl";

const surveyJson = {
  pages: [
    {
      name: "Disclosure of B1 - Water management",
      elements: [
        {
          type: "text",
          name: "waterAcquired",
          title: "Please Enter Water Acquired (cubic meters (m3))",
          isRequired: true,
          inputType: "number",
          validators: [
            {
              type: "numeric",
              minValue: 0,
              allowDecimal: false,
              text: "Please enter a Non-integer value",
            },
          ],
        },
        {
          type: "text",
          name: "waterDischarged",
          title: "Please Enter Water Discharged (cubic meters (m3)",
          isRequired: true,
          inputType: "number",
          validators: [
            {
              type: "numeric",
              minValue: 0,
              allowDecimal: false,
              text: "Please enter a Non-integer value",
            },
          ],
        },
        {
          type: "text",
          name: "revenue",
          title: "Please Enter Revenue",
          isRequired: true,
          inputType: "number",
          validators: [
            {
              type: "numeric",
              minValue: 0,
              allowDecimal: false,
              text: "Please enter a Non-integer value",
            },
          ],
        },
      ],
    },
  ],
};

const ESGMyDataMain = () => {
  const intl = useIntl();
  const { currentUser, setIsloader } = useAuth();
  const survey = new Model(surveyJson);
  const { mutateAsync } = useCreateWaterManagementApi();

  const alertResults = useCallback(
    async (sender) => {
      const results = sender.data;
      const arrayPayload: any[] = [
        {
          ...results,
          units: "m3",
          tenantId: currentUser?.tenantId,
          calculatorType: "Water",
        },
      ];
      toast.success(
        intl.formatMessage({
          id: "The API call is working, but it is still being developed by the backend team.",
        }),
      );
      await mutateAsync(arrayPayload);
      toast.success(intl.formatMessage({ id: "Saved Values" }));
    },
    [mutateAsync],
  );

  survey.onComplete.add(alertResults);

  return (
    <Accordion>
      {surveyJson.pages.map((oneAccordion, index) => (
        <Accordion.Item eventKey={index.toString()} key={index}>
          <Accordion.Header>
            <h3>{oneAccordion.name}</h3>
          </Accordion.Header>
          <Accordion.Body>
            <Survey model={survey} />
          </Accordion.Body>
        </Accordion.Item>
      ))}
    </Accordion>
  );
};

export default ESGMyDataMain;
