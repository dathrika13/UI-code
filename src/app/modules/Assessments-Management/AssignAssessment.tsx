import { KTCard } from "@/_metronic/helpers";
import { PageTitle } from "@/_metronic/layout/core";
import { FormikInput } from "@/app/components";
import { FormikSelect } from "@/app/components/FormikSelect";
import { ColumnConfiguration } from "@/app/components/TableGrid/types";
import { FormikProvider, useFormik, Form as FormikForm } from "formik";
import { useEffect, useMemo, useRef, useState } from "react";
import { FormattedMessage, useIntl } from "react-intl";
import { Loader } from "@/app/components/Loader";
import { TableGridComponent } from "@/app/components/TableGrid";
import { Button } from "react-bootstrap";
import { SuppliersData } from "../apps/suppliers/types";
import { useQuery } from "@tanstack/react-query";
import { fetchSuppliersList } from "../apps/suppliers/api";
import {
  useAssignAssessment,
  useGetCustomer,
  useGetLookup,
  useGetNotificationByTenantId,
} from "./assessments-api/api";
import { useAuth } from "../auth";
import { z } from "zod";
import { Table } from "@tanstack/react-table";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { AxiosError } from "axios";
import toast from "react-hot-toast";
import userlogo from "/building.svg";
import ProgressStepper from "@/app/pages/ProgressStepper/ProgressStepper";
import ScheduleCard from "@/app/pages/ProgressStepper/ScheduleCard";
import { initialValues } from "@/app/pages/kpi-metrics/component/metricSchema";

const frequenciesOption = [
  { title: "Daily", value: "daily", label: "Daily" },
  { title: "Weekly", value: "weekly", label: "Weekly" },
  { title: "Monthly", value: "monthly", label: "Monthly" },
  { title: "Quarterly", value: "quarterly", label: "Quarterly" },
  { title: "Yearly", value: "yearly", label: "Yearly" },
];

