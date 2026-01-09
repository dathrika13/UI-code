import { PageTitle } from "@/_metronic/layout/core";
import { TableGridComponent } from "@/app/components/TableGrid";
import { useMemo, useState } from "react";
// import { Button, OverlayTrigger, Tooltip } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { Props } from "@/app/components/TableGrid/types";
import { useIntl } from "react-intl";
import ImportExportFireSuppre from "/ImportExport-FireSuppre.svg";
import ImportExportMobolitycal from "/ImportExport-Mobolitycal.svg";
import ImportExportSupplier from "/ImportExport-Supplier.svg";
import ImportExportElectCal from "/ImportExport-ElectCal.svg";
import ImportExportWestCal from "/ImportExport-WestCal.svg";
import ImportExportbussinesscal from "/ImportExport-bussinesscal.svg";
import ImportExportesteam from "/ImportExport-esteam.svg";
import ImportExportupstream from "/ImportExport-upstream.svg";
import ImportExportStationary from "/ImportExport-Stationary.svg";
import ImportExportCommuting from "/ImportExport-Commuting.svg";
import ImportExportAcRef from "/ImportExport-Ac&Ref.svg";
import ImportExportuserManagement from "/ImportExport-userManagement.svg";
import ImportExportExportData from "/ImportExport-ExportData.svg";
import ImportExportImportData from "/ImportExport-ImportData.svg";
import ImportExportNotification from "/ImportExport-Notification.svg";
import ImportExportCustomers from "/ImportExport-Customers.svg";
import ImportExportForm from "/ImportExport-FromDesigner.svg";
import ImportExportPurchesgas from "/ImportExport-Purchesgas.svg";
import ImportExportAssisment from "/ImportExport-Assisment.svg";
import "../../../../../public/buttonStyles.css";
import { useAuth } from "@/app/modules/auth";
import { useMutation } from "@tanstack/react-query";
import { exportDataList } from "../../notification/api";
import { queryClient } from "@/queryClient";
import { AxiosError } from "axios";
import toast from "react-hot-toast";
import Papa from "papaparse";
import { any } from "@amcharts/amcharts5/.internal/core/util/Array";
import "../../../../../public/buttonStyles.css";
import Loaders from "@/app/components/loader/Loaders";
import { filterObject } from "../common/importExportFunction";
import { usePermissionsContext } from "@/app/context/permissions";
import { formatDate } from "@/app/utils/formateDate";
import Icon1 from "/public/ai agent2.png";
import ImportIcon from "../../../../../assets/Import 1.svg";
import ExportIcon from "../../../../../assets/Export-Icon.svg";

interface Resource {
  title: string;
  import: boolean;
  export: boolean;
  lastAction: string;
  id: number;
  service: string | undefined;
  type?: string;
  image?: string;
  sampleFile: string;
  permissions: string;
}

