import { useState } from "react";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import toast from "react-hot-toast";
import ExportIcon from "/export white.svg";
import Papa from "papaparse";
import { useMutation } from "@tanstack/react-query";
import { exportDataList } from "@/app/pages/notification/api";
import { queryClient } from "@/queryClient";
import { AxiosError } from "axios";
import { useAuth } from "@/app/modules/auth";
import Loaders from "@/app/components/loader/Loaders";
import { CiExport } from "react-icons/ci";
import { useIntl } from "react-intl";
import exportIcon from "../../../../../../assets/Export-Icon.svg";

interface Props {
  sampleFun: (value: string) => void;
}

export function ExportComponent({
  calservice,
  selectedRows,
  rows,
  exportService,
  startDate,
  endDate,
  selectedInterval,
  category,
  genericScope,
}) {
  const intl = useIntl();
  const [showDropdown, setShowDropdown] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const { currentUser, isLoader, setIsloader } = useAuth();
  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  const exportCalculator = useMutation({
    mutationKey: ["Export-calculator-list"],
    mutationFn: exportDataList,
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["export  Calculator List"],
      });
      // cancel(false);
    },
    onError: (error) => {
      if (error instanceof AxiosError && error.response?.status === 409) {
        toast.error(
          intl.formatMessage({ id: "Export  Calculator List Faild" }),
        );
        setIsloader(false);
        return;
      }
      if (error instanceof AxiosError && error.response?.status === 500) {
        toast.error(
          intl.formatMessage({ id: "Export  Calculator List Faild" }),
        );
        setIsloader(false);
        return;
      }
    },
  });

  async function exportData() {
    setIsloader(true);
    const payload = {
      genericScope: genericScope,
      selectedInterval: selectedInterval,
      tenantId: currentUser?.tenantId,
      category: category,
      templateId: 1,
      fileType: "json",
      calculatorType: exportService,
      startDate: new Date(startDate)
        .toLocaleDateString("en-CA", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        })
        .replace(/\//g, "-"),
      endDate: new Date(endDate)
        .toLocaleDateString("en-CA", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        })
        .replace(/\//g, "-"),
    };

    const CallData: any = await exportCalculator.mutateAsync(payload);
    if (CallData.length === 0) {
      toast.error(intl.formatMessage({ id: "unable to download data" }));
      setIsloader(false);
      return;
    }
    function isValueMissing(value) {
      return value === null || value === undefined;
    }
    let exportData = [{}];
    if (exportService === "generic") {
      exportData = CallData.map(({ sourceId, ...rest }) => rest);
    } else {
      exportData = CallData;
    }
    const filteredCalculator = exportData.map(filterObject);
    function filterObject(obj) {
      return Object.keys(obj)
        .filter((key) => !isValueMissing(obj[key]))
        .reduce((newObj, key) => {
          newObj[key] = obj[key];
          return newObj;
        }, {});
    }
    if (!filteredCalculator) {
      setIsloader(false);

      return;
    }

    try {
      const csv = Papa.unparse(filteredCalculator);

      var csvData = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      var csvURL = window.URL.createObjectURL(csvData);

      var testLink = document.createElement("a");
      testLink.href = csvURL;
      testLink.setAttribute("test", "test.csv");
      testLink.download =
        payload.calculatorType +
        new Date(Date.now()).getTime().toString() +
        ".csv";
      testLink.click();
      setIsloader(false);
      toast.success(intl.formatMessage({ id: "Data Exported Successfully" }));
    } catch (error) {
      setIsloader(false);
      toast.error(intl.formatMessage({ id: "unable to download data" }));
    } finally {
      setIsloader(false);
    }
  }

  return (
    <>
      <div
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className="d-flex "
      >
        <div
          // className="fs-3 px-3  global-button rounded  import-export-button mb-0 me-1"
          onClick={exportData}
          // style={{
          //   pointerEvents: selectedRows.length > 0 ? "none" : "auto",
          //   backgroundColor: selectedRows.length > 0 ? "#cfe2f3" : "",
          // }}
        >
          {/* <CiExport className="text-primary mb-3" style={{ fontSize: 30 }} /> */}
          <div
            className="d-flex align-items-center p-1 mx-1 px-3 mb-2 border border-dark gap-2 cursor-pointer"
            style={{ borderRadius: "4px" }}
          >
            <img src={exportIcon} alt="" height={23} />
            <p className="m-0 text-dark  py-2 px-2 ">
              {intl.formatMessage({ id: "EXPORT" })}
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
