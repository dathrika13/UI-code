import React, { createContext, useContext, useState } from "react";
import { useGetAllOrganizationByTenant } from "../api/api";
import { useAuth } from "@/app/modules/auth";
interface TreeNode {
  id: number;
  locationName: string;
  children: TreeNode[];
  isLeaf: boolean;
  isSelected?: boolean;
  isParentSelected?: boolean;
}
interface treeElement {
  id: number;
  locationName: string;
  isLeaf: boolean;
  isSelected?: boolean;
  children?: TreeNode[];
}

interface valueType {
  treeNewData: treeElement;
  handleChange: (nodeId: number) => void;
  setIsSelectedForAll: (selectedIds: number) => void;
  setTreeData: React.Dispatch<React.SetStateAction<TreeNode>>;
  orgTreeByTenant: treeElement[];
  refetch: () => void;
  isLoading: boolean;
  getAllSelectedIds: (node: treeElement) => number[];
}
const TreeContext = createContext<valueType>({
  treeNewData: {} as TreeNode,
  handleChange: () => {},
  setIsSelectedForAll: () => {},
  setTreeData: () => {},
  orgTreeByTenant: [] as treeElement[],
  refetch: () => {},
  isLoading: false,
  getAllSelectedIds: () => [],
});
// Custom hook to access the tree data and update function
export const useTree = () => {
  return useContext(TreeContext);
};

export const TreeProvider = ({ children }) => {
  const [treeData, setTreeData] = useState<TreeNode>({
    id: 0,
    locationName: "",
    children: [],
    isLeaf: false,
  });
  const { currentUser } = useAuth();
  const {
    data: orgTreeByTenant,
    isLoading,
    refetch,
  } = useGetAllOrganizationByTenant(currentUser?.tenantId);

  const getAllSelectedIds = (node: treeElement) => {
    const selectedIds: number[] = [];

    // Recursive function to traverse the tree and collect selected IDs
    function traverseAndCollect(node: treeElement) {
      if (node.isSelected) {
        if (!node.id) {
          return;
        }
        selectedIds.push(node.id);
      }

      // If the current node has children, recursively call traverseAndCollect on each child
      if (node.children && node.children.length > 0) {
        node.children.forEach((child) => traverseAndCollect(child));
      }
    }

    // Call traverseAndCollect on the root of the tree
    traverseAndCollect(node);
    return selectedIds;
  };

  // Function to add isSelected key with a value to each node
  const addIsSelected = (node, selectedIds) => {
    // Set isSelected to true if node ID is in selectedIds, otherwise set it to false
    node.isSelected = selectedIds.includes(node.id);

    // If node has children, recursively call addIsSelected on each child
    if (node.children && node.children.length > 0) {
      node.children.forEach((child) => addIsSelected(child, selectedIds));
    }
  };

  // Function to set isSelected for all nodes based on selectedIds array
  const setIsSelectedForAll = (selectedIds) => {
    if (selectedIds.length === 0) {
      return;
    }

    // Deep copy the tree data
    let updatedTreeData = JSON.parse(JSON.stringify(treeData));

    // Apply isSelected updates batched together
    selectedIds.forEach((element) => {
      updatedTreeData = setSelectedAndChildren(element, updatedTreeData);
    });
    setTreeData(updatedTreeData);
    // Update the tree data state
  };
  const setSelectedAndChildren = (nodeId, treeData) => {
    const updatedTreeData = JSON.parse(JSON.stringify(treeData)); // Deep copy to avoid mutating state directly

    // Recursive function to traverse the tree and set isSelected and isParentSelected
    function traverseAndSet(node, ancestors: TreeNode[] = []) {
      const isNodeSelected = node.id === nodeId;
      const isNodeParentSelected = ancestors.some(
        (ancestor) => ancestor.id === nodeId,
      );
      // If the current node's ID matches the provided ID
      if (isNodeSelected) {
        // console.log("Node is selected:", node.id);
        // Toggle isSelected
        node.isSelected = !node.isSelected;

        // If node is now selected, unselect its ancestors including the root node
        if (node.isSelected) {
          ancestors.forEach((ancestor) => {
            ancestor.isSelected = false;
          });
        }

        // If node is selected and has children, set isParentSelected to true for children
        if (node.isSelected && node.children && node.children.length > 0) {
          node.children.forEach((child) => {
            child.isParentSelected = true;
            traverseAndSet(child, [node]); // Traverse children recursively
          });
        }
      } else {
        // If the current node's ID doesn't match the provided ID
        // Check if node's parent is selected or any ancestor is selected
        const parentOrAncestorSelected =
          isNodeParentSelected ||
          ancestors.some((ancestor) => ancestor.isSelected);

        // Unselect node if parent or ancestor is selected
        if (parentOrAncestorSelected && node.isSelected !== undefined) {
          // console.log("Unselecting node:", node.id);
          node.isSelected = false;
        }

        // If the current node has children, recursively call traverseAndSet on each child
        if (node.children && node.children.length > 0) {
          node.children.forEach((child) => {
            traverseAndSet(child, [node, ...ancestors]);
          });
        }
      }
    }

    // Call traverseAndSet on the root of the tree
    traverseAndSet(updatedTreeData);

    // Update the tree data state
    setTreeData(updatedTreeData);
    return updatedTreeData;
  };

  const handleChange = (nodeId) => {
    setSelectedAndChildren(nodeId, treeData);
  };
  const value: valueType = {
    treeNewData: treeData,
    handleChange,
    setIsSelectedForAll,
    setTreeData,
    orgTreeByTenant,
    refetch,
    isLoading,
    getAllSelectedIds,
  };

  return <TreeContext.Provider value={value}>{children}</TreeContext.Provider>;
};