export const ImportExportList = () => {
  const intl = useIntl();

  const IMPORT_EXPORT_RESOURCES: Resource[] = [
    {
      title: intl.formatMessage({ id: "MENU.PROJECT_TRACKER" }),
      import: true,
      export: true,
      lastAction: "2024-08-30",
      service: "project-tracker",
      type: "exportProjectJob",
      id: 21,
      sampleFile: "project-tracker",
      image: ImportExportAcRef,
      permissions: "PROJECTTRACKER",
    },

    // {
    //   title: "Knowledge Hub",
    //   import: true,
    //   export: true,
    //   lastAction: "2024-08-30",
    //   service: "Knowledge-Hub",
    //   type: "KnowledgeHub",
    //   id: 22,
    //   sampleFile: "KnowledgeHub",
    //   image: ImportExportAcRef,
    //   permissions: "METRICS",
    // },
    // {
    //   title: "Metrics",
    //   import: true,
    //   export: true,
    //   lastAction: "2024-08-30",
    //   service: "metrics",
    //   type: "kpimetrics",
    //   id: 20,
    //   sampleFile: "metricsdata",
    //   image: ImportExportAcRef,
    //   permissions: "METRICS",
    // },
    {
      title: intl.formatMessage({ id: "Generic Scope Calculator" }),

      // title: "Generic Scope Calculator",
      import: true,
      export: true,
      lastAction: "2024-08-30",
      service: "generic",
      type: "generic",
      id: 19,
      sampleFile: "generic",
      image: ImportExportAcRef,
      permissions: "GHGCALCSCOPE1",
    },
    {
      title: intl.formatMessage({ id: "Assessments" }),

      // title: "Assessments", // we are using this title name for showing title and after import completes we using this title name for navigating also for particular page , please don't make any change on this name, if you want to change this name please once talk with kullay, not only this title, below all the titles also.
      import: true,
      export: true,
      lastAction: "2024-04-22",
      service: "assessmentdata",
      type: "assessmentdata",
      id: 18,
      image: ImportExportAssisment, // show images according to calculator
      sampleFile: "assessments", //we are using sample file for download in import export sample download button
      permissions: "ASSESSMENTS",
    },
    {
      title: intl.formatMessage({ id: "Customers" }),

      import: true,
      export: true,
      lastAction: "2024-04-22",
      service: "customer",
      type: "Customer",
      id: 17,
      image: ImportExportCustomers,
      sampleFile: "Customers",
      permissions: "CUSTOMERS",
    },
    {
      title: intl.formatMessage({ id: "Form Designer" }),

      import: true,
      export: true,
      lastAction: "2024-04-22",
      service: "formDesigner",
      type: "formDesigner",
      id: 16,
      image: ImportExportForm,
      sampleFile: "formDesigner",
      permissions: "FORMDESIGNER",
    },
    {
      title: intl.formatMessage({ id: "Notification Templates" }),

      import: true,
      export: true,
      lastAction: "2024-04-22",
      service: "notification",
      type: "notification",
      id: 15,
      image: ImportExportNotification,
      sampleFile: "notificationTemplates",
      permissions: "NOTIFICATIONS",
    },
    {
      title: intl.formatMessage({ id: "Supplier" }),

      import: true,
      export: true,
      lastAction: "2024-04-22",
      service: "supplier",
      type: "Supplier",
      id: 1,
      image: ImportExportSupplier,
      sampleFile: "supplier",
      permissions: "SUPPLIERS",
    },
    {
      title: intl.formatMessage({ id: "User Management" }),

      import: true,
      export: true,
      lastAction: "2024-04-22",
      service: "usermanagement",
      type: "usermanagement",
      id: 2,
      image: ImportExportuserManagement,
      sampleFile: "usermanagement",
      permissions: "USERMANAGEMENT",
    },
    {
      title: intl.formatMessage({ id: "Waste Calculator" }),

      import: true,
      export: true,
      lastAction: "2024-04-22",
      service: "wastecalculator",
      type: "WASTE",
      id: 3,
      image: ImportExportWestCal,
      sampleFile: "Waste",
      permissions: "GHGCALCSCOPE3",
    },

    {
      title: intl.formatMessage({ id: "Business Travel" }),

      import: true,
      export: true,
      lastAction: "2024-04-22",
      service: "businesstravelcalculator",
      type: "Business Travel",
      id: 4,
      image: ImportExportbussinesscal,
      sampleFile: "businessTravel",
      permissions: "GHGCALCSCOPE3",
    },
    {
      title: intl.formatMessage({ id: "Electricity Calculator" }),

      import: true,
      export: true,
      lastAction: "2024-04-22",
      service: "electricitycalculator",
      type: "Electricity",
      id: 5,
      image: ImportExportElectCal,
      sampleFile: "electricity",
      permissions: "GHGCALCSCOPE2",
    },
    {
      title: intl.formatMessage({ id: "Steam Calculator" }),

      import: true,
      export: true,
      lastAction: "2024-04-22",
      service: "steamcalculator",
      type: "Steam",
      id: 6,
      image: ImportExportesteam,
      sampleFile: "steam",
      permissions: "GHGCALCSCOPE2",
    },
    {
      title: intl.formatMessage({ id: "Commuting Calculator" }),

      import: true,
      export: true,
      lastAction: "2024-04-22",
      service: "commuting",
      type: "Commuting",
      id: 7,
      image: ImportExportCommuting,
      sampleFile: "commuting1",
      permissions: "GHGCALCSCOPE3",
    },
    {
      title: intl.formatMessage({ id: "Purchased Gases Calculator" }),

      import: true,
      export: true,
      lastAction: "2024-04-22",
      service: "purchasedgasescalculator",
      // service: "purchasedgasescalculator",
      type: "PG",
      id: 8,
      image: ImportExportPurchesgas,
      sampleFile: "PG",
      permissions: "GHGCALCSCOPE1",
    },
    {
      title: intl.formatMessage({ id: "Purchased Gases Calculator" }),

      import: true,
      export: true,
      lastAction: "2024-04-22",
      service: "stationarycombustioncalculator",
      type: "Stationary Combustion",
      id: 9,
      image: ImportExportStationary,
      sampleFile: "Stationary",
      permissions: "GHGCALCSCOPE1",
    },
    {
      title: intl.formatMessage({ id: "Upstream And Trans Calculator" }),

      import: true,
      export: true,
      lastAction: "2024-04-22",
      service: "upstreamtrans",
      type: "Upstream Trans and Dist",
      id: 10,
      image: ImportExportupstream,
      sampleFile: "upstreamtrans1",
      permissions: "GHGCALCSCOPE3",
    },
    {
      title: intl.formatMessage({ id: "Mobile Calculator" }),
      import: true,
      export: true,
      lastAction: "2024-04-22",
      service: "mobilecalculator",
      type: "Mobile Sources",
      id: 12,
      image: ImportExportMobolitycal,
      sampleFile: "Mobile",
      permissions: "GHGCALCSCOPE1",
    },
    {
      title: intl.formatMessage({ id: "Refrigeration and Ac Calculator" }),
      import: true,
      export: true,
      lastAction: "2024-04-22",
      service: "refrigerationandaccalculator",
      type: "Refrigination and AC",
      id: 13,
      sampleFile: "ac1",
      image: ImportExportAcRef,
      permissions: "GHGCALCSCOPE1",
    },
    {
      title: intl.formatMessage({ id: "Fire Suppression Calculator" }),
      import: true,
      export: true,
      lastAction: "2024-04-22",
      service: "firesuppressioncalculator",
      type: "Fire Suppression",
      id: 14,
      sampleFile: "fire1",
      image: ImportExportFireSuppre,
      permissions: "GHGCALCSCOPE1",
    },
  ];

  const { currentUser, setIsloader } = useAuth();

  const { permissions } = usePermissionsContext();

  const navigate = useNavigate();
  const [tableData, setTableData] = useState<Resource[]>(
    IMPORT_EXPORT_RESOURCES,
  );

  // const [isHoveredexport, setIsHoveredexport] = useState(false);
  // const handleMouseEnterExport = () => {
  //   setIsHoveredexport(true);
  // };

  // const handleMouseLeaveExport = () => {
  //   setIsHoveredexport(false);
  // };

  const filterData = useMemo(() => {
    if (currentUser?.tenantId !== 0) {
      console.log(new Set(Object.keys(permissions)));
      const allowedServices = new Set(Object.keys(permissions));

      // Filter IMPORT_EXPORT_RESOURCES based on allowed services
      const filteredData = IMPORT_EXPORT_RESOURCES.filter((resource) => {
        console.log(resource);
        console.log(allowedServices);

        return allowedServices.has(resource.permissions.toUpperCase());
      });

      console.log(filteredData, "tableData", tableData);

      const data = filteredData.filter(
        (el: Resource) => el.title !== "Customers",
      );
      setTableData(data);
    }
  }, [currentUser]);

  console.log(tableData, "tableData");

  const exportCalculator = useMutation({
    mutationKey: ["Export-calculator-list"],
    mutationFn: exportDataList,
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["expport  Calculator List"],
      });
      // cancel(false);
    },
    onError: (error) => {
      if (error instanceof AxiosError && error.response?.status === 409) {
        toast.error(intl.formatMessage({ id: "Export  Calculator List" }));
        return;
      }
    },
  });
  let address = [{}];
  // Function to remove specified keys from each object

  function removeKeys(objects, keysToRemove, item) {
    return objects.map((obj) => {
      console.log(obj);
      if (item?.service == "customer" || item?.service == "supplier") {
        console.log("Objects....");

        obj["addressType"] = obj?.tenantAddressDtos
          ? obj.tenantAddressDtos[0].addressType
          : null;
        obj["street1"] = obj?.tenantAddressDtos
          ? obj?.tenantAddressDtos[0].street1
          : null;
        obj["street2"] = obj?.tenantAddressDtos
          ? obj?.tenantAddressDtos[0].street2
          : null;
        obj["city"] = obj?.tenantAddressDtos
          ? obj?.tenantAddressDtos[0].city
          : null;
        obj["state"] = obj?.tenantAddressDtos
          ? obj?.tenantAddressDtos[0].state
          : null;
        obj["country"] = obj?.tenantAddressDtos
          ? obj?.tenantAddressDtos[0].country
          : null;
        obj["locale"] = obj?.tenantAddressDtos
          ? obj?.tenantAddressDtos[0].country
          : null;
        obj["currency"] = obj?.tenantAddressDtos
          ? obj?.tenantAddressDtos[0].currency
          : null;

        obj?.tenantAddressDtos && address.push(obj?.tenantAddressDtos);
        keysToRemove.forEach((key) => delete obj[key]);

        return obj;
      } else {
        keysToRemove.forEach((key) => delete obj[key]);
        console.log(obj);
        return obj;
      }
    });
  }

  async function ExportFunction(item: Resource) {
    try {
      setIsloader(true);
      const payload = {
        tenantId: currentUser?.tenantId,
        templateId: item.id,
        fileType: "json",
        calculatorType: item.type,
      };
      let filteredCalculator: any = [];
      let CallData: any = await exportCalculator.mutateAsync(payload);

      console.log(CallData);

      if (item.service !== "supplier" && item.service !== "customer") {
        let ObjectValue = [...CallData];
        if (item?.service === "Knowledge-Hub") {
          ObjectValue = [...CallData];
          // ObjectValue = CallData.map((ele) => {
          //   const jsonString = ele.metaData;
          //   const jsonObject = jsonString && JSON.parse(jsonString);

          //   const formattedText = jsonObject && JSON.stringify(jsonObject);
          //   return { ...ele, metaData: formattedText ? formattedText : "" };
          // });
        }

        if (item?.service === "assessmentdata") {
          ObjectValue = CallData.map((ele) => {
            const jsonString = ele?.assessmentFormRequestDto?.formData
              ? ele?.assessmentFormRequestDto?.formData
              : "";
            const jsonObject = jsonString && JSON.parse(jsonString);

            const formattedText = jsonObject && JSON.stringify(jsonObject);
            return {
              category: ele.category,
              name: ele.name,
              status: ele.status,
              formData: formattedText?.length > 0 ? formattedText : "",
            };
          });
        }
        if (item?.service === "formDesigner") {
          ObjectValue = CallData.map((ele) => {
            const jsonString = ele.metaData;
            const jsonObject = jsonString && JSON.parse(jsonString);

            const formattedText = jsonObject && JSON.stringify(jsonObject);
            return { ...ele, metaData: formattedText ? formattedText : "" };
          });
        }
        if (item?.service === "project-tracker") {
          ObjectValue = CallData.map((ele) => {
            const jsonString = ele.metaData;
            const jsonObject = jsonString && JSON.parse(jsonString);

            const formattedText = jsonObject && JSON.stringify(jsonObject);
            return { ...ele, metaData: formattedText ? formattedText : "" };
          });
        }

        let filteredsupplier;
        console.log(ObjectValue);
        if (item?.service === "usermanagement") {
          console.log("userMangment");

          let keysToRemove = [
            "tenantId",
            "password",
            "userStatus",
            "picture",
            "userRoleStatus",
            "dataKey",
            "dataValue",
            "dataType",
            "sendEmail",
            "mfaEnabled",
            "forcePassReset",
          ];

          // Remove keys from the data array
          filteredsupplier = removeKeys(ObjectValue, keysToRemove, item);
          console.log(filteredsupplier);
        } else if (
          item?.service !== "firesuppressioncalculator" &&
          item?.service !== "refrigerationandaccalculator"
        ) {
          filteredsupplier = ObjectValue.map(filterObject);
        } else {
          if (item?.service === "firesuppressioncalculator") {
            // filteredsupplier = ObjectValue;
            const keysToRemove = [
              "onRoadNonRoad",
              "revenue",
              "waterDischarged",
              "waterAcquired",
              "wasteWeight",
              "capacityOperatingUnits",
              "vehicleYear",
              "fuelUsage",
              "offpurchaseMetricTons",
              "purchaseAmountInLb",
              "totalMiles",
              "vehicleType",
              "electricityPurchased",
              "gridSubReason",
              "scope",
              "steamPurchased",
              "biolerEffiPercent",
              "quantityCombusted",
              "fuelState",
              "fuelCombusted",
              "sourceAreaSqFt",
              "ch4_emissions",
              "n2o_emissions",
              "tenantId",
              "disposalMethod",
              "wasteMaterial",
              "sourceId",
            ];

            // Remove keys from the data array
            filteredsupplier = removeKeys(ObjectValue, keysToRemove, item);
          } else if (item?.service === "refrigerationandaccalculator") {
            const keysToRemove = [
              "onRoadNonRoad",
              "revenue",
              "waterDischarged",
              "waterAcquired",
              "unitCapacity",
              "vehicleYear",
              "fuelUsage",
              "offpurchaseMetricTons",
              "purchaseAmountInLb",
              "totalMiles",
              "vehicleType",
              "electricityPurchased",
              "gridSubReason",
              "scope",
              "steamPurchased",
              "biolerEffiPercent",
              "quantityCombusted",
              "fuelState",
              "fuelCombusted",
              "sourceAreaSqFt",
              "ch4_emissions",
              "n2o_emissions",
              "co2_emission",
              "wasteWeight",
              "tenantId",
              "disposalMethod",
              "wasteMaterial",
              "sourceId",
              // "co2_emissions",
            ];

            // Remove keys from the data array

            filteredsupplier = removeKeys(ObjectValue, keysToRemove, item);
          }
        }
        filteredCalculator = [filteredsupplier];
      } else {
        // Keys to be removed
        const keysToRemove = [
          "tenantId",
          "netZeroCommitDate",
          "dataKey",
          "dataValue",
          "dataType",
          "tenantAddressDtos",
        ];

        // Remove keys from the data array

        let newData = removeKeys(CallData, keysToRemove, item);

        let flattenedArray = address.flatMap((item) =>
          Array.isArray(item) ? item : [item],
        );
        filteredCalculator = [newData, flattenedArray.slice(1)];
      }
      if (!filteredCalculator) {
        return;
      }
      console.log(filteredCalculator);
      try {
        for (let i = 0; i < filteredCalculator.length; i++) {
          console.log(filteredCalculator, "filteredCalculator......");

          const csv = Papa.unparse(filteredCalculator[i]);
          var csvData = new Blob([csv], { type: "text/csv;charset=utf-8;" });
          var csvURL = window.URL.createObjectURL(csvData);
          const formattedDate = formatDate(new Date());

          var testLink = document.createElement("a");
          testLink.href = csvURL;
          testLink.setAttribute("test", "test.csv");
          if (filteredCalculator[i].length === 0) {
            break;
          }
          testLink.download = `${payload.calculatorType}${i === 1 ? "_address" : "_"}${formattedDate}.csv`;
          // testLink.download = `${payload.calculatorType}${i === 1 ? "_address" : "_"}${new Date(Date.now()).getTime().toString()}.csv`;
          testLink.click();
        }
        setIsloader(false);
        toast.success(intl.formatMessage({ id: "Data Exported Successfully" }));
      } catch (error) {
        setIsloader(false);
        toast.error(intl.formatMessage({ id: "unable to download data" }));
      }
    } catch (error) {
      setIsloader(false);
      toast.error(
        intl.formatMessage({
          id: "Unable to download data. Please try again later.",
        }),
      );
    }
  }

  const config = useMemo(() => {
    const _config: Props<Resource> = {
      columnConfig: [
        {
          id: "resource",
          title: intl.formatMessage({ id: "Resource" }),
          render: (item) => {
            return (
              <>
                <div className=" d-flex ms-auto  justify-content-left align-items-center ">
                  <div className="p-2 m-4 rounded-3">
                    <img src={item.image} alt={item.title} />
                  </div>

                  <b>
                    <span className="fw-bolder text-dark fs-8">
                      {item.title}
                    </span>
                  </b>
                </div>
              </>
            );
          },
        },
        {
          id: "import",
          title: intl.formatMessage({ id: "IMPORT" }),
          render: (item) => (
            <div
              className="d-flex border
               border-2 border rounded-3 justify-content-between sm-12 md-12
              "
            >
              <div className="d-grid lign-items-center justify-content-center ms-4">
                <p className="mt-5 mb-0 text-mute fs-9">
                  {intl.formatMessage({ id: "Supported File" })}
                </p>
                <p className="mt-0 p-0 fw-bold fs-9 text-primary">
                  {/* {item.lastAction} */}
                  CSV
                </p>
              </div>
              <div className="lign-items-end justify-content-end sm-12 md-12">
                {/* <img
                  src={ImportExportImportData}
                  alt="Create Icon"
                  className="mt-5 cursor-pointer export-image"
                /> */}
                <button
                  className="bg-primary cursor-pointer border-0  fs-6 rounded  mt-5  text-white px-4 p-1 mx-3 "
                  onClick={() => {
                    console.log({
                      resource: item.title,
                      resourceId: item.id,
                      service: item.service,
                      type: item.type,
                      sampleFile: item.sampleFile,
                    });
                    navigate("process?type=import", {
                      state: {
                        resource: item.title,
                        resourceId: item.id,
                        service: item.service,
                        type: item.type,
                        sampleFile: item.sampleFile,
                      },
                    });
                  }}
                >
                  {/* <img src={ImportIcon} alt="" className="text-white mx-2" /> */}
                  {intl.formatMessage({ id: "Import Data" })}{" "}
                </button>
              </div>
            </div>
          ),
        },
        {
          id: "export",
          title: intl.formatMessage({ id: "EXPORT" }),
          render: (item) => (
            <div
              className="d-flex border
               border-2 border rounded-3 justify-content-between sm-12 md-12
              "
            >
              <div className="d-grid lign-items-center justify-content-center ms-3">
                {/* <p className="mt-5 mb-0 text-mute fs-9">Last Eexported On</p> */}
                <p className="mt-5 mb-0 text-mute fs-9">
                  {intl.formatMessage({ id: "Supported File" })}
                </p>
                <p className="mt-0 p-0 fw-bold fs-9 export-date-color">
                  {/* {item.lastAction} */}

                  {intl.formatMessage({ id: "CSV Only" })}
                </p>
              </div>
              <div className="lign-items-end justify-content-end sm-12 md-12">
                {/* <img
                  src={ImportExportExportData}
                  alt="Export Icon"
                  className="mt-5 cursor-pointer export-image"
                  onClick={() => ExportFunction(item)}
                /> */}
                <button
                  className="cursor-pointer border-0  fs-6 rounded  mt-5  text-white px-4 p-1 mx-3 "
                  onClick={() => ExportFunction(item)}
                  style={{ backgroundColor: "#3edcd9" }}
                >
                  {/* <img src={ExportIcon} alt="" className="text-white mx-2" /> */}
                  {intl.formatMessage({ id: "Export Data" })}{" "}
                </button>
              </div>
            </div>
          ),
        },
      ],
      items: tableData,
      messages: {
        error: undefined,
        empty: undefined,
      },
    };
    return _config;
  }, [navigate, tableData]);

  return (
    <>
      <PageTitle>{intl.formatMessage({ id: "Import & Export" })}</PageTitle>
      <div className="card">
        <TableGridComponent {...config} />
      </div>
    </>
  );
};
