import { KTCard } from "@/_metronic/helpers";
import { useCallback, useEffect, useRef, useState } from "react";
import { NodeApi, NodeRendererProps, Tree } from "react-arborist";
import "./organisationTree.css";
import { Button, Modal } from "react-bootstrap";
import {
  useCreateOrganization,
  useDeleteOrganization,
  useGetCUstomerDetails,
  useUpdateOrganization,
} from "../api/api";
import { useAuth } from "@/app/modules/auth";
import { Loader } from "@/app/components/Loader";
import toast from "react-hot-toast";
import { FormattedMessage, useIntl } from "react-intl";
import { useTree } from "../contextAPI/organizationContext";
import { useContextService } from "@/app/hooks/useContextService";

import userlogo from "/building.svg";

export function findById(array, id) {
  for (let i = 0; i < array.length; i++) {
    if (array[i].id === id) {
      return array[i];
    }
    if (array[i].children && array[i].children.length > 0) {
      const result = findById(array[i].children, id);
      if (result) {
        return result;
      }
    }
  }
  return null;
}

const OrganisationTrees = (props): React.JSX.Element => {
  const {
    setTab,
    setCurrentOrg,
    setIsGenInfo,
    loader,
    setLoader,
    isDisable,
    handleSelectOrg,
    treeData,
    setAction,
    report,
  } = props;
  const intl = useIntl(); // Add this line to get the intl object
  const treeRef = useRef();
  const [selectedNode, setSelectedNode] = useState<NodeApi>();
  const [focused, setFocused] = useState(false);
  const [nodeName, setNodeName] = useState("");
  const [isEditNode, setIsEditNode] = useState(false);
  const [showModalDelete, setShowModalDelete] = useState(false);
  const { currentUser } = useAuth();
  // const { data } = useContextService(currentUser?.userName);

  const { treeNewData, handleChange, orgTreeByTenant, isLoading, refetch } =
    useTree();
  const { mutateAsync: createOrganization } = useCreateOrganization();
  const { mutateAsync: updateOrganization } = useUpdateOrganization();
  const { mutateAsync: deleteOrg } = useDeleteOrganization({
    onSuccess: () => {},
  });
  const { data: org_information } = useGetCUstomerDetails(
    currentUser?.tenantId,
  );
  useEffect(() => {
    if (orgTreeByTenant) {
      setCurrentOrg(orgTreeByTenant[0]?.locationName);
    }
  }, [orgTreeByTenant, setCurrentOrg]);

  const countNodes = (tree) => {
    // Helper function to count nodes recursively
    if (!tree) {
      return 0;
    }
    const countRecursive = (node) => {
      // Initialize count with 1 for the current node
      let count = 1;

      // If the node has children, recursively count them
      if (node.children && node.children.length > 0) {
        node.children.forEach((child) => {
          count += countRecursive(child);
        });
      }

      return count;
    };

    // Start counting from the root nodes
    let totalCount = 0;
    tree.forEach((rootNode) => {
      totalCount += countRecursive(rootNode);
    });

    return totalCount;
  };
  const handleCretaeNode = async () => {
    if (!selectedNode) {
      return;
    }
    if (typeof selectedNode.rowIndex !== "number") {
      return;
    }
    const payload = {
      locationName: nodeName,
      tenantId: currentUser?.tenantId,
      locationId: selectedNode.id,
    };
    try {
      setLoader(true);
      if (isEditNode && nodeName) {
        await updateOrganization({ ...payload, logo: [] });
        toast.success(
          `${nodeName} ${intl.formatMessage({ id: "UPDATED_SUCCESSFULLY" })}`,
        );
        setIsEditNode(false);
      } else if (nodeName) {
        await createOrganization(payload);
        toast.success(
          `${nodeName} ${intl.formatMessage({ id: "ADDED_SUCCESSFULLY" })}`,
        );
      }
      refetch();
      setFocused(false);
      setNodeName("");
      setLoader(false);
    } catch (error) {
      console.log(error);
      toast.error((error as any)?.message);
    }
  };

  const deleteOrgLocation = async () => {
    if (!selectedNode) {
      return;
    }
    if (selectedNode.level === 0) {
      toast.error(intl.formatMessage({ id: "CANT_DELETE_LOCATION" }));
      return;
    }
    try {
      setLoader(true);
      await deleteOrg(selectedNode.id);
      toast.success(
        `${selectedNode?.data.locationName} ${intl.formatMessage({ id: "DELETED_SUCCESSFULLY" })}`,
      );
      refetch();
      setLoader(false);
    } catch (error) {
      console.log(error);
      toast.error((error as any)?.message);
    }
    setShowModalDelete(false);
  };
  function Node({
    node,
    style,
    dragHandle,
  }: NodeRendererProps<any>): React.JSX.Element {
    node.id = node?.id.toString();
    return (
      <div style={{ ...style, overflow: "visible" }} className="treeParrent">
        <div
          className={`${node.data.children.length === 0 && node?.next === null ? "treeNode" : node?.data?.children.length !== 0 && node.next !== null ? "treeNode" : node.next === null ? "treeNodeLastLeaf" : "treeNode"}`}
        >
          <div
            className="card"
            style={{
              minWidth: node.isLeaf ? "170px" : "200px",
              minHeight: "50px",
            }}
          >
            <div className="card-body d-flex align-items-center justify-content-between gap-5 p-2">
              <span
                className=" text-gray-700 fs-7 cursor-pointer"
                onClick={() => {
                  !isDisable && node.toggle();
                  !isDisable && setFocused(false);
                  !isDisable && setTab(0);
                  !isDisable && setCurrentOrg(node?.data?.locationName);
                  !isDisable && setIsGenInfo(node);
                  !isDisable && setAction("isEdit");
                }}
              >
                {isDisable && (
                  <input
                    className="form-check-input"
                    type="checkbox"
                    name={node?.level?.toString()}
                    id="checkboxNoLabel"
                    value={node.id}
                    checked={node.data?.isSelected}
                    aria-label="..."
                    onChange={(e) => {
                      handleChange(+node.id);
                      handleSelectOrg(e);
                    }}
                  />
                )}{" "}
                <div className="d-flex justify-content-center align-items-center">
                  <div>
                    <span className="svg-icon fs-1 text-primary">
                      {org_information && org_information?.data[0]?.logo ? (
                        <img
                          className="symbol symbol-50px me-5 w-30px h-30px rounded-circle me-0"
                          src={`data:image/jpeg;base64,${org_information?.data[0]?.logo}`}
                          alt="organization-logo"
                        />
                      ) : (
                        <img
                          src={userlogo}
                          alt="company logo"
                          className="symbol symbol-50px me-3 w-25px h-25px rounded-circle me-0"
                        />
                      )}
                    </span>
                  </div>
                  {node?.data?.locationName}
                </div>
              </span>
              {!isDisable && (
                <div className="btn-group flex-end dropend">
                  <button
                    type="button"
                    className="btn btn-outline-success badge-light-primary dropdown-toggle p-1 mt-0 nodeButton"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                  >
                    <span className="visually-hidden">Toggle Dropdown</span>
                  </button>
                  <ul className="dropdown-menu">
                    <li>
                      <span
                        className="dropdown-item cursor-pointer"
                        onClick={() => {
                          setIsGenInfo(node);
                          handleSelectOrg();
                          setTab(1);
                          setAction("addLocation");
                        }}
                      >
                        {intl.formatMessage({ id: "ADD_LOCATION" })}
                      </span>
                    </li>
                    {node?.rowIndex !== 0 && node?.level !== 0 ? (
                      <li>
                        <span
                          className="dropdown-item cursor-pointer"
                          onClick={() => {
                            setIsGenInfo(node);
                            setFocused(node.isFocused);
                            setSelectedNode(node);
                            setIsEditNode(true);
                            setNodeName(node.data.locationName);
                            setTab(1);
                            setAction("isEdit");
                          }}
                        >
                          {intl.formatMessage({ id: "EDIT" })}
                        </span>
                      </li>
                    ) : null}
                    {node?.rowIndex !== 0 && node?.level !== 0 ? (
                      <li>
                        <span
                          className="dropdown-item cursor-pointer"
                          onClick={() => {
                            setSelectedNode(node);
                            setShowModalDelete(true);
                          }}
                        >
                          {intl.formatMessage({ id: "DELETE" })}
                        </span>
                      </li>
                    ) : null}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <KTCard>
        <div className="p-3 treeContainer">
          {isLoading ? (
            <Loader />
          ) : (
            <Tree
              data={
                treeData && treeNewData?.locationName
                  ? [treeNewData]
                  : treeData
                    ? [findById(orgTreeByTenant, treeData)]
                    : (orgTreeByTenant ?? [])
              }
              openByDefault={isDisable}
              width={200}
              indent={30}
              rowHeight={70}
              overscanCount={1}
              paddingTop={10}
              paddingBottom={10}
              padding={5 /* sets both */}
              ref={treeRef}
              height={countNodes(orgTreeByTenant) * 63}
              className="overflow-visible"
            >
              {Node}
            </Tree>
          )}
        </div>
      </KTCard>

      <Modal
        show={showModalDelete}
        onHide={() => setShowModalDelete(false)}
        className="modal-sm"
      >
        <Modal.Header closeButton>
          <Modal.Title>
            <FormattedMessage id="DELETE" />
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div>
            <p>
              {" "}
              {intl.formatMessage({ id: "DELETE_ORGANIZATION_CONFIRMATION" })}
            </p>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="danger" onClick={deleteOrgLocation}>
            {loader && (
              <span
                className="spinner-border spinner-border-sm mx-2"
                role="status"
                aria-hidden="true"
              ></span>
            )}{" "}
            <FormattedMessage id="DELETE" />
          </Button>
          <Button variant="secondary" onClick={() => setShowModalDelete(false)}>
            <FormattedMessage id="CLOSE" />
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default OrganisationTrees;
