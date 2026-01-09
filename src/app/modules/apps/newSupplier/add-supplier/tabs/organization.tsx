import React, { useEffect, useState } from "react";
import { Card, Form } from "react-bootstrap";
import location from "../../logo/location.png";
import custom from "../../logo/custom.png";
import ccorporate from "../../logo/corporate.png";
import { useFormContext } from "../formContext";
import { FaCheckCircle } from "react-icons/fa";
import { NewSuppliersData } from "../../types";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useMutation } from "@tanstack/react-query";
import { addSupplierList, editSupplier } from "../../api";
import { queryClient } from "@/queryClient";
import { AxiosError } from "axios";
import { useIntl } from "react-intl";
import { useAuth } from "@/app/modules/auth";

type CardData = {
  value: string;
  imageUrl: string;
};

const cardsData: CardData[] = [
  { value: "Corporate", imageUrl: ccorporate },
  { value: "Custom", imageUrl: custom },
  { value: "Location", imageUrl: location },
];
export default function Organization(props) {
  const [isSubmitting, setSubmit] = useState(false);
  const { cancel, item } = props;
  const onCancel = () => cancel(false);
  const navigate = useNavigate();
  const intl = useIntl();
  const location = useLocation();
  const { currentUser, setIsloader } = useAuth();
  const [pathLocation, setPathLocation] = useState<string>();
  const {
    settingData,
    contactDetails,
    address,
    hierarchy,
    setHierarchy,
    selectedFile,
    activeTab,
    setActiveTab,
  } = useFormContext();
  useEffect(() => {
    setPathLocation(
      location.pathname.split("/")[location.pathname.split("/").length - 1],
    );
  }, [location]);

  const handleCheckboxChange = (value: string) => {
    setHierarchy(value === hierarchy ? "" : value);
  };
  // console.log(item)

  const addSupplierMutation = useMutation({
    mutationKey: ["add-supplier-list"],
    mutationFn: addSupplierList,
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["set-up-suppliers-list"],
      });
      setIsloader(false);
      pathLocation == "suppliers" &&
        toast.success(
          intl.formatMessage({ id: "Supplier Created Successfully" }),
        );

      pathLocation == "add-customer" &&
        toast.success(
          intl.formatMessage({ id: "Customer Created Successfully" }),
        );
      pathLocation == "my-organization" &&
        toast.success(
          intl.formatMessage({ id: "My Organization Created Successfully" }),
        );
      setSubmit(false);
      cancel(false);
    },
    onError: (error) => {
      setSubmit(false);
      if (error instanceof AxiosError && error.response?.status === 409) {
        toast.error(
          intl.formatMessage({ id: "Supplier with the same already exists" }),
        );
        return;
      }

      if (error instanceof AxiosError && error.response?.status === 412) {
        toast.error(error.response.data.message);
        return;
      }
      toast.error(
        error.message ??
          intl.formatMessage({ id: "Failed to create a supplier" }),
      );
    },
  });

  const editSupplierMutation = useMutation({
    mutationKey: ["edit-supplier-list"],
    mutationFn: editSupplier,
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["set-up-suppliers-list"],
      });

      setIsloader(false);
      pathLocation == "suppliers" &&
        toast.success(
          intl.formatMessage({ id: "Supplier Updateed Successfully" }),
        );
      pathLocation == "add-customer" &&
        toast.success(
          intl.formatMessage({ id: "Customer Updateed Successfully" }),
        );
      setSubmit(false);
      pathLocation !== "my-organization" && cancel(false);
      // cancel(false);
    },

    onError: (error) => {
      setSubmit(false);
    },
  });

  const handelSubmit = async () => {
    let newAddress: any = [];
    address?.tenantAddresses.map((ele) => {
      if (
        !ele.city &&
        !ele.country &&
        !ele.currency &&
        !ele.locale &&
        !ele.state &&
        !ele.street1
      ) {
        if (newAddress.length === 0) {
          newAddress = [];
        }
      } else {
        newAddress = address.tenantAddresses;
        return;
      }
    });

    try {
      setSubmit(true);
      if (hierarchy) {
        console.log(settingData);

        const paylaodData: NewSuppliersData = {
          id: settingData?.id,
          name: settingData?.name ? settingData.name : "",
          displayName: settingData?.displayName ? settingData.displayName : "",
          pcFirstName: settingData?.pcFirstName ? settingData.pcFirstName : "",
          pcLastName: settingData?.pcLastName ? settingData.pcLastName : "",
          pcEmail: settingData?.pcEmail ? settingData.pcEmail : "",
          pcMobilePhoneNumber: settingData?.pcMobilePhoneNumber
            ? settingData.pcMobilePhoneNumber
            : null,
          pcBusinessPhoneNumber: settingData?.pcBusinessPhoneNumber
            ? settingData.pcBusinessPhoneNumber
            : null,
          tags: settingData?.tags.length > 0 ? settingData.tags.join(",") : "",
          hqCountry: settingData?.hqCountry ? settingData.hqCountry : "",
          defLang: settingData?.defLang ? settingData.defLang : "",
          defCurrency: settingData?.defCurrency ? settingData.defCurrency : "",
          esgScore: settingData?.esgScore ? settingData.esgScore : "",
          badge: settingData?.badge ? settingData.badge : "",
          sbtiTarget: settingData?.sbtiTarget ? settingData.sbtiTarget : "",
          logo: settingData.logo,
          status: "Active",
          tenantAddresses: newAddress,
          tenantContacts: contactDetails.tenantContacts
            ? contactDetails.tenantContacts
            : [
                {
                  firstName: "",
                  lastName: "",
                  email: "",
                  mobile: "",
                  workPhone: "",
                },
              ],
          uidValue: settingData?.uidValue ? settingData.uidValue : "",
          uidType: settingData?.uidType ? settingData.uidType : "",
          category: settingData?.category ? settingData.category : "",
          tier: settingData?.tier ? settingData.tier : "",
          hierarchyLevel: hierarchy ? hierarchy : "",
          type:
            pathLocation === "add-customer"
              ? "Customer"
              : pathLocation === "my-organization"
                ? currentUser?.userType
                : "Supplier",
          tenantTypes:
            item?.tenantTypes?.length > 0
              ? item.tenantTypes
              : [
                  {
                    type:
                      pathLocation === "add-customer"
                        ? "Customer"
                        : pathLocation === "my-organization"
                          ? currentUser?.userType
                          : "Supplier",
                  },
                ],
          score: settingData?.score ? settingData.score : 0,
          totalCo2: settingData?.totalCo2 ? settingData.totalCo2 : 0,
          totalCarbonEmissions: settingData?.totalCarbonEmissions
            ? settingData.totalCarbonEmissions
            : 0,
          allocation: settingData?.allocation ? settingData.allocation : 0,
        };
        const data = new FormData();
        data.append(
          "tenantData",
          new Blob([JSON.stringify(paylaodData)], { type: "application/json" }),
        );
        data.append("logo", selectedFile);
        if (item) {
          setIsloader(true);
          await editSupplierMutation.mutateAsync({
            payload: data,
            id: settingData?.id,
            tenantAddresses: [],
          });
          pathLocation === "my-organization" &&
            toast.success(
              intl.formatMessage({ id: "Update Your Organization" }),
            );
          setActiveTab(1);
        } else {
          setIsloader(true);
          await addSupplierMutation.mutateAsync(data);
        }
      } else {
        toast.error(
          intl.formatMessage({ id: "Please Select Hierarchy level " }),
        );
      }
    } catch (e) {
      setIsloader(false);
      toast.error((e as Error).message);
    } finally {
      setSubmit(false);
    }
  };

  return (
    <>
      <div className="col-10 ms-20">
        <h1 className="mx-12">
          {intl.formatMessage({ id: "Please Select Hierarchy level " })}
        </h1>
        <div className="row mt-15 mx-10 ">
          {cardsData.map((card, index) => (
            <div
              key={index}
              className="col-md-4 mb-3"
              onClick={() => handleCheckboxChange(card.value)}
            >
              <Card
                style={
                  hierarchy === card.value
                    ? {
                        width: "100%",
                        boxShadow: " 8px 8px 12px rgba(0,0,0,0.1)",
                        padding: "10px",
                        border: "3px solid #4CAF50",
                      }
                    : {
                        width: "100%",
                        boxShadow: "  0px 12px 12px rgba(0,0,0,0.1)",
                        padding: "10px",
                      }
                }
              >
                <div>
                  {hierarchy === card.value && (
                    <div
                      className="check-container"
                      style={{
                        position: "absolute",
                        right: "10px",
                        top: "10px",
                      }}
                    >
                      <FaCheckCircle size={40} fill="#4CAF50" />
                    </div>
                  )}
                  <Card.Img
                    variant="top"
                    src={card.imageUrl}
                    style={{ width: "100%", height: "200px" }}
                  />
                </div>
                <Card.Body>
                  <Card.Title>
                    {hierarchy === card.value ? (
                      <h2 className="text-center text-success">
                        {intl.formatMessage({ id: card.value })}{" "}
                      </h2>
                    ) : (
                      <h2 className="text-center">
                        {intl.formatMessage({ id: card.value })}
                      </h2>
                    )}
                  </Card.Title>
                </Card.Body>
              </Card>
            </div>
          ))}
        </div>
      </div>
      <div className="form-group mx-20">
        <div className=" d-flex  justify-content-end   gap-20 p-15 m-10">
          <button
            type="button"
            className="btn btn-primary btn-lg px-10"
            onClick={() =>
              item ? setActiveTab(activeTab - 1) : setActiveTab(activeTab - 2)
            }
          >
            {intl.formatMessage({ id: "CANCEL" })}{" "}
          </button>
          {/* <button
          type="submit"
          className="btn btn-primary btn-lg px-10 "
          onClick={handelSubmit}
        >
          {activeTab == 5 ? "Submit" : "Next"}
        </button> */}
          {/* {pathLocation !== "hierarchy" && ( */}
          <button
            type="submit"
            className="btn btn-primary btn-lg px-10"
            data-kt-users-modal-action="submit"
            disabled={isSubmitting}
            onClick={handelSubmit}
          >
            {!isSubmitting ? (
              <span className="indicator-label">
                {intl.formatMessage({ id: "Submit" })}
              </span>
            ) : (
              <span className="indicator-progress" style={{ display: "block" }}>
                {intl.formatMessage({ id: "  Please wait..." })}

                <span className="spinner-border spinner-border-sm align-middle ms-2"></span>
              </span>
            )}
          </button>
          {/* )} */}
        </div>
      </div>
    </>
  );
}
