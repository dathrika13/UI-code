import clsx from "clsx";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { FormattedMessage, useIntl } from "react-intl";
import { ColumnConfiguration } from "@/app/components/TableGrid/types";
import { DataConversion } from "../../users-management/components/CreateUser";
import { KTCard } from "@/_metronic/helpers";
import { TableGridComponent } from "@/app/components/TableGrid";
import { Button, Modal } from "react-bootstrap";
import { useAuth } from "@/app/modules/auth";
import {
  useGetSupplierAssessment,
  usePUTtSupplierAsseStatus,
  useSendReminderOfAssessment,
} from "@/app/modules/Assessments-Management/assessments-api/api";
import { Loader as Treeloader } from "@/app/components/Loader";
import { TableActions } from "@/app/components/TableGrid/TableActions";
import toast from "react-hot-toast";
import { FormikInput } from "@/app/components";
import { FormikProvider, useFormik, Form as FormikForm } from "formik";
import { z } from "zod";
import { Table } from "@tanstack/react-table";
import "../supplier.css";
import "./myassessments.css";
import {
  ApprovedIcon,
  OverdueIcons,
  PendingIcons,
  TotalIcon,
  ClosedIcons,
} from "./Icons";
import Loaders from "@/app/components/loader/Loaders";
interface myAssessmentsType {
  assmnt_subtnt_id: number | undefined;
  company: string;
  assessment: string;
  due_Date: string;
  completion_date: string;
  progress: string;
  status: string;
  assmnt_frm_id: string;
  assmnt_id: string;
  assmnt_subtnt_frm_id: number;
  comments: string;
  subtenant_id: number;
  category: string;
}

interface PayloadType {
  status?: string;
  end?: Date;
  completionDate?: Date;
  assessmentFormId?: number;
  comments?: string;
  tenantId?: string | number;
  assessmentName?: string;
  subtenant_id?: number;
  assessmentSubtenantId?: number | string;
}

