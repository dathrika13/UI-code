import { UnderConstruction } from "@/app/modules/errors/components/Building";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { LoadCSVTemplates } from "./LoadCSVTemplates";
import { ShowTemplatePreview } from "./ShowTemplatePreview";
import {
  checkUpdatedRecord,
  useGetServiceMetadata,
} from "@/app/api/importwizard/templates";
import { Loader } from "@/app/components/Loader";
import {
  EditableGrid,
  type GridRefValue,
  type Props,
  type RowChange,
} from "@/app/components/EditableGrid";
import startCase from "lodash/startCase";
import { Button, Modal } from "react-bootstrap";
import toast from "react-hot-toast";
import { useCreateUploadfile } from "../../notification/api";
import { useAuth } from "@/app/modules/auth";
import { useMutation, useQuery } from "@tanstack/react-query";
import axios from "axios";
import { produce } from "immer";
import { FormattedMessage, useIntl } from "react-intl";
import { useGetAllLeafNodes } from "../../Organisation-setup/api/api";
import {
  IoArrowBackSharp,
  IoCloseOutline,
  IoCloseSharp,
} from "react-icons/io5";
//-----------------------------

const genericOrder = {
  source_id: "sourceId",
  location: "location",
  year: "year",
  month: "month",
  approach: "approach",
  scope_type: "scopeType",
  category: "category",
  sub_category: "subCategory",
  sub_category_value: "subCategoryValue",
  units: "units",
  emission_factor: "emissionFactor",
  mt_of_co2equivalent: "mtOfCo2Equivalent",
};

const JOB_NAMES = {
  knowledgeHub: "importKnowledge",
  customer: "importTenant",
  supplier: "importTenant",
  assessmentdata: "importAssessment",
  notification: "importNotification",
  formDesigner: "importFormDesigner",
  usermanagement: "importUser",
  wastecalculator: "importCalculators",
  businesstravelcalculator: "importCalculators",
  electricitycalculator: "importCalculators",
  steamcalculator: "importCalculators",
  purchasedgasescalculator: "importCalculators",
  stationarycombustioncalculator: "importCalculators",
  upstreamtrans: "importCalculators",
  commuting: "importCalculators",
  refrigerationandaccalculator: "importCalculators",
  mobilecalculator: "importCalculators",
  firesuppressioncalculator: "importCalculators",
  offsetcalculator: "importCalculators",
  generic: "importGeneric",
  metricsdata: "importMetrics",
};

