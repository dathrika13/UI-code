// import { PageTitle } from "@/_metronic/layout/core";
// //Report Designer component styles
// import "@boldreports/javascript-reporting-controls/Content/v2.0/tailwind-light/bold.report-designer.min.css";

// //Report Designer component dependent scripts
// import "@boldreports/javascript-reporting-controls/Scripts/v2.0/common/bold.reports.common.min";
// import "@boldreports/javascript-reporting-controls/Scripts/v2.0/common/bold.reports.widgets.min";

// //Report Viewer and Designer component scripts
// import "@boldreports/javascript-reporting-controls/Scripts/v2.0/bold.report-viewer.min";
// import "@boldreports/javascript-reporting-controls/Scripts/v2.0/bold.report-designer.min";

// //Reports react base
// import "@boldreports/react-reporting-components/Scripts/bold.reports.react.min";
// import { useLocation, useParams } from "react-router-dom";
// import { useRef } from "react";
// import { useAuth } from "@/app/modules/auth";
// const BASE_URL = import.meta.env.REACT_APP_API_BOLD_REPORTS_BASE_URL;
// const DESIGNER_SERVICE_URL = import.meta.env
//   .REACT_APP_API_BOLD_REPORTS_DESIGNER_SERVICE_URL;
// const AUTH_TOKEN = import.meta.env.REACT_APP_API_BOLD_REPORTS_AUTH_TOKEN;
// declare let BoldReportDesignerComponent: any;
// declare let ej: any;
// const bounds = { height: "800px", width: "100%" };
// const breadcrumbs = [
//   {
//     title: "Reports List",
//     path: "/reports",
//     isSeparator: false,
//     isActive: false,
//   },
// ];
// var toolbarSettings = {
//   items:
//     ej.ReportDesigner.ToolbarItems.All & ~ej.ReportDesigner.ToolbarItems.Save,
// };
// const ReportDesign: React.FC = () => {
//   const { name } = useParams();
//   const { state } = useLocation();
//   const designerRef = useRef<any>(null);
//   const { currentUser } = useAuth();
//   const controlInitialized = () => {
//     var designerObj = $("#reportdesigner_container").data("boldReportDesigner");
//     designerObj.openReport(`/${state && (state as any)?.CategoryName}/` + name);
//   };
//   var parameterDetails = {
//     parameters: [
//       {
//         name: `ReportParameter1`,
//         labels: ["tenantId"],
//         values: [currentUser?.tenantId],
//         prompt: "Please select the color",
//         nullable: false,
//       },
//       {
//         name: `tenantId`,
//         labels: ["tenantId"],
//         values: [currentUser?.tenantId],
//         prompt: "Please Enter tenantId",
//         nullable: false,
//       },
//       {
//         name: `year`,
//         labels: ["year"],
//         values: [2025],
//         prompt: "Please Enter RequestId",
//         nullable: false,
//       },
//       {
//         name: `requestId`,
//         labels: ["requestId"],
//         values: [133],
//         prompt: "Please Enter RequestId",
//         nullable: false,
//       },
//       {
//         name: `Token`,
//         labels: ["token"],
//         values: [currentUser?.token],
//         prompt: "Please select the color", //Report Parameter Prompt
//         nullable: false,
//       },
//     ],
//   };
//   const permissionSettings = {
//     dataSet:
//       ej.ReportDesigner.Permission.Shared & ej.ReportDesigner.Permission.Create,
//     dataSource:
//       ej.ReportDesigner.Permission.All & ej.ReportDesigner.Permission.Create,
//   };
//   return (
//     <>
//       <PageTitle breadcrumbs={breadcrumbs}>
//         {name === undefined ? "Reports Design" : "Edit Reports"}
//       </PageTitle>
//       {name === undefined ? (
//         <div style={bounds}>
//           <BoldReportDesignerComponent
//             id="reportdesigner_container"
//             serviceUrl={DESIGNER_SERVICE_URL}
//             reportServerUrl={
//               currentUser?.boldReportsToken
//                 ? `${BASE_URL}site${currentUser.tenantId}`
//                 : `${BASE_URL}site1`
//             }
//             // reportServerUrl={`${BASE_URL}site1`}
//             serviceAuthorizationToken={
//               currentUser?.boldReportsToken
//                 ? "Bearer " + currentUser?.boldReportsToken
//                 : AUTH_TOKEN
//             }
//             // serviceAuthorizationToken={AUTH_TOKEN}
//             toolbarSettings={toolbarSettings}
//             toolbarRendering={updateDesignerToolBar}
//             toolbarClick={toolbarClick}
//             previewOptions={parameterDetails}
//             // permissionSettings={permissionSettings}
//           ></BoldReportDesignerComponent>
//         </div>
//       ) : (
//         state && (
//           <div style={bounds}>
//             <BoldReportDesignerComponent
//               key={name} // Add key prop to force re-render
//               id="reportdesigner_container"
//               ref={designerRef}
//               serviceUrl={DESIGNER_SERVICE_URL}
//               reportServerUrl={
//                 currentUser?.boldReportsToken
//                   ? `${BASE_URL}site${currentUser.tenantId}`
//                   : `${BASE_URL}site1`
//               }
//               // reportServerUrl={`${BASE_URL}site1`}
//               serviceAuthorizationToken={
//                 currentUser?.boldReportsToken
//                   ? "Bearer " + currentUser?.boldReportsToken
//                   : AUTH_TOKEN
//               }
//               // serviceAuthorizationToken={AUTH_TOKEN}
//               create={controlInitialized}
//               toolbarSettings={toolbarSettings}
//               toolbarRendering={updateDesignerToolBar}
//               toolbarClick={toolbarClick}
//               previewOptions={parameterDetails}
//               // permissionSettings={permissionSettings}
//             ></BoldReportDesignerComponent>
//           </div>
//         )
//       )}
//     </>
//   );
// };
// function updateDesignerToolBar(args) {
//   if (
//     args &&
//     args.target &&
//     $(args.target).hasClass("e-rptdesigner-toolbarcontainer")
//   ) {
//     if (args.action == "beforeCreate") {
//       args.items[0].Items.splice(2, 0, {
//         prefixIcon:
//           "b-toolbar-item e-rptdesigner-toolbar-icon e-toolbarfonticonbasic e-rptdesigner-toolbar-save",
//         tooltipText: "CustomSave",
//         id: args.target[0].id + "_custom_btn_save",
//         htmlAttributes: {
//           id: args.target[0].id + "_custom_save",
//           "aria-label": "CustomSave",
//         },
//       });
//     }
//   }
// }

