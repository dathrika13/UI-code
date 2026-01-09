import React, { ChangeEvent, useEffect, useState } from "react";
import { Button, Modal } from "react-bootstrap";
import { FormattedMessage, useIntl } from "react-intl";
import OrganisationTrees, { findById } from "./organisationTrees";
import {
  useCreateComplianceSetting,
  useGettComplianceSetting,
  useUpdateComplianceSetting,
} from "../api/api";
import toast from "react-hot-toast";
import { useTree } from "../contextAPI/organizationContext";
var dataArray: string[] = [];
const ComplisnceReportsSetting = (props) => {
  const {
    setTab,
    setCurrentOrg,
    setIsGenInfo,
    loader,
    setLoader,
    isShowGenInfo,
  } = props;
  const {
    setIsSelectedForAll,
    orgTreeByTenant,
    setTreeData,
    treeNewData,
    getAllSelectedIds,
  } = useTree();
  const [showModalDelete, setShowModalDelete] = useState<boolean>(false);
  // const [selectLoca, setSelectLoca] = useState(dataArray);
  const intl = useIntl();
  const [selectedReport, setSelectReport] = useState("");
  const [report, setReport] = useState("");
  const [selectLoc, setSelectLoc] = useState({});
  const [Data, setData] = useState([
    { id: "2", title: "GRI", status: false, value: "AGGR", location: [] },
    {
      id: "3",
      title: "CSRD",
      status: false,
      value: "AGGR_RPT_CSRD",
      location: [],
    },
    {
      id: "4",
      title: "GHG Emission Report",
      status: false,
      value: "AGGR_RPT_GHG",
    },
    {
      id: 1,
      title: "BRSR",
      status: false,
      value: "AGGR_RPT_BRSR",
      location: [],
    },
  ]);
  const { mutateAsync: createCompReport } = useCreateComplianceSetting();
  const { mutateAsync: updateCompReport } = useUpdateComplianceSetting();
  const { data: reportsData, refetch } = useGettComplianceSetting(
    isShowGenInfo.id,
    Boolean(isShowGenInfo.id),
  );
  useEffect(() => {
    if (!reportsData) {
      return;
    }
    let id_to_reports = {};
    let filterData =
      reportsData &&
      reportsData?.data &&
      reportsData?.data.map((el) => {
        if (id_to_reports[el?.aggrType] === undefined) {
          id_to_reports[el.aggrType] = [el?.childId];
        } else {
          id_to_reports[el.aggrType].push(el?.childId);
        }
        return el?.aggrType;
      });
    if (!filterData) {
      return;
    }
    setSelectLoc(id_to_reports);
    setData((prevData) =>
      prevData.map((el) =>
        filterData.includes(el.value)
          ? {
              ...el,
              status: true,
              location: id_to_reports[el.value] ?? [],
            }
          : el,
      ),
    );
    setTreeData(
      findById(orgTreeByTenant, isShowGenInfo && isShowGenInfo.data.id),
    );
  }, [isShowGenInfo, orgTreeByTenant, reportsData]);

  const handleSelectOrg = (e) => {
    if (e?.target.checked) {
      dataArray.push(e.target.value);
    } else {
      dataArray = dataArray.filter((id) => id !== e.target.value);
    }
    // setSelectLoca(dataArray)
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>, items) => {
    setTreeData(
      findById(orgTreeByTenant, isShowGenInfo && isShowGenInfo.data.id),
    );
    setShowModalDelete(true);
    setReport(items.location);
    setSelectReport(e.target.value);
    setIsSelectedForAll(items.location);
  };
  const HandleSaveComplience = async () => {
    const payload: complianceSettingType = {
      aggrType: selectedReport,
      parentId: isShowGenInfo.id,
      childId: getAllSelectedIds(treeNewData),
    };
    try {
      setLoader(true);
      if (reportsData?.data && selectLoc.hasOwnProperty(selectedReport)) {
        await updateCompReport(payload);
        toast.success(
          intl.formatMessage({ id: "Compliance reports updated successfully" }),
        );
      } else {
        await createCompReport(payload);
        toast.success(
          intl.formatMessage({ id: "Compliance reports saved successfully" }),
        );
      }

      setLoader(false);
      setShowModalDelete(false);
      refetch();
    } catch (error) {
      setLoader(false);
      toast.error((error as any).message);
    }

    dataArray = [];
  };

  return (
    <>
      <div>
        {Data.map((el) => (
          <div
            key={el.id}
            className="card shadow-sm parent-hover col-lg-6  col-sm-12 my-2"
          >
            <div className="card-body d-flex align-items justify-content-between p-6">
              <span className=" text-gray-700  fs-6 fw-bold">{el.title}</span>
              <div className="col d-flex justify-content-end gap-2  fs-6">
                <span>Enabled</span>
                <div className="form-check form-switch">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    role="switch"
                    id={`flexSwitchCheckDefault-${el.id}`}
                    value={el.value}
                    onChange={(event) => handleChange(event, el)}
                    checked={el.status}
                  />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      <Modal show={showModalDelete} className="modal-md">
        <Modal.Body>
          <div>
            <OrganisationTrees
              setTab={setTab}
              setCurrentOrg={setCurrentOrg}
              setIsGenInfo={setIsGenInfo}
              setLoader={setLoader}
              loader={loader}
              isDisable={true}
              handleSelectOrg={handleSelectOrg}
              treeData={isShowGenInfo && isShowGenInfo.data.id}
              report={report}
            />
          </div>
          <div className="d-flex justify-content-end gap-3">
            <Button
              variant="secondary"
              onClick={() => setShowModalDelete(false)}
            >
              <FormattedMessage id="CLOSE" />
            </Button>
            <Button variant="primary" onClick={HandleSaveComplience}>
              {loader && (
                <span
                  className="spinner-border spinner-border-sm mx-2"
                  role="status"
                  aria-hidden="true"
                ></span>
              )}{" "}
              <FormattedMessage id="Save" />
            </Button>
          </div>
        </Modal.Body>
      </Modal>
    </>
  );
};

export default React.memo(ComplisnceReportsSetting);
