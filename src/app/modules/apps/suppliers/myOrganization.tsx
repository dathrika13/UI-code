import { useQuery } from "@tanstack/react-query";
import { myOrganization } from "./api";
import { SuppliersData } from "./types";
import { useEffect, useMemo, useState } from "react";
import { SupplierForm } from "./form";
import { getAuth, useAuth } from "../../auth";
import { Loader } from "@/app/components/Loader";
import { AddSupplier } from "../newSupplier/add-supplier/addSupplier";
import { FormProvider } from "../newSupplier/add-supplier/formContext";

export default function MyOrganization({
  isEditable = true,
}: {
  isEditable?: boolean;
}) {
  const [selectedItem, setSelectedItem] = useState<SuppliersData | null>(null);
  const [isAddSupplierFormOpen, setAddSupplierFormOpen] =
    useState<boolean>(false); // Changed initial state to false
  const { currentUser } = useAuth();
  const API_BASE_URL = `${import.meta.env.REACT_APP_API_URL}/components/api`;

  useEffect(() => {
    getCall();
  }, [currentUser?.tenantId, isEditable]);
  function getCall() {
    const auth = getAuth();
    fetch(`${API_BASE_URL}/tenant/${currentUser?.tenantId}`, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${auth?.token}`, // Add the Authorization header with the token
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Network response was not ok");
        }
        return response.json(); // assuming response is JSON
      })
      .then((data) => {
        // Process the JSON data
        setSelectedItem(data?.data[0]);
      })
      .catch((error) => {
        console.error("There was a problem with the fetch operation:", error);
      });
  }
  // const { data, isLoading, isError, refetch } = useQuery({
  //   queryKey: ["my-organization-list", currentUser?.tenantId], // Corrected the queryKey spelling
  //   queryFn: () => myOrganization(currentUser?.tenantId),
  //   staleTime: 1000,
  //   refetchOnMount: true,
  //   enabled: currentUser?.tenantId !== null,
  // });

  // const selectedItem = data?.data[0];
  if (selectedItem) {
    return (
      <>
        {selectedItem && (
          <FormProvider item={selectedItem && selectedItem}>
            <AddSupplier
              cancel={(b) => {}}
              item={selectedItem}
              isEditable={true}
            />
          </FormProvider>
        )}
      </>
    );
  }
}