// function toolbarClick(args) {
//   var designer = $("#reportdesigner_container").data("boldReportDesigner");
//   if (args.click === "Save") {
//     args.cancel = true;
//     designer.openPublishDialog(
//       "",
//       function (args) {
//         if (args["type"] === "Save") {
//           saveAsServer(
//             args.name,
//             args.category,
//             args.categoryId,
//             args.description,
//             args.tags,
//             args.callBackInfo,
//           );
//         }
//       },
//       true,
//       {},
//     );
//   }
// }

// function saveAsServer(
//   name,
//   category,
//   catId,
//   reportDescription,
//   tags,
//   callBackInfo,
// ) {
//   var designer = $("#reportdesigner_container").data("boldReportDesigner");
//   var categoryName = category;
//   var categoryId = catId;
//   var reportName = name;
//   var description = reportDescription;
//   var selectedTags = tags;
//   designer.reportFileName = reportName;
//   designer.saveReport(categoryName + "/" + reportName, null, callBackInfo);
// }
// export default ReportDesign;

import React, { useEffect, useRef } from "react";
import { PageTitle } from "@/_metronic/layout/core";
//Report Designer component styles
import "@boldreports/javascript-reporting-controls/Content/v2.0/tailwind-light/bold.report-designer.min.css";

//Report Designer component dependent scripts
import "@boldreports/javascript-reporting-controls/Scripts/v2.0/common/bold.reports.common.min";
import "@boldreports/javascript-reporting-controls/Scripts/v2.0/common/bold.reports.widgets.min";

//Report Viewer and Designer component scripts
import "@boldreports/javascript-reporting-controls/Scripts/v2.0/bold.report-viewer.min";
import "@boldreports/javascript-reporting-controls/Scripts/v2.0/bold.report-designer.min";

//Reports react base
import "@boldreports/react-reporting-components/Scripts/bold.reports.react.min";
import { useLocation, useParams } from "react-router-dom";
import { useAuth } from "@/app/modules/auth";
import { useIntl } from "react-intl";

