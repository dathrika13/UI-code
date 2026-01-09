import {
  ColumnConfiguration,
  SortDirection,
} from "@/app/components/TableGrid/types";
import React, { useMemo, useState } from "react";
import { useIntl } from "react-intl";
import { useLocation, useNavigate } from "react-router-dom";
import { useGetEngagamentSummary } from "./api";
import { useAuth } from "../../auth";
import { Button, OverlayTrigger, Tooltip } from "react-bootstrap";
import noRecordsImg from "/No Records Found.svg";
import { TableGridComponent } from "@/app/components/TableGrid";
import Icon1 from "/public/ai agent2.png";
const EngagementSummary = ({
  filterList,
}: {
  filterList?: string;
}): JSX.Element => {
  const intl = useIntl();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [pageNumber, setPageNumber] = useState<number | undefined>(0);
  const {
    data: EngagementList,
    isLoading,
    isError,
  } = useGetEngagamentSummary(currentUser?.tenantId);

  const FillteredData = useMemo(() => {
    if (!EngagementList) {
      return [];
    }
    if (!filterList && EngagementList) {
      return EngagementList?.assessments;
    } else {
      return EngagementList?.assessments.filter(
        (item) => item?.status === filterList,
      );
    }
  }, [filterList, EngagementList]);

  console.log(EngagementList, "EngagementList");
  const location = useLocation();
  const columnConfigEngagemnet: ColumnConfiguration<any>[] = [
    {
      id: "assessmentName",
      title: intl.formatMessage({ id: "TITLE" }),
      render: (item, items, index, isLoading) => {
        // if (isLoading) return <Loader />;
        return (
          <div className="hoverNameSuppliers">
            <span
              className="hoverNameSuppliers cursor-pointer"
              onClick={() =>
                navigate(`/setup/assessments/${item.assessmentId}?view=view`)
              }
            >
              {item?.assessmentName ?? ""}
            </span>
          </div>
        );
      },
      isSearchable: true,
      sort: {
        value: (item) => item.assessmentName,
      },
    },

    {
      id: "suppliers",
      title: `${intl.formatMessage({ id: "SUPPLIERS" })}(#)`,
      render: (item, items, index, isLoading) => {
        // if (isLoading) return <Loader />;
        return (
          <span
            className="text-black fw-normal"
            // onClick={() => supplierMetricsInfo(item)}
          >
            {item?.tenantIds?.length}
          </span>
        );
      },
    },
    {
      id: "status",
      title: intl.formatMessage({ id: "STATUS" }),
      render: (item, items, index, isLoading) => {
        if (isLoading) return <span>--</span>;
        return (
          <span
            style={{ fontWeight: "400" }}
            // onClick={() => supplierMetricsInfo(item)}
            // className={clsx("badge fs-6 p-3 rounded-2", {
            //   "badge-light-success": item.status === "Active",
            //   "badge-light-danger": item.status !== "Active" || null,
            // })}
          >
            {item.status}
          </span>
        );
      },
      isSearchable: true,
      sort: {
        value: (item) => item.status,
      },
    },
    {
      id: "action",
      title: intl.formatMessage({ id: "ACTIONS" }),
      render: (item, items, index, isLoading, table) => {
        if (isLoading) return <span>--</span>;

        return (
          <div className="d-flex align-items-center gap-3">
            <button
              className="btn btn-primary btn-sm"
              onClick={() =>
                navigate("/my-assessment?userType=Customer&status=Total")
              }
            >
              {intl.formatMessage({ id: "VIEW" })}
            </button>
          </div>
        );
      },
      size: 200,
    },
  ];
  const tablePropsEngagement = {
    pageNumber: pageNumber,
    items: FillteredData ?? [],
    columnConfig: columnConfigEngagemnet,
    isError: isError,
    messages: {
      error: (
        <>
          <img src={noRecordsImg} alt="Please Add Records To Display Here" />
          <h3>{intl.formatMessage({ id: "No Records Found" })}</h3>
        </>
      ),
      empty: (
        <>
          <img src={noRecordsImg} alt="Please Add Records To Display Here" />
          <h3>{intl.formatMessage({ id: "No Records Found" })}</h3>
        </>
      ),
    },
    // initialSort: {
    //   column: "category",
    //   direction: SortDirection.DESC,
    // },
    isSearchFilter: true,
    showIndex: false,
    Pagination: true,
    actions: [
      {
        component: (
          <OverlayTrigger
            placement="top"
            overlay={
              <Tooltip id="tooltip-bottom">
                {intl.formatMessage({ id: "AI_AGENT" })}
              </Tooltip>
            }
          >
            <div
              className="text-truncate mx-2"
              onClick={() => navigate("/search/help?page=request")}
            >
              <img
                src={Icon1}
                alt=""
                height={30}
                width={50}
                style={{ cursor: "pointer" }}
              />
            </div>
          </OverlayTrigger>
        ),
      },
      {
        component: (
          <Button
            className="btn btn-success btn-sm "
            onClick={() => navigate(`/setup/assessments/list`)}
          >
            {" "}
            {intl.formatMessage({ id: "START_NEW_ENGAGEMENT" })}
          </Button>
        ),
      },
    ],
    isSelectable: true,
  };
  return (
    <div>
      <TableGridComponent {...tablePropsEngagement} />
    </div>
  );
};

export default EngagementSummary;