const breadcrumbs = [
  {
    title: "Assessment List",
    path: "/setup/assessments",
    isSeparator: false,
    isActive: false,
  },
];
export const AssignAssessment = () => {
  const navigate = useNavigate();
  const intl = useIntl();
  const { currentUser } = useAuth();
  const tableRef = useRef<{ table: Table<SuppliersData> } | null>(null);
  const [selectCategory, setCategory] = useState<string>("");
  const [selectTier, setTier] = useState<string>("");
  const { state } = useLocation();
  const { mutateAsync: assignAssessment } = useAssignAssessment();
  const [Data, setData] = useState<SuppliersData[]>();
  const [scheduleDoneView, setScheduleDoneView] = useState(false);
  //Supplier List
  const [searchParams] = useSearchParams();
  const supplierId = searchParams.get("supplierId");
  const assId = searchParams.get("assId");

  const [rowSelection, setRowSelection] = useState<{ [key: string]: boolean }>(
    {},
  );
  const { data, isLoading, isError } = useQuery({
    queryKey: ["set-up-suppliers-list"],
    queryFn: () => fetchSuppliersList("suppliers"),
  });
  const { data: customerDetails } = useGetCustomer(
    currentUser?.tenantId,
    Boolean(
      (state as any)?.category === "Pledge" ||
        (state as any)?.category === "Timeline",
    ),
  );

  useEffect(() => {
    if (supplierId && data?.data) {
      breadcrumbs[0].path = `/setup/assessments/list?supplierId=${supplierId}`;
      const IDS = supplierId ? supplierId.split(",")?.map(Number) : [];
      console.log(rowSelection, "rowSelection", IDS, supplierId);
      const matchingRows = data?.data?.filter((item) =>
        IDS.includes(+item?.id),
      );

      if (matchingRows?.length) {
        const selectionMap = matchingRows.reduce(
          (acc, row) => {
            acc[row.id] = true;
            return acc;
          },
          {} as Record<number, boolean>,
        );

        setRowSelection(selectionMap);
      }
    }
  }, [supplierId, data]);
  console.log(rowSelection, "rowSelection");
  // TODO - refacotr
  useEffect(() => {
    console.log(customerDetails);
    // If the category is 'Pledge', combine customer details and supplier details
    if (
      (state as any)?.category === "Pledge" ||
      (state as any)?.category === "Timeline"
    ) {
      const combinedData = [
        ...(customerDetails?.data || []),
        ...(data?.data || []),
      ];
      setData(combinedData);
    } else {
      // For other categories, set only supplier data
      setData(data?.data);
    }

    if (selectTier) {
      const filterData = data?.data.filter((el) => el.tier === selectTier);
      setData(filterData);
    }
    if (selectCategory) {
      const filterData = data?.data.filter(
        (el) => el.category === selectCategory,
      );
      setData(filterData);
    }
  }, [selectTier, selectCategory, data, state, customerDetails]);

  // TO DO END

  //Notification list
  const { data: notificationList } = useGetNotificationByTenantId(
    currentUser?.tenantId,
  );
  // Category list
  const { data: category } = useGetLookup(
    currentUser?.tenantId,
    "TENANT_CATEGORY",
  );
  // Tier list
  const { data: tier } = useGetLookup(currentUser?.tenantId, "TENANT_TIER");

  const notificationFiltered = useMemo(() => {
    const notifi =
      notificationList &&
      notificationList.filter(
        (el: INotification) => el.notificationType === "Assign Assessment",
      );
    const notify =
      notifi &&
      notifi.map((el: INotification) => {
        return {
          title: el.notificationName,
          value: el.notificationName,
          label: el.notificationName,
        };
      });
    const Category =
      category &&
      category.map((el: categoryType) => {
        return {
          title: el.categoryValue,
          value: el.categoryValue,
          label: el.categoryValue,
        };
      });
    const Tier =
      tier &&
      tier.map((el: categoryType) => {
        return {
          title: el.categoryValue,
          value: el.categoryValue,
          label: el.categoryValue,
        };
      });
    return { notify, Category, Tier };
  }, [notificationList, category, tier]);
  const validationSchema = z.object({
    frequency: z.string().min(
      2,

      intl.formatMessage({ id: "Please select a frequency" }),
    ),
    toDate: z
      .string({
        required_error: intl.formatMessage({
          id: "Please enter a valid end date",
        }),
      })
      .min(
        2,
        intl.formatMessage({
          id: "Please enter a valid end date",
        }),
      ),
    fromDate: z
      .string({
        required_error: intl.formatMessage({
          id: "Please enter a valid start date",
        }),
      })
      .min(
        2,
        intl.formatMessage({
          id: "Please enter a valid start date",
        }),
      ),
    duration: z.preprocess(
      (val) => (val === "" ? undefined : Number(val)),
      z
        .number({
          required_error: intl.formatMessage({
            id: "Please enter a valid number of days",
          }),
        })
        .min(
          1,
          intl.formatMessage({
            id: "Duration must be at least 1 day",
          }),
        )
        .max(
          360,

          intl.formatMessage({
            id: "Duration cannot exceed 360 days",
          }),
        ),
    ),
    noti_tempelate: z.string().min(
      2,
      intl.formatMessage({
        id: "Please select a notification template",
      }),
    ),
  });

  const formik = useFormik({
    initialValues: {
      frequency: "monthly",
      fromDate: new Date().toISOString().split("T")[0],
      toDate: new Date(
        new Date(
          new Date().setUTCFullYear(new Date().getUTCFullYear() + 1),
        ).setUTCDate(new Date().getUTCDate() - 1),
      )
        .toISOString()
        .split("T")[0],
      duration: 30,
      noti_tempelate: "",
    },
    validateOnMount: false,
    validateOnChange: true,
    validateOnBlur: false,
    validate: (values: Record<string, any>) => {
      const start = new Date(values.fromDate).getTime();
      const end = new Date(values.toDate).getTime();
      if (start && end && end < start) {
        formik.setFieldValue("toDate", values.fromDate);
      }
      try {
        validationSchema.parse(values);
      } catch (e) {
        if (e instanceof z.ZodError) {
          const formattedErrors = {};
          e.errors.forEach((error) => {
            const _path = error.path.join(".");
            formattedErrors[_path] = error.message;
          });
          return formattedErrors;
        }
      }
    },
    onSubmit: async (values, helper) => {
      const selectedRows = tableRef.current?.table.getSelectedRowModel();
      let rowsId: Array<number | string> =
        selectedRows?.rows?.map((el) => el.original.id) ?? [];
      const start = new Date(values.fromDate).getTime();
      const end = new Date(values.toDate).getTime();
      if (rowsId?.length === 0) {
        toast.error(intl.formatMessage({ id: "Please select supplier" }));
        return;
      }
      const ID = assId?.split(",")?.map(Number) ?? null;
      const payload: assignAssessmentType = {
        supplierList: rowsId as number[],
        assessmentIdList: ID ? ID : [(state as any)?.id],
        tenantId: currentUser?.tenantId,
        start: start,
        end: end,
        notificationName: values.noti_tempelate,
        duration: values.duration,
        frequency: values.frequency,
      };
      try {
        const response = await assignAssessment(payload);
        toast.success(
          intl.formatMessage({ id: "Assessment assigned  successfully" }),
        );
        // navigate("/tenant/suppliers", {
        //   state: { key: "Engagement" },
        // });
        setScheduleDoneView(true);
      } catch (error: unknown) {
        toast.error(intl.formatMessage({ id: "Something went wrong" }));
      }
    },
  });

  useEffect(() => {
    if (notificationList && notificationFiltered?.notify?.length > 0) {
      formik.setFieldValue(
        "noti_tempelate",
        notificationFiltered?.notify[0]?.value,
      );
    }
  }, [notificationFiltered?.notify]);

  const columnConfig = useMemo(
    (): ColumnConfiguration<SuppliersData>[] => [
      {
        id: "name",
        title: intl.formatMessage({
          id: "name",
        }),
        render: (item, items, index, isLoading) => {
          // if (isLoading) return <Loader />;

          // return (
          //   <>
          //     <div className="d-flex align-items-center justify-content-start  gap-5">
          //       <img
          //         className=""
          //         style={{ height: "35px", width: "35px" }}
          //         src={`data:image/jpeg;base64,${item.logo}`}
          //         alt=""
          //       />
          //       <span>{item.name || "null"}</span>
          //     </div>
          //   </>
          // );
          if (item.logo) {
            return (
              <>
                <div className="d-flex align-items-center justify-content-start  gap-5">
                  <img
                    className=""
                    style={{ height: "35px", width: "35px" }}
                    src={`data:image/jpeg;base64,${item.logo}`}
                    alt=""
                  />
                  <span>{item.name || "null"}</span>
                </div>
              </>
            );
          } else {
            return (
              <>
                <div className="d-flex align-items-center justify-content-start  gap-5">
                  <img
                    className=" border border-2 "
                    src={userlogo}
                    style={{ height: "35px", width: "35px" }}
                    alt=""
                  ></img>
                  <span>{item.name || "null"}</span>
                </div>
              </>
            );
          }
        },
        isSearchable: true,
        sort: {
          value: (item) => item.name,
        },
        size: 150,
      },
      {
        id: "hqCountry",
        title: intl.formatMessage({ id: "HQ LOCATION" }),
        render: (item, items, index, isLoading) => {
          if (isLoading) return <Loader />;
          return <span>{item.hqCountry}</span>;
        },
        sort: {
          value: (item) => item.hqCountry,
        },
      },
      {
        id: "pcEmail",
        title: intl.formatMessage({ id: "PRIMARY CONTACT" }),
        render: (item, items, index, isLoading) => {
          if (isLoading) return <span>--</span>;
          return <span>{item.pcEmail}</span>;
        },
        // size: 300,
      },
      {
        id: "category",
        title: intl.formatMessage({ id: "Category" }),
        render: (item, items, index, isLoading) => {
          if (isLoading) return <span>--</span>;
          return <span>{item.category}</span>;
        },
      },
      {
        id: "tier",
        title: intl.formatMessage({ id: "Tier" }),
        render: (item, items, index, isLoading) => {
          if (isLoading) return <span>--</span>;
          return <span>{item.tier}</span>;
        },
      },
    ],

    [intl],
  );
  return (
    <>
      <PageTitle breadcrumbs={breadcrumbs}>Assign Assessment</PageTitle>
      <div className="mb-10">
        <ProgressStepper
          scheduleDoneView={scheduleDoneView}
          suppliersSelected={""}
          assessmentsSelected={"assessmentsSelected"}
        />
      </div>
      <KTCard>
        {scheduleDoneView && (
          <>
            <div className="d-flex gap-2 px-10 py-3 pb-0 alert alert-primary border-0">
              <FormattedMessage id="Assessment Name : " />
              {<p className="">{(state as any)?.name}</p>}
            </div>
          </>
        )}
        {scheduleDoneView ? (
          <div className="d-flex justify-content-center align-items-center my-10">
            <ScheduleCard />
          </div>
        ) : (
          <>
            <FormikProvider value={formik}>
              <>
                <FormikForm autoComplete="off">
                  <div className="d-flex  flex-wrap justify-content-between px-10 py-3 pt-0">
                    <div className="col-12 col-lg-2 me-2 my-4">
                      <FormikSelect
                        className="mt-2"
                        name="frequency"
                        options={frequenciesOption}
                        required
                        placeHolder={intl.formatMessage({
                          id: "Select Frequency",
                        })}
                        label={intl.formatMessage({
                          id: "Select Frequency",
                        })}
                      />
                    </div>
                    <div className="col-12 col-lg-2 col-md-5">
                      <FormikInput
                        name="fromDate"
                        placeHolder={intl.formatMessage({ id: "Start Date" })}
                        label={intl.formatMessage({ id: "Start Date" })}
                        type="date"
                        labelClassName="me-2 my-4"
                        required
                        error={formik.errors.fromDate}
                      />
                    </div>
                    <div className="col-12 col-lg-2 col-md-5">
                      <FormikInput
                        name="toDate"
                        placeHolder={intl.formatMessage({ id: "End Date" })}
                        label={intl.formatMessage({ id: "End Date" })}
                        type="date"
                        labelClassName="me-2 my-4"
                        required
                        // required={formik.values.frequency !== "daily"}
                        // disabled={formik.values.frequency === "daily"}
                      />
                    </div>
                    <div className="col-12 col-lg-2 col-md-5">
                      <FormikInput
                        name="duration"
                        placeHolder={intl.formatMessage({ id: "in days" })}
                        label={intl.formatMessage({ id: "Duration" })}
                        type="number"
                        labelClassName="me-2 my-4"
                        required
                      />
                    </div>
                    <div className="col-12 col-lg-3 col-md-5 me-2 my-4">
                      <FormikSelect
                        className="mt-2"
                        name="noti_tempelate"
                        options={notificationFiltered?.notify}
                        required
                        placeHolder="Select Notification Template"
                        label="Select Notification Template"
                      />
                    </div>
                  </div>

                  <TableGridComponent<SuppliersData>
                    isLoading={isLoading}
                    isError={isError}
                    items={Data ?? []}
                    columnConfig={columnConfig}
                    isSelectable={true}
                    isShowDeleteButton={false}
                    isShowShareButton={false}
                    selectedRowState={rowSelection} // ✅ Using new prop name
                    onSelectedRowChange={setRowSelection} // ✅ Using new handler name
                    showDummy
                    ref={tableRef}
                    isSearchFilter={true}
                    messages={{
                      error: intl.formatMessage({
                        id: "Error in loading the data",
                      }),
                      empty: intl.formatMessage({ id: "Data not available" }),
                    }}
                    actions={[
                      {
                        component: (
                          <div>
                            <FormattedMessage id="Filter By: " />

                            <div className="btn-group mx-2">
                              <select
                                className="form-select"
                                aria-label="Default select example"
                                onChange={(e) => setCategory(e.target.value)}
                              >
                                <option value={""}>
                                  {" "}
                                  <FormattedMessage id="Category" />
                                </option>
                                {notificationFiltered?.Category?.map(
                                  (el: optionType, i: number) => (
                                    <option value={el.title} key={el.value}>
                                      {el.title}
                                    </option>
                                  ),
                                )}
                              </select>
                            </div>
                            <div className="btn-group mx-2">
                              <select
                                className="form-select"
                                aria-label="Default select example"
                                onChange={(e) => setTier(e.target.value)}
                              >
                                <option value={""}>
                                  {" "}
                                  <FormattedMessage id="Tier" />
                                </option>
                                {notificationFiltered?.Tier?.map(
                                  (el: optionType, i: number) => (
                                    <option key={i} value={el.title}>
                                      {el.title}
                                    </option>
                                  ),
                                )}
                              </select>
                            </div>

                            <Button
                              variant="primary"
                              type="submit"
                              className="mx-2"
                            >
                              <FormattedMessage id="Schedule" />
                            </Button>
                          </div>
                        ),
                      },
                    ]}
                  />
                </FormikForm>
              </>
            </FormikProvider>
          </>
        )}
      </KTCard>
    </>
  );
};
