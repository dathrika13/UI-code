import { useCallback, useMemo, useRef, useState } from "react";
import { PageTitle } from "@/_metronic/layout/core";
import {
  useGetImportTemplateMeta,
  useGetImportTemplates,
} from "@/app/api/importwizard/templates";
import { FormikSelect } from "@/app/components/FormikSelect";
import { Loader } from "@/app/components/Loader";
import { useAuth } from "@/app/modules/auth";
import { Form, FormikProvider, useFormik } from "formik";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import Import_File from "/Import File.svg";
import Download from "/Download.svg";
import Export_Sample from "/Export Sample Format.svg";
import toast from "react-hot-toast";
import { FormattedMessage, useIntl } from "react-intl";
import { formatDateWithTimezone } from "@/app/utils/formatedateTimeZone";

export const LoadCSVTemplates = ({
  setFile,
  onTemplateSelect,
  goToNextStep,
}: {
  setFile: (file: File) => void;
  onTemplateSelect: (args: any) => void;
  goToNextStep: () => void;
}) => {
  const { state } = useLocation() as {
    state: {
      resource: string;
      resourceId: number;
      checkingForNavigation: string;
      service: string;
      type: string;
      sampleFile: string;
      path: string;
      title: string;
      genericScope: string;
    };
  };

  const intl = useIntl();
  const navigate = useNavigate();
  //sampleFun() using this constant data =>due to calculator and other componant sample files and name are different so assign the sample file name based on cal and comp
  const resourceToSampleFileMapping = {
    assessments: "assessments",
    Customer: "customer",
    Stationary: "Stationary",
    Notification: "Notification",
    supplier: "supplier",
    usermanagement: "usermanagement",
    wastecalculator: "Waste",
    businesstravelcalculator: "businessTravel",
    electricitycalculator: "electricity",
    steamcalculator: "steam",
    commuting: "commuting1",
    purchasedgasescalculator: "PG",
    stationarycombustioncalculator: "Stationary",
    upstreamtrans: "upstreamtrans1",
    mobilecalculator: "Mobile",
    refrigerationandaccalculator: "ac1",
    firesuppressioncalculator: "fire1",
    generic: "generic",
  };

  let { resource } = useParams();

  const calculatorsData1 = [
    "purchasedgasescalculator",
    "stationarycombustioncalculator",
    "refrigerationandaccalculator",
    "mobilecalculator",
    "firesuppressioncalculator",
    "generic",
  ];

  const calculatorsData2 = ["electricitycalculator", "steamcalculator"];

  const calculatorsData3 = [
    "wastecalculator",
    "offsetcalculator",
    "businesstravelcalculator",
    "commuting",
    "upstreamtrans",
  ];

  const navigationFunctfromCalculatorsOrNot = () => {
    if (calculatorsData2.includes(state?.service)) {
      return `${navigate("/measure/Environmental/scope2", {
        state: { id: 1, name: state?.service },
      })}`;
    }
    if (calculatorsData3.includes(state?.service)) {
      return `${navigate("/measure/Environmental/scope3", {
        state: { id: 2, name: state?.service },
      })}`;
    } else if (state?.service === "usermanagement") {
      navigate("/setup/user-management/list");
    } else if (state?.service === "supplier") {
      navigate("/tenant/suppliers");
    } else if (state?.service === "project-tracker") {
      navigate("/project-tracker");
    } else {
      return `${navigate("/measure/Environmental/scope1", {
        state: { id: 3, name: state?.service },
      })}`;
    }
  };

  const { currentUser } = useAuth();
  const [dragging, setDragging] = useState(false);
  const { data, isLoading } = useGetImportTemplates({
    tenantId: currentUser?.tenantId,
    setupId: state?.resourceId,
    userId: currentUser?.userId,
  });

  const createdTemplates = useMemo(() => {
    if (!data || typeof data === "string" || data.data.length === 0) {
      return [];
    }
    console.log(data, "data");
    return data?.data?.map((template) => ({
      // title: formatDateWithTimezone(template?.templateName),
      title: template?.templateName,

      value: template.id,
      createdAt: template.createdAt || null, // Keep original date string
    }));
  }, [data]);

  const isValidDate = (date: string | null) =>
    date && !isNaN(new Date(date).getTime());

  const sortedTemplates = useMemo(() => {
    return [...createdTemplates].sort((a, b) => {
      const dateA = isValidDate(a?.createdAt)
        ? new Date(a.createdAt!).getTime()
        : 0;
      const dateB = isValidDate(b?.createdAt)
        ? new Date(b.createdAt!).getTime()
        : 0;

      return dateB - dateA; // Sort by latest date & time
    });
  }, [createdTemplates]);

  const formik = useFormik<{ templateId: number | null }>({
    initialValues: {
      templateId: sortedTemplates.length > 0 ? sortedTemplates[0].value : null, // Select latest template
    },

    enableReinitialize: true, // Ensures form updates when new data comes
    onSubmit: () => {},
  });

  const { data: templateData, isLoading: templateMetaLoading } =
    useGetImportTemplateMeta(formik.values.templateId);

  const importFileRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>();

  const onChange: React.ChangeEventHandler<HTMLInputElement> = useCallback(
    (event) => {
      const file = event.target.files?.item(0);
      console.log(file, "keo");
      if (!file) {
        return;
      }

      const maxSizeInMB = 5;
      const maxSizeInBytes = maxSizeInMB * 1024 * 1024;

      if (file.size >= maxSizeInBytes) {
        toast.error(
          intl.formatMessage({
            id: "File size exceeds 5 MB. Please upload a smaller file.",
          }),
        );

        event.target.value = "";
        return;
      }

      if (file.type.split("/")[1] !== "csv") {
        toast.error(
          intl.formatMessage({ id: "Plese Upload Only csv file type" }),
        );
        navigate("import-export");
        return;
      }
      setSelectedFile(file);
      setFile(file);
      onTemplateSelect(templateData?.data);
    },
    [onTemplateSelect, setFile, templateData],
  );

  const onClickImport = useCallback(() => {
    if (templateMetaLoading) {
      return;
    }
    importFileRef.current?.click();
  }, [templateMetaLoading]);

  const handleInputChange = (e: any) => {
    const selectedFile = e.target.files[0];
    if (selectedFile.length === 0) {
      toast.error(intl.formatMessage({ id: "Please select any file." }));
      return;
    } else {
      setSelectedFile(selectedFile);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    setSelectedFile(droppedFile);
    setFile(droppedFile);
    onTemplateSelect(templateData?.data);
  };

  const sampleFun = () => {
    let fileToOpen = state.sampleFile;
    if (!fileToOpen) {
      const resourceType = state.resource;
      fileToOpen = resourceToSampleFileMapping[resourceType] || "defaultFile";
    }
    const fileExtension = fileToOpen.endsWith(".xlsx") ? "xlsx" : "csv";
    window.open(`./sample/${fileToOpen}.${fileExtension}`);
  };
  console.log(state?.checkingForNavigation);
  return (
    <>
      {state?.checkingForNavigation === "true" ? (
        //  ||
        //   state?.service === "usermanagement"
        <>
          <div className="mb-5">
            <h3 className="m-0"> {intl.formatMessage({ id: "Import" })}</h3>
            <p
              onClick={() => {
                navigationFunctfromCalculatorsOrNot();
              }}
              role="button"
              className="text-muted m-0 text-bold"
            >
              {state?.service === "usermanagement"
                ? intl.formatMessage({ id: "User management" }) + " -"
                : state?.service === "supplier"
                  ? intl.formatMessage({ id: "Supplier" }) + " -"
                  : state?.service === "project-tracker"
                    ? intl.formatMessage({ id: "Project Tracker" }) + " -"
                    : intl.formatMessage({ id: "Calculators" }) + " -"}
              <span className="fs-6 text-dark text-bold">
                {intl.formatMessage({ id: "Import" })}
              </span>
            </p>
          </div>
        </>
      ) : (
        <>
          {/* <PageTitle
            breadcrumbs={[
              // state?.resource === "Supplier"
              //   ? {
              //       title: "Import - Supplier",
              //       path: "/setup/import-export",
              //       isActive: false,
              //     }
              //   : {
              //       title: "Import & Export",
              //       path: "/setup/import-export",
              //       isActive: true,
              //     },
              { title: "", path: "", isActive: false, isSeparator: false },
            ]}
          >
            {`Import`}
          </PageTitle>  */}
          <h3 className="mx-2">{intl.formatMessage({ id: "IMPORT" })} </h3>
        </>
      )}
      <input
        className="d-none"
        onChange={onChange}
        ref={importFileRef}
        type="file"
        accept="text/csv"
      />

      {isLoading && <Loader />}
      {!isLoading && (
        <div className="d-flex justify-content-center mt-10">
          <div className="d-flex gap-5 justify-content-center align-items-center w-100">
            <div
              className="text-center d-flex h-50 justify-content-between align-items-center rounded-2 p-3 px-4 py-3 mb-3 "
              style={{ marginLeft: -350, marginRight: 100 }}
            >
              <div>
                <button className="btn p-0 m-0 btn-lg" onClick={sampleFun}>
                  <img src={Download} alt="Download Icon" height={70} />
                </button>
                <p className="m-0">
                  {" "}
                  {intl.formatMessage({ id: "Download" })}{" "}
                </p>
                <p>{intl.formatMessage({ id: "Sample File Template" })} </p>
              </div>
            </div>
            <div>
              <div className="text-start mb-4">
                <h5 className="">{`${intl.formatMessage({ id: "Import file for " })} ${state.resource === "usermanagement" ? intl.formatMessage({ id: "User Management" }) : state?.resource === "project-tracker" ? intl.formatMessage({ id: "Project Tracker" }) : intl.formatMessage({ id: state?.resource })}`}</h5>
              </div>

              {createdTemplates.length > 0 ? (
                <div
                  className="text-center border-primary border-2 rounded-2 bg-light-primary"
                  style={{ width: "500px" }}
                >
                  <FormikProvider value={formik}>
                    <Form>
                      <FormikSelect
                        name="templateId"
                        options={createdTemplates}
                        label=""
                        required
                        placeHolder={intl.formatMessage({
                          id: "Choose the Field Mapping Template",
                        })}
                        className="bg-light-primary"
                      />
                    </Form>
                  </FormikProvider>
                </div>
              ) : (
                <div className=" ">
                  <FormikProvider value={formik}>
                    <Form>
                      <FormikSelect
                        name="templateId"
                        options={createdTemplates}
                        label=""
                        required
                        disabled
                        placeHolder={intl.formatMessage({
                          id: "Choose the Field Mapping Template",
                        })}
                        className="bg-light-primary"
                      />
                    </Form>
                  </FormikProvider>
                </div>
              )}

              <div
                className="text-center border-primary border-dotted border-2  rounded-2 bg-light-primary"
                style={{ height: "10rem", width: "500px" }}
                onClick={onClickImport}
                onDrop={handleDrop}
                onDragOver={(e) => e.preventDefault()}
              >
                <div className="mt-5">
                  <img src={Import_File} alt="" />
                </div>
                <div>
                  <label htmlFor="fileInput">
                    {selectedFile ? (
                      <div>
                        <p className="text-muted">
                          {intl.formatMessage({ id: " File Selected" })}:
                        </p>
                        <p className="ms-2 fw-bold">{selectedFile?.name}</p>
                      </div>
                    ) : (
                      <>
                        <FormattedMessage id="Drag and Drop file here or " />
                        <a className="fw-bold cursor-pointer">
                          {" "}
                          {intl.formatMessage({ id: "click to import" })}{" "}
                        </a>
                      </>
                    )}
                  </label>
                </div>
              </div>
              <div className="d-flex flex-row  justify-content-between mt-2">
                <div className="text-muted text-center mb-4">
                  {intl.formatMessage({ id: "supported_formats" })}:
                  {intl.formatMessage({ id: "CSV" })}
                </div>
                <div className="text-muted text-center mb-4">
                  {intl.formatMessage({ id: "maximum_size" })}:{" "}
                  {intl.formatMessage({ id: "5MB" })}
                </div>
              </div>
              <div className="text-center mt-5 d-grid gap-2 d-md-flex justify-content-md-end">
                <button
                  className="btn btn-secondary me-md-2"
                  type="button"
                  onClick={(e: any) => {
                    navigate(-2);
                  }}
                >
                  {intl.formatMessage({ id: "CANCEL" })}
                </button>
                <button
                  className="btn btn-primary text-capitalize"
                  type="button"
                  onClick={goToNextStep}
                >
                  {intl.formatMessage({ id: "Next" })}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