const validationSchema = z.object({
  comments: z.string().min(2, "Reason is required "),
});
export const MyAssessmentList = () => {
  const intl = useIntl();
  const navigate = useNavigate();
  const { currentUser, setIsloader } = useAuth();
  const [showModal, setShowModal] = useState<boolean>(false);
  const [rejectAssessment, setRejectAssessment] = useState<myAssessmentsType>();
  const [comments, setComments] = useState("");
  const [loader, setLoader] = useState<boolean>(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(
    currentUser?.userType === "Supplier" ? "Supplier" : "Customer",
  );
  const { state } = useLocation();
  const tableRef = useRef<{ table: Table<any> } | null>(null);
  const {
    data: Assessment,
    isLoading,
    isError,
    refetch,
  } = useGetSupplierAssessment(currentUser?.tenantId, activeTab);
  const { mutateAsync: updateStatusOfAssessment } = usePUTtSupplierAsseStatus();
  const { mutateAsync: sendReminder } = useSendReminderOfAssessment();
  const [filterData, setFilterData] = useState([]);
  const [tittleData, setTittle] = useState("Total");

  useEffect(() => {
    setIsloader(isLoading);
  }, [isLoading]);

  const handleTabClick = (tabType: string) => {
    setActiveTab(tabType);
    const newParams = new URLSearchParams(searchParams);
    newParams.set("userType", tabType);
    setSearchParams(newParams);
  };
  useEffect(() => {
    setFilterData(Assessment?.data ? Assessment.data : []);
  }, [Assessment?.data]);

  const handleUpdateAssessment = useCallback(
    async (item, action) => {
      if (action === "reminder" && Array.isArray(item)) {
        let listitem: PayloadType[] = [];

        if (item.length === 1) {
          let payload: PayloadType = {
            status: item[0]?.status !== undefined ? item[0].status : "",
            end: item[0]?.due_Date !== undefined ? item[0].due_Date : null,
            completionDate:
              item[0]?.completion_date !== undefined
                ? item[0].completion_date
                : null,
            assessmentFormId:
              item[0]?.assmnt_frm_id !== undefined ? item[0].assmnt_frm_id : "",
            assessmentSubtenantId:
              item[0]?.assmnt_subtnt_id !== undefined
                ? item[0].assmnt_subtnt_id
                : "",
            comments: item[0]?.comments !== undefined ? item[0].comments : null,
            tenantId:
              currentUser?.tenantId !== undefined ? currentUser?.tenantId : "",
            assessmentName:
              item[0]?.assessment !== undefined ? item[0].assessment : "",
            subtenant_id:
              item[0]?.subtenant_id !== undefined ? item[0].subtenant_id : "",
          };
          listitem.push(payload);
        } else {
          for (let element of item) {
            let payload: PayloadType = {
              status:
                element.original?.status !== undefined
                  ? element.original.status
                  : "",
              end:
                element.original?.due_Date !== undefined
                  ? element.original.due_Date
                  : null,
              completionDate:
                element.original?.completion_date !== undefined
                  ? element.original.completion_date
                  : null,
              assessmentFormId:
                element.original?.assmnt_frm_id !== undefined
                  ? element.original.assmnt_frm_id
                  : "",
              assessmentSubtenantId:
                element.original?.assmnt_subtnt_id !== undefined
                  ? element.original?.assmnt_subtnt_id
                  : "",
              comments:
                element.original?.comments !== undefined
                  ? element.original.comments
                  : null,
              tenantId:
                currentUser?.tenantId !== undefined
                  ? currentUser?.tenantId
                  : "",
              assessmentName:
                element.original?.assessment !== undefined
                  ? element.original.assessment
                  : "",
              subtenant_id:
                element.original?.subtenant_id !== undefined
                  ? element.original.subtenant_id
                  : "",
            };

            listitem.push(payload);
          }
        }
        try {
          await sendReminder({ assessmentSubtenantRequestDto: listitem });
          toast.success(
            intl.formatMessage({ id: "Reminder Sent successfully" }),
          );
        } catch (error) {
          console.log(error);
          toast.error((error as any).message);
          setLoader(false);
        }

        return;
      }

      let payload = {
        status: "",
        id: item?.assmnt_subtnt_id,
        end: item?.due_Date,
        completionDate: item?.completion_date,
        assessmentFormId: item?.assmnt_frm_id,
        comments: item?.comments,
        tenantId: currentUser?.tenantId,
        assessmentName: item?.assessment,
        subtenant_id: item?.subtenant_id,
      };
      try {
        setLoader(true);
        if (action === "reject") {
          payload.status = "In Progress";
          payload.comments = item.comments;
          payload.completionDate = null;
          await updateStatusOfAssessment(payload);
          toast.success(
            intl.formatMessage({ id: "Status Changed to In Progress" }),
          );
        } else if (action === "approve") {
          payload.status = "Approved";
          await updateStatusOfAssessment(payload);
          toast.success(
            intl.formatMessage({ id: "Status Changed to Approved" }),
          );
        } else if (action === "close") {
          payload.status = "Closed";
          await updateStatusOfAssessment(payload);
          toast.success(intl.formatMessage({ id: "Status Changed to Closed" }));
        }

        setLoader(false);
        refetch();
      } catch (error) {
        toast.error((error as any).message);
        setLoader(false);
      }
      setShowModal(false);
    },
    [currentUser?.tenantId, refetch, sendReminder, updateStatusOfAssessment],
  );
  const handleCloseModal = () => {
    setShowModal(false);
  };
  const formik = useFormik({
    initialValues: {
      comments: "",
    },
    validateOnMount: false,
    validateOnChange: true,
    validateOnBlur: false,
    validate: async (values: Record<string, any>) => {
      try {
        validationSchema.parse(values);
      } catch (e) {
        if (e instanceof z.ZodError) {
          const formattedErrors = {};
          (e as any).errors.forEach((error) => {
            const _path = error.path.join(".");
            formattedErrors[_path] = error.message;
          });
          return formattedErrors;
        }
      }
    },
    onSubmit: async (values, formikHelpers) => {
      handleUpdateAssessment({ ...rejectAssessment, ...values }, "reject");
      formik.resetForm();
    },
  });
  const columnConfig = useMemo(
    (): ColumnConfiguration<myAssessmentsType>[] => [
      {
        id: "assessment",
        title: intl.formatMessage({ id: "Assessment" }),
        render: (item) => {
          if (!item) {
            return "--";
          }
          if (!item.assessment) {
            return <p>--</p>;
          }

          return (
            <span
              className="text-primary cursor-pointer text-ellipsis"
              onClick={() => {
                navigate(
                  `/my-assessment/attempt-assessment/${item.assmnt_id}?userType=${activeTab}&status=${searchParams.get("status")}`,
                  {
                    state: { item, activeTab: activeTab },
                  },
                );
              }}
              // title={item.assessment}
            >
              {item.assessment}
            </span>
          );
        },
        // size: currentUser?.userType !== "Supplier" ? 350 : 200,
        isSearchable: true,
        sort: {
          value: (item) => item.assessment,
        },
        className: "px-0",
      },
      {
        id: "company",
        title:
          activeTab === "Supplier"
            ? intl.formatMessage({ id: "CUSTOMER" })
            : intl.formatMessage({ id: "Supplier" }),
        render: (item, items, index, isLoading) => {
          if (isLoading) return <span>--</span>;
          return <span>{item.company}</span>;
        },
        isSearchable: true,
        sort: {
          value: (item) => item.company,
        },
        className: "px-0",
      },
      {
        id: "category",
        title: intl.formatMessage({ id: "Category" }),
        render: (item, items, index, isLoading) => {
          if (isLoading) return <span>--</span>;
          if (!item || !item?.category) return <span>--</span>;
          return <span>{item.category}</span>;
        },
        isSearchable: true,

        className: "px-0",
      },
      {
        id: "due_Date",
        title: intl.formatMessage({ id: "Due Date" }),

        render: (item) => {
          if (!DataConversion(item.due_Date)) {
            return "--";
          }
          if (!DataConversion(item.due_Date)) {
            return <p>--</p>;
          }

          return DataConversion(item.due_Date);
        },
        sort: {
          value: (item) => item.due_Date,
        },

        // size:180
      },
      // currentUser?.userType !== "Supplier"
      ...(activeTab === "Customer"
        ? [
            {
              id: "completion_date",
              title: intl.formatMessage({ id: "COMPLETED_ON" }),

              render: (item) => {
                if (!DataConversion(item.completion_date)) {
                  return <span>--</span>;
                }
                if (!DataConversion(item.completion_date)) {
                  return <p>--</p>;
                }
                if (!item.completion_date) {
                  return <span>--</span>;
                }
                return DataConversion(item.completion_date);
              },
              sort: {
                value: (item) => item.completion_date,
              },
              className: "px-0",
            },
          ]
        : []),
      {
        id: "status",
        title: intl.formatMessage({ id: "Status" }),
        render: (item) => {
          if (!item.status) {
            return <span>--</span>;
          }
          return (
            <span
              className={clsx("badge p-4 py-3 rounded-2 fw-bold", {
                "badge-light-danger":
                  item?.status === "Overdue" ||
                  (+item.due_Date < new Date(Date.now()).getTime() &&
                    item.status !== "Completed" &&
                    item.status !== "Closed" &&
                    item.status !== "Approved"),
                "badge-light-success": item.status.toString() === "Approved",
                "alert-dark": item.status.toString() === "Completed",
                "badge-light-warning": item.status.toString() === "In Progress",
                "badge-light-info": item.status.toString() === "Yet to Start",
                "badge-secondary": item.status.toString() === "Closed",
              })}
            >
              {item?.status === "Overdue" ||
              (+item.due_Date < new Date(Date.now()).getTime() &&
                item.status !== "Completed" &&
                item.status !== "Closed" &&
                item.status !== "Approved")
                ? "Overdue"
                : item.status}
            </span>
          );
        },
        isSearchable: true,
        className: "px-0",
      },
      // currentUser?.userType !== "Supplier" &&
      ...(activeTab === "Customer"
        ? [
            {
              id: "action",
              title: intl.formatMessage({ id: "ACTIONS" }),
              render: (item, items, index, isLoading) => {
                if (isLoading) return <span>--</span>;
                return (
                  <TableActions
                    hideOption={
                      item.status === "Closed" || item.status === "Approved"
                        ? true
                        : false
                    }
                    options={
                      item.status === "Overdue" ||
                      (+item.due_Date < new Date(Date.now()).getTime() &&
                        item.status !== "Completed" &&
                        item.status !== "Closed" &&
                        item.status !== "Approved")
                        ? [
                            {
                              title: intl.formatMessage({
                                id: "Send Reminder",
                              }),
                              onClick: () => {
                                handleUpdateAssessment([item], "reminder");
                              },
                            },
                            {
                              title: intl.formatMessage({ id: "Close" }),
                              onClick: () => {
                                handleUpdateAssessment(item, "close");
                              },
                            },
                          ]
                        : item.status === "Completed"
                          ? [
                              {
                                title: intl.formatMessage({ id: "Approve" }),
                                onClick: () => {
                                  handleUpdateAssessment(item, "approve");
                                },
                              },
                              {
                                title: intl.formatMessage({ id: "Reject" }),
                                onClick: () => {
                                  setRejectAssessment(item);
                                  setShowModal(true);
                                  setComments(item?.comments);
                                },
                              },
                            ]
                          : item.status === "In Progress" ||
                              item.status === "Yet to Start"
                            ? [
                                {
                                  title: intl.formatMessage({
                                    id: "Send Reminder",
                                  }),
                                  onClick: () => {
                                    setRejectAssessment(item);
                                    handleUpdateAssessment([item], "reminder");
                                  },
                                },
                              ]
                            : []
                    }
                  />
                );
              },
              className: "pl-3",
            },
          ]
        : []),
    ],
    [
      intl,
      currentUser?.userType,
      activeTab,
      searchParams,
      navigate,
      handleUpdateAssessment,
    ],
  );
  const itemcount = useMemo(() => {
    if (!Assessment) {
      return {
        total: 0,
        yet_to_start: 0,
        completed: 0,
        inprogress: 0,
        overdue: 0,
        approved: 0,
        closed: 0,
      };
    }
    const total = Assessment?.data?.length ?? 0;
    const yet_to_start =
      Assessment?.data?.filter(
        (el) =>
          el.status === "Yet to Start" &&
          el.due_Date > new Date(Date.now()).getTime(),
      )?.length ?? 0;
    const completed =
      Assessment?.data?.filter((el) => el.status === "Completed")?.length ?? 0;
    const closed =
      Assessment?.data?.filter((el) => el.status === "Closed")?.length ?? 0;
    const inprogress =
      Assessment?.data?.filter(
        (el) =>
          el.status === "In Progress" &&
          el.due_Date > new Date(Date.now()).getTime(),
      )?.length ?? 0;
    const overdue =
      Assessment?.data?.filter(
        (el) =>
          el.due_Date < new Date(Date.now()).getTime() &&
          el.status !== "Completed" &&
          el.status !== "Approved" &&
          el.status !== "Closed",
      )?.length ?? 0;
    const approved =
      Assessment?.data?.filter((el) => el.status === "Approved")?.length ?? 0;
    return {
      total,
      yet_to_start,
      completed,
      inprogress,
      overdue,
      approved,
      closed,
    };
  }, [Assessment]);

  const filterMyAssesment = useCallback(
    (tittle: string) => {
      setTittle(tittle);

      let filtestable;

      if (tittle === "Total") {
        setFilterData(Assessment?.data);
      }
      if (tittle === "Approved") {
        filtestable = Assessment?.data?.filter((ele) => {
          return ele.status === "Approved";
        });
        setFilterData(filtestable);
      }
      if (tittle === "Pending") {
        filtestable = Assessment?.data?.filter((ele) => {
          return (
            (ele.status === "Yet to Start" &&
              ele.due_Date > new Date(Date.now()).getTime()) ||
            (ele.status === "In Progress" &&
              ele.due_Date > new Date(Date.now()).getTime()) ||
            ele.status === "Completed"
          );
        });
        setFilterData(filtestable);
      }
      if (tittle === "Overdue") {
        filtestable = Assessment?.data?.filter((ele) => {
          return (
            ele.due_Date < new Date(Date.now()).getTime() &&
            ele.status !== "Completed" &&
            ele.status !== "Closed" &&
            ele.status !== "Approved"
          );
        });

        setFilterData(filtestable);
      }
      if (tittle === "Closed") {
        filtestable = Assessment?.data?.filter((ele) => {
          return ele.status === "Closed";
        });
        setFilterData(filtestable);
      }
      const newParams = new URLSearchParams(searchParams);
      newParams.set("status", tittle);
      setSearchParams(newParams);
    },
    [Assessment?.data, searchParams, setSearchParams],
  );

  useEffect(() => {
    const userType = searchParams.get("userType");
    const Status = searchParams.get("status");
    const newParams = new URLSearchParams(searchParams);
    if (userType) {
      setActiveTab(userType);
    } else {
      newParams.set("userType", currentUser?.userType!);
    }
    if (Status) {
      filterMyAssesment(Status!);
      setTittle(Status);
    } else {
      newParams.set("status", "Total");
    }
    setSearchParams(newParams);
  }, [currentUser, filterMyAssesment, searchParams, setSearchParams]);

  const CARD_DATA = useMemo(() => {
    return [
      {
        title: intl.formatMessage({ id: "TOTAL" }),
        value: 0,
        color: "primary",
        icons: <TotalIcon />,
      },
      {
        title: intl.formatMessage({ id: "Approved" }),
        value: 0,
        color: "success",
        icons: <ApprovedIcon />,
      },
      {
        title: intl.formatMessage({ id: "PENDING" }),
        value: 0,
        color: "warning",
        icons: <PendingIcons />,
      },
      {
        title: intl.formatMessage({ id: "OVERDUE" }),
        value: 0,
        color: "danger",
        icons: <OverdueIcons />,
      },
      {
        title: intl.formatMessage({ id: "CLOSED" }),
        value: 0,
        color: "dark",
        icons: <ClosedIcons />,
      },
    ];
  }, []);
  const shareFunction = () => {
    const selectedRows = tableRef?.current?.table?.getSelectedRowModel().rows;

    handleUpdateAssessment(selectedRows, "reminder");
  };

  return (
    <>
      <style> {`.table-responsive {overflow-x: visible;}`} </style>
      {currentUser &&
        currentUser?.tenantType.includes("Customer") &&
        currentUser?.tenantType.includes("Supplier") && (
          <div className="d-flex border-bottom border-1 border-secondary">
            <button
              onClick={() => handleTabClick("Customer")}
              className={`${activeTab === "Customer" ? "active border-0 p-3" : "border-0"}`}
              style={{
                color: activeTab !== "Customer" ? "#3e97ff" : "white",
                borderColor: activeTab !== "Customer" ? "#3e97ff" : "",
                borderBottom: activeTab !== "Customer" ? "0px" : "",
                width: activeTab !== "Customer" ? "150px" : "150px",
                background: activeTab !== "Customer" ? "" : "#3e97ff",

                borderRadius:
                  activeTab === "Customer" ? "0px 0px 20px 0px" : "",
              }}
            >
              <FormattedMessage id={`Customer`} />
            </button>
            {/* {currentUser?.userType!=="Supplier"? 
         <button
            onClick={() => handleTabClick("Customer")}
            className={`${activeTab === "Customer" ? "active" : ""}`}
          >
            <FormattedMessage
              id={`Customer`}
            />
          </button>
          :null} */}
            <button
              onClick={() => handleTabClick("Supplier")}
              className={
                activeTab === "Supplier" ? "active border-0 p-3" : "border-0"
              }
              style={{
                color: activeTab !== "Supplier" ? "#3e97ff" : "white",
                borderColor: activeTab !== "Supplier" ? "#3e97ff" : "",
                borderBottom: activeTab !== "Supplier" ? "0px" : "",
                width: activeTab !== "Supplier" ? "150px" : "150px",
                background: activeTab !== "Supplier" ? "" : " #3e97ff",

                borderRadius:
                  activeTab === "Supplier" ? "0px 0px 20px 0px" : "#3e97ff",
              }}
            >
              <FormattedMessage id={`Supplier`} />
            </button>
          </div>
        )}
      <div className="row d-flex justify-content-between mb-5">
        {CARD_DATA.map((item, index) => {
          return (
            <div
              key={index}
              className="col-md-2 col-sm-12"
              onClick={() => filterMyAssesment(item.title)}
              style={{ minWidth: "20%" }}
            >
              <div
                className={clsx(
                  "card shadow-md px-3 p-2 h-70px pt-3",
                  // `bg-${item.color} shadoweffect`,
                  `${tittleData === item.title && " activeBorder"}`,
                )}
              >
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <p className="fs-7 fw-bold m-0">{item.title} </p>
                    <div className="">
                      {Assessment && (
                        <p className="fs-3 fw-bold m-0">
                          {index === 0
                            ? itemcount.total
                            : index === 1
                              ? itemcount.approved
                              : index === 2
                                ? itemcount.inprogress +
                                  itemcount.yet_to_start +
                                  itemcount.completed
                                : index === 3
                                  ? itemcount.overdue
                                  : index === 4
                                    ? itemcount.closed
                                    : item.value}
                        </p>
                      )}
                    </div>
                  </div>
                  <div>
                    {Assessment && (
                      <p
                        className={clsx(
                          "flex-row-reverse fs-1 fw-bold m-0",
                          `text-${item.color}`,
                        )}
                      >
                        {item.icons}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <KTCard>
        {/* {isLoading && <Treeloader />} */}
        {isLoading && <Loaders />}

        {isError && (
          <p className="text-center">
            {" "}
            <FormattedMessage id="Error in loading the data" />
          </p>
        )}
        {!isLoading && !isError && (
          <TableGridComponent<myAssessmentsType>
            // isLoading={isLoading}
            // isError={isError}

            items={filterData?.length > 0 ? filterData : []}
            ref={tableRef}
            columnConfig={columnConfig}
            isSelectable={true}
            isShowDeleteButton={false}
            isShowShareButton={false}
            isShowReminderButton={activeTab === "Customer"}
            isSearchFilter={true}
            messages={{
              error: intl.formatMessage({
                id: "Error in loading the data",
              }),
              empty: intl.formatMessage({ id: "Data not available" }),
            }}
            onReminder={async (rows) => {
              const invalidRows = rows.filter(
                (row) =>
                  row.original.status === "Approved" ||
                  row.original.status === "Closed",
              );

              if (invalidRows.length > 0) {
                toast.error(
                  "Can't send reminder for approved or closed items. Please unselect and try again",
                );
                // toast.custom(<div className="text-danger"><strong>Warning</strong> Can't send reminder for approved or closed items. Please unselect and try again.</div>, { duration: 1000 });
                return;
              }

              const rowIDs = rows.map((row) => row);
              handleUpdateAssessment(rowIDs, "reminder");
            }}
          />
        )}
      </KTCard>
      <Modal show={showModal} onHide={handleCloseModal}>
        <Modal.Header closeButton className=" py-2">
          <Modal.Title>Reason of rejection</Modal.Title>
        </Modal.Header>
        <Modal.Body className="py-2">
          <FormikProvider value={formik}>
            <>
              <FormikForm autoComplete="off">
                <FormikInput
                  name="comments"
                  placeHolder={intl.formatMessage({
                    id: "Enter the message",
                  })}
                  label={intl.formatMessage({ id: "Reason" })}
                  type="text"
                  labelClassName="me-2 my-4"
                  required
                  error={formik.errors.comments}
                />
                <div>
                  {comments &&
                    comments?.split("##")?.map((el) =>
                      el?.split("::")?.map((item, i) => (
                        <p key={item} className="mb-1">
                          {i === 0 ? (
                            <strong>{DataConversion(+item)}</strong>
                          ) : (
                            <span>{item}</span>
                          )}
                        </p>
                      )),
                    )}
                </div>
                <Modal.Footer className="py-2 px-0">
                  <Button variant="secondary" onClick={handleCloseModal}>
                    {intl.formatMessage({ id: "CANCEL" })}
                  </Button>
                  <Button variant="primary" type="submit">
                    {loader && (
                      <span
                        className="spinner-border spinner-border-sm mx-2"
                        role="status"
                        aria-hidden="true"
                      ></span>
                    )}
                    <FormattedMessage id="Submit" />
                  </Button>
                </Modal.Footer>
              </FormikForm>
            </>
          </FormikProvider>
        </Modal.Body>
      </Modal>
    </>
  );
};
