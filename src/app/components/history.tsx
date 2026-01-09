import React, { useEffect, useRef } from "react";
import { FaNetworkWired } from "react-icons/fa";
import {
  VerticalTimeline,
  VerticalTimelineElement,
} from "react-vertical-timeline-component";
import "react-vertical-timeline-component/style.min.css";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getTimeLineData } from "../api/history/api";
import { useAuth } from "../modules/auth";
import toast from "react-hot-toast";
import { useIntl } from "react-intl";

export default function History() {
  const { setIsloader } = useAuth();
  const navigate = useNavigate();
  let location = useLocation();
  const intl = useIntl();

  // To extract data from query parameters
  const queryParams = new URLSearchParams(location?.search);
  const id: any = queryParams.get("id");
  const name = queryParams.get("name");

  const {
    data: timeLineAllData,
    isLoading,
    refetch: timeLineAllDataRefetch,
  } = useQuery({
    queryKey: ["get-Time-Line-Data", id],
    queryFn: () => getTimeLineData([id, name]),
  });

  const formattedTime = (time) => {
    return new Date(time).toLocaleString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  useEffect(() => {
    setIsloader(isLoading);
  }, [isLoading]);

  if (!timeLineAllData && isLoading == false) {
    console.log(timeLineAllData);
    toast.error(intl.formatMessage({ id: "No change history found" }));
    navigate(-1);
    return;
  }
  // setIsloader(false)

  const groupedByChangedAt = timeLineAllData?.data?.reduce((acc, obj) => {
    const key = obj?.changedAt;

    // Apply filter conditions
    if (
      obj.oldValue !== "NULl" &&
      obj.operationType !== "DELETE" &&
      obj?.oldValue?.charAt(0) !== "["
    ) {
      // Initialize the array for the key if it doesn't exist
      if (!acc[key]) {
        acc[key] = [];
      }
      // Push the object into the array
      acc[key].push(obj);
    }

    return acc;
  }, {});
  console.log(groupedByChangedAt);

  return (
    <>
      <div className="row">
        <div className="col-12">
          <VerticalTimeline
            lineColor="#f1f1f2"
            layout={"2-columns"}
            contentStyle={{ background: "rgb(33, 150, 243)", color: "#fff" }}
          >
            {groupedByChangedAt &&
              Object.entries(groupedByChangedAt)?.map(([key, value]: any) => {
                console.log(key);
                let formattedDateValue = new Date(
                  parseInt(key),
                ).toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                });
                return (
                  <VerticalTimelineElement
                    key={key}
                    shadowSize={"small"}
                    position={"right"}
                    className=""
                    contentArrowStyle={{
                      borderRight: "7px solid  rgb(33, 150, 243)",
                    }}
                    date={` ${formattedDateValue} , ${formattedTime(parseInt(key))}`}
                    iconStyle={{
                      background: "rgb(33, 150, 243)",
                      color: "#fff",
                    }}
                    icon={<FaNetworkWired />}
                  >
                    {value?.map((ele) => (
                      <div className="d-flex">
                        <p className="vertical-timeline-element-subtitle">
                          {ele.operationType} by{" "}
                          {ele.changedBy.replace(".", " ")} {""}
                        </p>
                        <p>
                          {" ."} {intl.formatMessage({ id: "Field Name : " })}
                          {ele.fieldName}.{" "}
                        </p>
                        <p>
                          {intl.formatMessage({ id: "Old Value : " })}{" "}
                          {ele.oldValue}.{" "}
                        </p>
                        <p>
                          {intl.formatMessage({ id: "New Value :" })}{" "}
                          {ele.newValue}.{" "}
                        </p>
                      </div>
                    ))}
                  </VerticalTimelineElement>
                );
              })}
          </VerticalTimeline>
        </div>
      </div>
    </>
  );
}