export const ImportProcess = () => {
  const intl = useIntl();

  // const { type } = useParams() as { type: "import" | "export" };
  // const [currentStep, setCurrentStep] = useState<number>(0);

  const [params, setParams] = useSearchParams();

  // const type = params.get("type");

  const { mutateAsync, isPending } = useCreateUploadfile();
  const { currentUser, setIsloader } = useAuth();

  const currentStep = Number(params.get("step") ?? 0);

  const { state }: { state: any } = useLocation();

  const { data: orgTenantData } = useGetAllLeafNodes(
    currentUser?.tenantId,
    currentUser?.userId,
  );

  const navigate = useNavigate();
  useEffect(() => {
    if (!state) {
      return;
    }
    if (!params.get("step")) {
      params.append("step", "0");
      setParams(new URLSearchParams(params), { state: state });
    }
  }, [params, setParams, state]);

  const [file, setFile] = useState<File | null>(null);
  const [openModels, setModels] = useState<boolean>(false);
  const [selectMode, setSelecetMode] = useState<string>("");
  const { service, resource, genericScope } = (state ?? { service: "" }) as {
    resource: string;
    service: string;
    genericScope: string;
  };
  useEffect(() => {
    if (currentStep > 1 && !file) {
      navigate("/setup/import-export");
    }
  }, [currentStep, file, navigate]);

  useEffect(() => {
    if (!service) {
      navigate("/setup/import-export");
    }
  }, [navigate, service]);
  const [rows, setRows] = useState<any[]>([]);

  const allLocationNames = orgTenantData?.map((item) =>
    item?.locationName?.toUpperCase(),
  );
  const allocatedLocationData = rows?.filter((item) =>
    allLocationNames?.includes(item?.location?.toUpperCase()),
  );
  const allocatedLocationDataOtherCal = rows?.filter((item) =>
    allLocationNames?.includes(item?.sourceDescription?.toUpperCase()),
  );

  const [template, setTemplate] = useState();
  const ref = useRef<GridRefValue<Record<string, any>>>(null);

  const { data: meta, isLoading: metaLoading } = useGetServiceMetadata(
    service,
    !!service,
  );

  const [accessKeys, setAccessKeys] = useState<Record<string, string>>({});

  const openModel = async () => {
    if (state?.service === "generic") {
      const updateMode = await checkUpdatedRecord(rows[0].month, rows[0].year);
      if (updateMode) {
        setModels(!openModels);
      } else {
        onSave();
      }
    } else {
      onSave();
    }
  };

  const updateModel = (item) => {
    setSelecetMode(item);
    setModels(!openModels);
    onSave();
  };
  function transformTemplate(
    template: Record<string, string>,
  ): Record<string, string> {
    const result: Record<string, string> = {};
    const specialKeys = [
      "scopetype",
      "subcategory",
      "subcategoryvalue",
      "emissionfactor",
      "mtofco2equivalent",
    ];

    for (const [key, value] of Object.entries(template)) {
      if (specialKeys.includes(key.toLowerCase())) {
        // Type assertion to ensure value can be used as a key
        result[value as string] = key;
      } else {
        result[key] = value;
      }
    }

    return result;
  }

  const goToNextStep = useCallback(() => {
    setIsloader(true);
    const currentStep = params.get("step");

    if (!currentStep) {
      return;
    }

    params.set("step", String(Number(currentStep) + 1));
    setParams(new URLSearchParams(params), { state: state });
    setIsloader(false);
  }, [params, setParams, state]);

  const onSaveStep1 = useCallback(
    (templateKeys: Record<string, string>, rows: any[]) => {
      if (state.service === "generic") {
        const findMisMatchMonthOrYear = rows?.find(
          (ele: { month: string; year: number }) =>
            ele.month !== rows[0].month || ele.year !== rows[0].year,
        );
        // if (findMisMatchMonthOrYear) {
        //   navigate("setup/import-export");
        //   toast.error("All records must have the same month and year.");
        //   return;
        // }
      }

      setIsloader(true);

      const transformedTemplate = transformTemplate(templateKeys);
      const filteredOrder =
        state?.service === "generic"
          ? Object.keys(genericOrder).reduce(
              (acc, key) => {
                if (transformedTemplate.hasOwnProperty(key)) {
                  acc[key] = genericOrder[key];
                }
                return acc;
              },
              {} as Record<string, any>,
            )
          : templateKeys;
      setAccessKeys(filteredOrder);

      // 👉 Convert keys to lowercase dynamically
      const transformedRows = rows.map((row) => {
        const loweredRow: Record<string, any> = {};
        Object.keys(row).forEach((key) => {
          loweredRow[key.toLowerCase()] = row[key];
        });
        return loweredRow;
      });

      setRows(rows);

      goToNextStep();
    },
    [goToNextStep],
  );

  const columnConfig = useMemo((): Props<
    Record<string, any>
  >["columnConfig"] => {
    if (service === "generic" && allocatedLocationData?.length > 0) {
      // For generic service, create columns based on the first row's keys
      const firstRow = allocatedLocationData[0];
      return Object.keys(firstRow).map((key) => ({
        headerValueGetter: () => {
          if (key === "sub_category_value") return "Value";
          if (key === "scope_type") return "Scope";
          return startCase(key);
        },
        field: key,
        suppressAutoSize: true,
        valueGetter: (params) => params.data?.[key] ?? "--",
        resizable: true,
        minWidth: 150,
        flex: 1,
        colId: key,
        maxWidth: 500,
      }));
    }

    // Default column configuration
    return Object.entries(accessKeys).map(([key, value]) => ({
      headerValueGetter: () => startCase(value),
      field: key,
      suppressAutoSize: true,
      valueGetter: (params) => {
        return params?.data?.[key] ?? "--";
      },
      resizable: true,
      minWidth: 150,
      flex: 1,
      colId: key,
      maxWidth: 500,
    }));
  }, [accessKeys, service, allocatedLocationData]);

  const onRowsChanges: RowChange<Record<string, any>> = useCallback(
    ({ rows }) => {
      setRows((prevRows) => {
        const updatedRows = rows.map((row, index) => {
          const prevRow = prevRows[index] || {};

          return Object.keys(row).reduce(
            (acc, key) => {
              const prevValue = prevRow[key];
              const newValue = row[key];

              // Ensure strict comparison of numbers and strings
              acc[key] =
                typeof prevValue === "number" || typeof newValue === "number"
                  ? Number(newValue) // Convert numbers explicitly
                  : newValue;

              return acc;
            },
            {} as Record<string, any>,
          );
        });

        // Force state update even if numbers are the same
        return JSON.stringify(prevRows) === JSON.stringify(updatedRows)
          ? prevRows
          : updatedRows;
      });
    },
    [setRows],
  );

  // const onRowsChanges: RowChange<Record<string, any>> = useCallback(
  //   ({ rows }) => {
  //     setRows(rows);
  //   },
  //   [],
  // );

  const { mutateAsync: submitUserManagementJob } = useMutation({
    mutationKey: ["start-job", currentUser?.tenantId, service],
    mutationFn: async ({ filePath }: { filePath: string }) => {
      const jobName = JOB_NAMES[service];
      axios.post(
        `${import.meta.env.REACT_APP_API_URL}/components/api/job/start`,
        null,
        {
          params: {
            jobName: jobName,
            tenantId: currentUser?.tenantId,
            filePath,
          },
        },
      );
    },
  });

  const { mutateAsync: startCalculatorJob } = useMutation({
    mutationKey: ["start-job", currentUser?.tenantId, service],
    mutationFn: async ({ filePath }: { filePath: string }) => {
      setIsloader(true);
      let jobName =
        rows[0]?.type === "Supplier" ? "importTenant" : JOB_NAMES[service];

      let endPoint = "";
      if (
        rows[0]?.type === "Supplier" ||
        rows[0]?.type === "Customer" ||
        jobName === "importUser"
      ) {
        endPoint = "/components/api/job/start";
      } else if (service === "formDesigner") {
        endPoint = "/supplier/api/job/start";
      } else if (service === "notification" || service === "assessmentdata") {
        endPoint = "/components/api/job/start";
      } else if (service === "metrics") {
        jobName = "importMetrics";
        endPoint = "/components/api/job/start";
      } else if (service === "project-tracker") {
        jobName = "importProject";
        endPoint = "/components/api/job/start";
      } else if (service === "generic") {
        endPoint = "/calculator/app/generic/importDataFile";
      } else if (service === "Knowledge-Hub") {
        endPoint = "/components/api/job/start";
        jobName = "importKnowledgeHub";
      } else {
        endPoint = "/calculator/api/job/start";
      }
      setIsloader(true);
      await axios.post(
        `${import.meta.env.REACT_APP_API_URL}${endPoint}`,
        null,
        {
          //axios.post(`http://localhost:8096/api/job/start`, null, {

          params: selectMode
            ? {
                tenantId: currentUser?.tenantId,
                filePath,
                service,
                updateMode: selectMode,
              }
            : {
                jobName: jobName,
                tenantId: currentUser?.tenantId,
                filePath,
                service,
              },
        },
      );
      if (calculatorsData2.includes(resource)) {
        navigate("/measure/Environmental/scope2", {
          state: { id: 1, name: resource },
        });
      } else if (calculatorsData3.includes(resource)) {
        navigate("/measure/Environmental/scope3", {
          state: { id: 2, name: resource },
        });
      } else if (service === "generic" && rows.length > 0) {
        // rows[0].scopeType === "scope1" ||
        // rows[0].scopeType === "scope2" ||
        // rows[0].scopeType === "scope3" ||
        // rows[0].scopeType === "Scope1" ||
        // rows[0].scopeType === "Scope2" ||
        // rows[0].scopeType === "Scope3"
        //   ? navigate(`/measure/Environmental/generic`)
        //   : rows[0].scopeType === "Gender Equality"
        //     ? navigate(`/measure/Social/genderEquality`)
        //     : navigate(`/measure/Social/healthSafety`);
        rows[0].scopeType === "Gender Equality"
          ? navigate(`/measure/Social/genderEquality`)
          : rows[0].scopeType === "Health Safety"
            ? navigate(`/measure/Social/healthSafety`)
            : navigate(`/measure/Environmental/generic`);
      } else if (calculatorsData3.includes(genericScope)) {
        navigate("/measure/Environmental/scope3");
      } else if (calculatorsData2.includes(genericScope)) {
        navigate("/measure/Environmental/scope2");
      } else if (resource == "usermanagement") {
        navigate("/setup/user-management/list");
      } else if (resource == "Assessments") {
        navigate("/setup/assessments/list");
      } else if (resource == "Notification Templates") {
        navigate("/setup/notifications/list");
      } else if (resource == "Supplier") {
        navigate("/tenant/suppliers");
      } else if (resource == "supplier") {
        navigate("/tenant/suppliers");
      } else if (resource === "Metrics") {
        navigate("/metrics/list");
      } else if (resource == "Customers") {
        navigate("/setup/tenant/customers");
      } else if (resource == "Form Designer") {
        navigate("/setup/form");
      } else if (resource == "project-tracker") {
        navigate("/project-tracker");
      } else {
        navigate("/measure/Environmental/scope1", {
          state: { id: 3, name: resource },
        });
      }
      setIsloader(false);
      toast.success(
        intl.formatMessage({ id: "Import initiated, will notify once done." }),
      );
    },
  });

  const calculatorsData1 = [
    "PG",
    "Stationary Combustion Calculator",
    "Refrigeration and Ac Calculator",
    "Mobile Calculator",
    "Fire Suppression Calculator",
    "scope1",
  ];

  const calculatorsData2 = [
    "Electricity Calculator",
    "Steam Calculator",
    "electricitycalculator",
    "steamcalculator",
    "scope2",
  ];
  const calculatorsData3 = [
    "Waste Calculator",
    "offsetcalculator",
    "Business Calculator",
    "Commuting Calculator",
    "Upstream And Trans Calculator",
    "wastecalculator",
    "offsetcalculator",
    "businesstravelcalculator",
    "commuting",
    "upstreamtrans",
    "scope3",
  ];

  const onSave = useCallback(async () => {
    setIsloader(true);
    const updatedRows = produce(rows, (draft) => {
      if (rows[0]?.calculatorType) {
        // for (const item of rows) {
        //   item.calculatorType = rows[0].calculatorType;
        //   for (const key in item) {
        //     if (item[key] === "") {
        //       item[key] = null;
        //     }
        //   }
        // }
        return allocatedLocationDataOtherCal.map((item) => {
          const result = {};

          Object.keys(accessKeys).forEach((accessKey) => {
            const key = accessKeys[accessKey];

            if (key && item[key]) {
              result[key] = item[key];
            } else {
              result[key] = null;
            }
          });

          return result;
        });
      } else if (rows[0]?.type === "Supplier" || rows[0]?.type === "Customer") {
        return rows.map((item) => ({
          name: item.name ? item.name : null,
          displayName: item.displayName ? item.displayName : null,
          pcFirstName: item.pcFirstName ? item.pcFirstName : null,
          pcLastName: item.pcLastName ? item.pcLastName : null,
          pcEmail: item.pcEmail ? item.pcEmail : null,
          pcMobilePhoneNumber: item.pcMobilePhoneNumber
            ? parseInt(item.pcMobilePhoneNumber)
            : null,
          pcBusinessPhoneNumber: item.pcBusinessPhoneNumber
            ? parseInt(item.pcBusinessPhoneNumber)
            : null,
          industry: item.industry ? item.industry : null,
          sector: item.sector ? item.sector : null,
          hqCountry: item.hqCountry ? item.hqCountry : null,
          defLang: item.defLang ? item.defLang : null,
          defCurrency: item.defCurrency ? item.defCurrency : null,
          esgScore: item.esgScore ? parseInt(item.esgScore) : null,
          badge: item.badge ? item.badge : null,
          status: item.status ? item.status : null,
          tenantAddresses: [
            {
              addressType: item.addressType ? item.addressType : "primary",
              street1: item.street1 ? item.street1 : null,
              street2: item.street2 ? item.street2 : null,
              city: item.city ? item.city : null,
              state: item.state ? item.state : null,
              country: item.country ? item.country : null,
              currency: item.currency ? item.currency : null,
              locale: item.locale ? item.locale : null,
            },
          ],
          tenantContacts: [
            {
              firstName: item.firstName ? item.firstName : null,
              lastName: item.lastName ? item.lastName : null,
              email: item.email ? item.email : null,
              mobile: item.mobile ? parseInt(item.mobile) : null,
              workPhone: item.workPhone ? parseInt(item.workPhone) : null,
            },
          ],
          uidValue: item.uidValue ? item.uidValue : null,
          uidType: item.uidType ? item.uidType : null,
          category: item.category ? item.category : null,
          tier: item.tier ? item.tier : null,
          hierarchyLevel: item.hierarchyLevel ? item.hierarchyLevel : null,
          type: item.type ? item.type : null,
          tenantTypes: [{ type: item.type ? item.type : null }],
        }));
      } else if (service === "assessmentdata") {
        return rows.map((item) => ({
          name: item.name,
          status: item.status,
          category: item.category,
          assessmentFormRequestDto: { formData: item.formData },
        }));
      } else if (service === "notification") {
        return rows;
      } else if (service === "usermanagement") {
        return rows.map((item) => ({
          email: item.email ? item.email : null,
          firstName: item.firstName ? item.firstName : null,
          language: item.language ? item.language : null,
          lastName: item.lastName ? item.lastName : null,
          middleName: item.middleName ? item.middleName : null,
          mobilePhone: item.mobilePhone ? item.mobilePhone : null,
          roleName: item.roleName ? item.roleName : null,
          userName: item.userName ? item.userName : null,
          validFrom: item.validFrom ? item.validFrom : null,
          validTo: item.validTo ? item.validTo : null,
          workPhone: item.workPhone ? item.workPhone : null,
          password: null,
        }));
      } else if (service === "generic") {
        return allocatedLocationData?.map((item) => {
          const result = {};
          Object.keys(accessKeys).forEach((accessKey) => {
            const key = accessKeys[accessKey];
            if (key && item[key]) {
              result[key] = item[key];
            } else {
              result[key] = null;
            }
          });

          return result;
        });
      } else if (service === "generic") {
        return rows.map((item) => {
          const result = {};

          Object.keys(accessKeys).forEach((accessKey) => {
            const key = accessKeys[accessKey];

            if (key && item[key]) {
              result[key] = item[key];
            } else {
              result[key] = null;
            }
          });

          return result;
        });
      } else if (service === "project-tracker") {
        return rows.map((row) => ({
          ...row,
          start_date: row.start_date
            ? new Date(row.start_date).getTime()
            : null,
          end_date: row.end_date ? new Date(row.end_date).getTime() : null,
          valid_from: row.valid_from
            ? new Date(row.valid_from).getTime()
            : null,
          valid_to: row.valid_to ? new Date(row.valid_to).getTime() : null,
        }));
      }
    });
    const blob = new Blob([JSON.stringify(updatedRows)], {
      type: "application/json",
    });
    const file = new File([blob], `${service}_import_file_${Date.now()}.json`, {
      type: "application/json",
    });

    const formData = new FormData();
    formData.append("file", file);
    formData.append("description", "Importing a file");
    formData.append("entityId", "5");
    formData.append("entityType", "Document");
    formData.append("tenantId", currentUser?.tenantId.toString() || "");
    formData.append("userName", currentUser?.userName || "");

    await mutateAsync(formData);

    if (resource === "usermanagement") {
      await submitUserManagementJob({
        filePath: `${currentUser?.tenantId}/${file.name}`,
      });
    }
    setTimeout(() => startCalculatorJob({ filePath: file.name }), 2000);
  }, [
    rows,
    service,
    currentUser?.tenantId,
    currentUser?.userName,
    mutateAsync,
    resource,
    setIsloader,
    allocatedLocationDataOtherCal,
    accessKeys,
    allocatedLocationData,
    submitUserManagementJob,
    startCalculatorJob,
  ]);

  if (metaLoading) {
    return <Loader />;
  }

  if (currentStep === 0) {
    // Load CSV & Template
    return (
      <LoadCSVTemplates
        setFile={(file) => {
          setFile(file);
          // setCurrentStep((prev) => prev + 1);
        }}
        goToNextStep={goToNextStep}
        onTemplateSelect={(template) => {
          setTemplate(JSON.parse(template));
        }}
        key={"load-csv"}
      />
    );
  }

  if (currentStep === 1) {
    // Load table and process Edits
    return (
      <ShowTemplatePreview
        onTemplateSelect={setTemplate}
        setFiles={setFile}
        previousStep={() => {
          navigate(-1);
          // setCurrentStep((prev) => prev - 1);
        }}
        file={file!}
        selectedTemplate={template}
        fields={meta?.data ?? []}
        onSave={onSaveStep1}
      />
    );
  }

  if (currentStep === 2) {
    return (
      <div className="d-flex flex-column">
        <div className="d-flex justify-content-between align-items-center">
          <div
            onClick={() => navigate(-1)}
            className="mx-2 bg-secondary rounded-circle d-flex justify-content-center align-items-center h-100 cursor-pointer"
          >
            <IoArrowBackSharp className="fs-1 m-3" />
          </div>
          <Button onClick={openModel} className="my-4 ms-auto">
            {isPending
              ? intl.formatMessage({ id: "Uploading.." })
              : intl.formatMessage({ id: "Save" })}
          </Button>
        </div>
        <EditableGrid<Record<string, any>>
          data={
            rows[0]?.calculatorType
              ? (allocatedLocationDataOtherCal ?? [])
              : service === "generic"
                ? (allocatedLocationData ?? [])
                : (rows ?? [])
          }
          singleClickEdit={true}
          columnConfig={columnConfig}
          onRowsChange={onRowsChanges}
          ref={ref}
          service={service}
          otherCal={rows[0]?.calculatorType}
        />

        <Modal show={openModels} centered>
          {/* <Modal.Header >
    <Modal.Title>
    </Modal.Title>
  </Modal.Header> */}
          <Modal.Body className="py-5">
            <div>
              <div className="d-flex justify-content-end">
                <IoCloseSharp
                  className="fs-1 cursor-pointer"
                  onClick={() => setModels(false)}
                />
              </div>
              {/* <div className="p-5">
                <h3 className="text-center">Record Already Exists!</h3>

                <p className="text-center fs-5 mt-5">
                  Please Click on "Append" or "Override" for the next process.
                </p>
              </div> */}
              <div className="p-5">
                <h3 className="text-center">
                  {intl.formatMessage({
                    id: "Data Already Exists for same period",
                  })}{" "}
                </h3>

                <p className="text-center fs-5 mt-5">
                  {intl.formatMessage({
                    id: "Please Click on Append or Overwrite for the next process.",
                  })}{" "}
                </p>
              </div>
              {/* <div className="d-flex justify-content-around ">
                <div>
                  <Button
                    variant="danger"
                    onClick={() => updateModel("append")}
                  >
                    <FormattedMessage id="Append" />
                  </Button>
                </div>
                <div>
                  <Button
                    variant="danger"
                    onClick={() => updateModel("override")}
                  >
                    <FormattedMessage id="Override" />
                  </Button>
                </div> */}
              <div className="d-flex justify-content-around ">
                <div>
                  <Button
                    variant="success"
                    onClick={() => updateModel("append")}
                  >
                    <FormattedMessage id="Append" />
                  </Button>
                </div>
                <div>
                  <Button
                    variant="warning"
                    onClick={() => updateModel("override")}
                  >
                    <FormattedMessage id="Override" />
                  </Button>
                </div>
              </div>
            </div>
          </Modal.Body>
        </Modal>
      </div>
    );
    // prcess the CSVand send
  }

  return <UnderConstruction />;
};