// Declare external libraries
declare let BoldReportDesignerComponent: any;
declare let ej: any;
declare let $: any;

const ReportDesign: React.FC = () => {
  const intl = useIntl();
  const { name } = useParams();
  const { state } = useLocation();
  const { currentUser } = useAuth();
  const reportControlId = "reportdesigner_container"; // Changed to match the component ID
  const designerRef = useRef<any>(null);
  const apiBaseUrl = import.meta.env.REACT_APP_API_URL;
  const BASE_URL = import.meta.env.REACT_APP_API_BOLD_REPORTS_BASE_URL;
  const DESIGNER_SERVICE_URL = import.meta.env
    .REACT_APP_API_BOLD_REPORTS_DESIGNER_SERVICE_URL;
  const AUTH_TOKEN = import.meta.env.REACT_APP_API_BOLD_REPORTS_AUTH_TOKEN;

  const bounds = { height: "800px", width: "100%" };

  const breadcrumbs = [
    {
      title: "Reports List",
      path: "/reports",
      isSeparator: false,
      isActive: false,
    },
  ];

  // Parameter details for preview
  const parameterDetails = {
    parameters: [
      {
        name: `apiUrl`,
        labels: ["apiUrl"],
        values: [apiBaseUrl],
        prompt: "Please select the color",
        nullable: false,
      },
      {
        name: `tenantId`,
        labels: ["tenantId"],
        values: [currentUser?.tenantId],
        prompt: "Please Enter tenantId",
        nullable: false,
      },
      {
        name: `year`,
        labels: ["year"],
        values: [2025],
        prompt: "Please Enter RequestId",
        nullable: false,
      },
      {
        name: `requestId`,
        labels: ["requestId"],
        values: [133],
        prompt: "Please Enter RequestId",
        nullable: false,
      },
      {
        name: `Token`,
        labels: ["token"],
        values: [currentUser?.token],
        prompt: "Please select the color",
        nullable: false,
      },
    ],
  };

  // Define toolbar settings like in your paste.txt
  const toolbarSettings = {
    items: ej.ReportDesigner.ToolbarItems.All,
  };

  const controlInitialized = (): void => {
    const designerObj = $("#reportdesigner_container").data(
      "boldReportDesigner",
    );
    designerObj.openReport(`/${state && (state as any)?.CategoryName}/` + name);
  };

  const updateToolbar = (args: any): void => {
    if (args.action === "beforeCreate") {
      args.items.push({
        GroupName: "PublishPart",
        GroupId: reportControlId + "_custom_publishpart",
        Items: [
          {
            template: getTemplate("publishpart", "PublishPart"),
            align: "Right",
            overflow: "Show",
            tooltipText: "PublishPart",
            id: reportControlId + "_custom_toolbar_btn_publishpart",
            htmlAttributes: {
              id: reportControlId + "_custom_toolbar_publishpart",
              "aria-label": "PublishPart",
            },
          },
        ],
      });
    } else if (args.action === "onCreate") {
      const saveBtnTag = args.target.find(
        "#" + reportControlId + "_custom_toolbar_btn_publishpart",
      );

      // Instead of using ej.buttons.Button, we'll set class and attributes directly
      if (saveBtnTag && saveBtnTag.length > 0) {
        saveBtnTag.addClass("e-btn e-control e-primary e-medium");
        saveBtnTag.attr("role", "button");
        saveBtnTag[0].onclick = publishReportPart;
      }
    }
  };

  const getTemplate = (itemType: string, btnText: string): string => {
    // Using jQuery directly to create element instead of ej.buildTag
    const button = $("<button>", {
      id: reportControlId + "_custom_toolbar_btn_" + itemType,
      type: "button",
      class: "e-reportdesigner-dataset-btn",
      text: btnText,
    });

    return button[0].outerHTML;
  };

  const publishReportPart = (): void => {
    console.log("PublishPart button clicked");
    // Get the designer instance directly from the component
    try {
      const designerObj = $("#reportdesigner_container").data(
        "boldReportDesigner",
      );
      console.log("Designer object:", designerObj);

      if (
        designerObj &&
        typeof designerObj.showReportPartPublish === "function"
      ) {
        designerObj.showReportPartPublish();
      } else {
        // Fallback method using BoldReports global API if available
        if (
          typeof (window as any).BoldReports !== "undefined" &&
          (window as any).BoldReports.ReportDesigner &&
          (window as any).BoldReports.ReportDesigner.showReportPartPublish
        ) {
          (window as any).BoldReports.ReportDesigner.showReportPartPublish();
        } else {
          console.error(
            "Designer object or showReportPartPublish method not available",
          );
          // Try another approach - get the reference from the React ref
          if (
            designerRef.current &&
            designerRef.current.showReportPartPublish
          ) {
            designerRef.current.showReportPartPublish();
          }
        }
      }
    } catch (error) {
      console.error("Error in publishReportPart:", error);
    }
  };

  // Use the functions from your paste.txt for toolbar click
  const toolbarClick = (args: any): void => {
    var designer = $("#reportdesigner_container").data("boldReportDesigner");
    if (args.click === "Save") {
      args.cancel = true;
      designer.openPublishDialog(
        "",
        function (args: any) {
          if (args["type"] === "Save") {
            saveAsServer(
              args.name,
              args.category,
              args.categoryId,
              args.description,
              args.tags,
              args.callBackInfo,
            );
          }
        },
        true,
        {},
      );
    }
  };

  const saveAsServer = (
    name: string,
    category: string,
    catId: string,
    reportDescription: string,
    tags: any,
    callBackInfo: any,
  ): void => {
    var designer = $("#reportdesigner_container").data("boldReportDesigner");
    var categoryName = category;
    var categoryId = catId;
    var reportName = name;
    var description = reportDescription;
    var selectedTags = tags;
    designer.reportFileName = reportName;
    designer.saveReport(categoryName + "/" + reportName, null, callBackInfo);
  };

  // Add a useEffect to store a reference to the designer in a global variable
  useEffect(() => {
    // Wait for the component to be rendered and initialized
    const checkDesignerInterval = setInterval(() => {
      const designerObj = $("#reportdesigner_container").data(
        "boldReportDesigner",
      );
      if (designerObj) {
        clearInterval(checkDesignerInterval);
        console.log("Designer instance found and stored");
        // Store the reference globally for debugging purposes
        (window as any).__designerInstance = designerObj;
      }
    }, 1000);

    return () => {
      clearInterval(checkDesignerInterval);
    };
  }, []);

  return (
    <>
      <PageTitle breadcrumbs={breadcrumbs}>
        {name === undefined
          ? `${intl.formatMessage({ id: "Reports Design" })}`
          : `${intl.formatMessage({ id: "Edit Reports" })}`}
      </PageTitle>
      {name === undefined ? (
        <div style={bounds}>
          <BoldReportDesignerComponent
            id="reportdesigner_container"
            serviceUrl={DESIGNER_SERVICE_URL}
            reportServerUrl={
              currentUser?.boldReportsToken
                ? `${BASE_URL}site${currentUser.tenantId}`
                : `${BASE_URL}site1`
            }
            serviceAuthorizationToken={
              currentUser?.boldReportsToken
                ? "Bearer " + currentUser?.boldReportsToken
                : AUTH_TOKEN
            }
            toolbarSettings={toolbarSettings}
            toolbarRendering={updateToolbar}
            toolbarClick={toolbarClick}
            previewOptions={parameterDetails}
            enableReportPart={true}
          ></BoldReportDesignerComponent>
        </div>
      ) : (
        state && (
          <div style={bounds}>
            <BoldReportDesignerComponent
              key={name} // Add key prop to force re-render
              id="reportdesigner_container"
              ref={designerRef}
              serviceUrl={DESIGNER_SERVICE_URL}
              reportServerUrl={
                currentUser?.boldReportsToken
                  ? `${BASE_URL}site${currentUser.tenantId}`
                  : `${BASE_URL}site1`
              }
              serviceAuthorizationToken={
                currentUser?.boldReportsToken
                  ? "Bearer " + currentUser?.boldReportsToken
                  : AUTH_TOKEN
              }
              create={controlInitialized}
              toolbarSettings={toolbarSettings}
              toolbarRendering={updateToolbar}
              toolbarClick={toolbarClick}
              previewOptions={parameterDetails}
              enableReportPart={true}
            ></BoldReportDesignerComponent>
          </div>
        )
      )}
    </>
  );
};

export default ReportDesign;
