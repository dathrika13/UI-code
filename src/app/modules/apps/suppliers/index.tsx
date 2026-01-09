import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  deleteSupplier,
  editSupplier,
  fetchSuppliersList,
  getCardsDataByTenantId,
  shareCredentials,
  useGetEngagamentSummary,
  useGetSupplierSummary,
} from "./api";
import { TableGridComponent } from "../../../components/TableGrid";
import {
  ColumnConfiguration,
  SortDirection,
} from "../../../components/TableGrid/types";
import { SuppliersData } from "./types";
import { KTCard, KTIcon } from "../../../../_metronic/helpers";
import { useCallback, useEffect, useRef, useState } from "react";
import Icon1 from "../../../../../assets/analyze.svg";
import "./suppliers.css";
import { Button, Modal } from "react-bootstrap";
import noRecordsImg from "/No Records Found.svg";
import mindmap from "../../../../../assets/Mindmap.svg";
import Papa from "papaparse";
import { FormattedMessage, useIntl } from "react-intl";
import { useLocation, useNavigate } from "react-router-dom";
import { Table } from "@tanstack/react-table";
import toast from "react-hot-toast";
import { PageTitle } from "@/_metronic/layout/core";
import userlogo from "/building.svg";
import "../../../../app/modules/formDesigner/formdesign.scss";
import Invite from "./form/invite";
import { AddSupplier } from "../newSupplier/add-supplier/addSupplier";
import { FormProvider } from "../newSupplier/add-supplier/formContext";
import { useAuth } from "../../auth";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import "../../../../../public/buttonStyles.css";
import importIcon from "../../../../../assets/Import 1.svg";
import exportIcon from "../../../../../assets/Export-Icon.svg";

import completed from "../../../../../assets/Completed 1.svg";
import Engagement from "../../../../../assets/Engagement 1.svg";
import NoResponse from "../../../../../assets/NoResponse.svg";
import InProgress from "../../../../../assets/Inprogress 1.svg";
import TotalSuppliers from "../../../../../assets/Total-Suppliers.svg";
import buildingIcon from "../../../../../assets/Supplier-Placeholder 2.svg";

import attachmentIcon from "../../../../../assets/Attachement.svg";

import { exportDataList } from "@/app/pages/notification/api";
import { AxiosError } from "axios";
import MetricsAndRecomedationsSupplier from "./MetricsAndRecomedationsSupplier";
import SupplierAssesmentScreen from "./SupplierAssesmentScreen";
import DashboardProgressModal from "./dashboardProgressModal";
import EngagementSummary from "./engagementSummary";
import CustomDropdown from "@/app/components/CustomDropDown";
import { CiExport, CiImport } from "react-icons/ci";
import EditableCell from "@/app/components/TableGrid/editableCell";
import InsightsPage from "@/app/pages/insights";
import { IoIosAdd, IoMdArrowRoundBack } from "react-icons/io";
import { MdAdd } from "react-icons/md";
import { formatDate } from "@/app/utils/formateDate";
import EditableTags from "@/app/components/editableTagsInColumn";
import { ImAttachment } from "react-icons/im";

export const toAbsoluteUrl = (pathname: string) => {
  const baseURL = import.meta.env.BASE_URL;

  let url = pathname;
  if (baseURL === "/") {
    return url;
  }
  return baseURL + url;
};
const Suppliers = (): JSX.Element => {
  const intl = useIntl();
  const location = useLocation();
  const dataEngagement: any = location.state;
  const tableRef = useRef<{ table: Table<SuppliersData> } | null>(null);
  const navigate = useNavigate();
  const { currentUser, setIsloader } = useAuth();
  const [allocationColor, setAllocationColor] = useState("");
  const [scoreColor, setScoreColor] = useState("");
  const [totalCo2Color, setTotalCo2Color] = useState("");
  const [showModalDelete, setShowModalDelete] = useState(false);
  const [showModalShare, setShowModalShare] = useState(false);
  const [deleteSelectedRow, setDeleteSelectedRow] = useState<any>(null);
  const [shareSelectedRow, setShareSelectedRow] = useState<any>(null);
  const [aItemsList, setAItemsList] = useState<any>(null);
  const [_selectedFile, setSelectedFile] = useState<File | null>();
  const [cardState, setCardState] = useState<string>(
    dataEngagement?.key !== "Engagement"
      ? intl.formatMessage({ id: "TOTAL_SUPPLIERS" })
      : intl.formatMessage({ id: "ENGAGEMENT" }),
  );
  const [t, setT] = useState(false);
  const [filterList, setFilterList] = useState("");
  const importRef = useRef<HTMLInputElement | null>(null);
  const queryParams = new URLSearchParams(location.search);
  const page = queryParams.get("page");
  let Urlpath =
    location.pathname.split("/")[location.pathname.split("/").length - 1];

  const queryClient = useQueryClient();
  const [isAddSupplierFormOpen, setAddSupplierFormOpen] =
    useState<Boolean>(false);
  const [selectedItem, setSelectedItem] = useState<SuppliersData | null>(null);
  const [deleteMessage, setDeleteMessage] = useState<string>("");
  const [pageNumber, setPageNumber] = useState<number | undefined>(0);
  const [showMetrics, setShowMetrics] = useState<boolean>(false);
  const [metricsInfo, setMetricsInfo] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedFile] = useState<File | any>();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showInsights, setShowInsights] = useState(false);

  const [metricsItenOnAnalyze, setMetricsItenOnAnalyze] =
    useState<SuppliersData>();
  const { data: supplierSummanry } = useGetSupplierSummary(
    currentUser?.tenantId,
  );

  const {
    data: EngagementList,
    isLoading: Loading,
    isError: Errors,
  } = useGetEngagamentSummary(currentUser?.tenantId);
  const handleCloseProgressModal = () => {
    setShowModal(false);
    setMetricsInfo(metricsItenOnAnalyze);
    setShowMetrics(true);
  };

  console.log(EngagementList);

  const exportData = useMutation({
    mutationKey: ["Export-calculator-list"],
    mutationFn: exportDataList,
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["expport  Calculator List"],
      });
    },
    onError: (error) => {
      if (error instanceof AxiosError && error.response?.status === 409) {
        toast.error(intl.formatMessage({ id: "EXPORT_CALCULATOR_LIST" }));
        return;
      }
    },
  });

  const onExport = async () => {
    setIsloader(true);
    const payload = {
      tenantId: currentUser?.tenantId,
      templateId: "1",
      fileType: "json",
      calculatorType: Urlpath === "customers" ? "Customer" : "Supplier",
    };
    let filteredCalculator: any = [];
    let CallData: any = await exportData.mutateAsync(payload);

    let address = [{}];
    // Function to remove specified keys from each object
    function removeKeys(objects, keysToRemove) {
      return objects.map((obj) => {
        obj["addressType"] = obj?.tenantAddressDtos
          ? obj.tenantAddressDtos[0].addressType
          : null;
        obj["street1"] = obj?.tenantAddressDtos
          ? obj?.tenantAddressDtos[0].street1
          : null;
        obj["street2"] = obj?.tenantAddressDtos
          ? obj?.tenantAddressDtos[0].street2
          : null;
        obj["city"] = obj?.tenantAddressDtos
          ? obj?.tenantAddressDtos[0].city
          : null;
        obj["state"] = obj?.tenantAddressDtos
          ? obj?.tenantAddressDtos[0].state
          : null;
        obj["country"] = obj?.tenantAddressDtos
          ? obj?.tenantAddressDtos[0].country
          : null;
        obj["locale"] = obj?.tenantAddressDtos
          ? obj?.tenantAddressDtos[0].country
          : null;
        obj["currency"] = obj?.tenantAddressDtos
          ? obj?.tenantAddressDtos[0].currency
          : null;
        let newObj = { ...obj };
        newObj?.tenantAddressDtos !== null &&
          address.push(newObj?.tenantAddressDtos);
        keysToRemove.forEach((key) => delete newObj[key]);
        return newObj;
      });
    }

    // Keys to be removed
    const keysToRemove = [
      "tenantId",
      "netZeroCommitDate",
      "dataKey",
      "dataValue",
      "dataType",
      "tenantAddressDtos",
    ];
    // Remove keys from the data array
    let newData = removeKeys(CallData, keysToRemove);

    let flattenedArray = address.flatMap((item) =>
      Array.isArray(item) ? item : [item],
    );

    filteredCalculator = [newData, flattenedArray.slice(1)];

    if (!filteredCalculator) {
      return;
    }

    try {
      for (let i = 0; i < filteredCalculator.length; i++) {
        const csv = Papa.unparse(filteredCalculator[i]);
        var csvData = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        var csvURL = window.URL.createObjectURL(csvData);
        const formattedDate = formatDate(new Date());

        var testLink = document.createElement("a");
        testLink.href = csvURL;
        testLink.setAttribute("test", "test.csv");
        if (filteredCalculator[i].length === 0) {
          break;
        }
        testLink.download = `${payload.calculatorType}${i === 1 ? "_address" : "_"}${formattedDate}.csv`;
        testLink.click();
      }
      setIsloader(false);
      toast.success(intl.formatMessage({ id: "Data Exported Successfully" }));
    } catch (error) {
      setIsloader(false);
      toast.error(intl.formatMessage({ id: "unable to download data" }));
    }
  };

  const {
    data,
    isLoading: laodListData,
    isError,
    refetch,
  } = useQuery({
    queryKey: [`${Urlpath + currentUser?.email}`],
    queryFn: () => fetchSuppliersList(Urlpath === "help" ? page : Urlpath),
    refetchOnWindowFocus: false,
  });

  const {
    isLoading,
    data: cardsData,
    refetch: cardsRefetchData,
  } = useQuery({
    queryKey: ["get-card-data-by-tenant-id", cardState],
    queryFn: () => getCardsDataByTenantId(currentUser?.tenantId),
  });

  useEffect(() => {
    setIsloader(laodListData);
  }, [laodListData]);

  const handleAddSupplier = useCallback(() => {
    location.pathname.split("/").includes("suppliers")
      ? navigate(`add-supplier`)
      : navigate(`add-customer`);
    setAddSupplierFormOpen(true);
  }, []);

  const CustomDeleteToastSuppliers = () => (
    <div style={{ display: "flex" }}>
      <span
        style={{
          marginLeft: "10px",
          marginRight: "10px",
          backgroundColor: "#FFF5F8",
          padding: "10px",
          display: "inline-block",
          width: "400px",
          height: "80px",
        }}
      >
        <h5 style={{ color: "#ff4b4b" }} className="mb-1">
          <img
            src={toAbsoluteUrl("/DeleteImage.svg")}
            alt="Supplier deleted"
            style={{ width: "25px", marginLeft: "10px", marginRight: "10px" }}
          />

          {intl.formatMessage({ id: "Deleted" })}
        </h5>
        <div
          style={{ marginLeft: "45px", marginRight: "10px", color: "#ff4b4b" }}
        >
          {intl.formatMessage({ id: "Supplier deleted successfully" })}
        </div>
      </span>
    </div>
  );

  const CustomDeleteToastCustomers = () => (
    <div style={{ display: "flex" }}>
      <span
        style={{
          marginLeft: "10px",
          marginRight: "10px",
          backgroundColor: "#FFF5F8",
          padding: "10px",
          display: "inline-block",
          width: "400px",
          height: "80px",
        }}
      >
        <h5 style={{ color: "#ff4b4b" }} className="mb-1">
          <img
            src={toAbsoluteUrl("/DeleteImage.svg")}
            alt="Customer deleted"
            style={{ width: "25px", marginLeft: "10px", marginRight: "10px" }}
          />
          {intl.formatMessage({ id: "Deleted" })}
        </h5>
        <div
          style={{ marginLeft: "45px", marginRight: "10px", color: "#ff4b4b" }}
        >
          {intl.formatMessage({ id: "Customer deleted successfully" })}
        </div>
      </span>
    </div>
  );

  const deleteMutation = useMutation({
    mutationFn: deleteSupplier,
    mutationKey: ["delete-supplier"],
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["set-up-suppliers-list"],
      });

      if (Urlpath === "suppliers") {
        toast.custom(<CustomDeleteToastSuppliers />, {
          duration: 1000, // duration in milliseconds (1000ms = 1 second)
        });
      }

      if (Urlpath === "add-customer") {
        toast.custom(<CustomDeleteToastCustomers />, {
          duration: 1000, // duration in milliseconds (1000ms = 1 second)
        });
      }
    },
    onError: (error) => {
      setDeleteMessage("Something went wrong while deleting supplier");
      toast.error(
        intl.formatMessage({
          id: "Something went wrong while deleting supplier",
        }),
      );
    },
  });
  const { mutateAsync: deleteForm } = useMutation({
    mutationKey: ["delete-supplier"],
    mutationFn: deleteSupplier,
    onSettled: () => {
      tableRef.current?.table.resetRowSelection();
    },
  });
  const { mutateAsync: ShareForm } = useMutation({
    mutationKey: ["share-supplier"],
    mutationFn: shareCredentials,
    onSettled: () => {
      tableRef.current?.table.resetRowSelection();
    },
  });
  const editSupplierMutation = useMutation({
    mutationKey: ["edit-supplier-list"],
    mutationFn: editSupplier,
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["set-up-suppliers-list"],
      });
    },
  });
  const handleCloseModal = () => {
    setShowModalDelete(false);
    setShowModalShare(false);
    setDeleteSelectedRow(null);
    setShareSelectedRow(null);
  };
  const deleteFormItem = async () => {
    // delete from row for single delete
    if (deleteSelectedRow && !Array.isArray(deleteSelectedRow)) {
      try {
        await deleteForm(deleteSelectedRow);

        //toast.success(`Form delete successfully`);
        if (Urlpath === "suppliers") {
          toast.custom(<CustomDeleteToastSuppliers />, {
            duration: 1000, // duration in milliseconds (1000ms = 1 second)
          });
        }

        if (Urlpath === "customers") {
          toast.custom(<CustomDeleteToastCustomers />, {
            duration: 1000, // duration in milliseconds (1000ms = 1 second)
          });
        }
        setDeleteSelectedRow(null);
        refetch();
      } catch (error) {
        toast.error(intl.formatMessage({ id: "Something went wrong" }));
        console.error("Delete failed", error);
      }
    } else if (Array.isArray(deleteSelectedRow)) {
      try {
        for (const row of deleteSelectedRow) {
          const response = await deleteForm([row]);
        }
        setPageNumber(
          tableRef.current?.table?.getState()?.pagination?.pageIndex,
        );
        // console.log(tableRef.current?.table.getState().pagination.pageIndex)
        // tableRef.current?.table.setPageIndex(tableRef.current?.table.getState().pagination.pageIndex)
        toast.success(
          `${deleteSelectedRow.length} ${intl.formatMessage({ id: "FORM_DELETE_SUCCESS" })}`,
        );
      } catch (error) {
        // toast.success(`Form delete successfully`);
        if (Urlpath === "suppliers") {
          toast.custom(<CustomDeleteToastSuppliers />, {
            duration: 1000, // duration in milliseconds (1000ms = 1 second)
          });
        }

        if (Urlpath === "customers") {
          toast.custom(<CustomDeleteToastCustomers />, {
            duration: 1000, // duration in milliseconds (1000ms = 1 second)
          });
        }
      }
      refetch();

      setDeleteSelectedRow(null);
    }

    setShowModalDelete(false);
  };

  const shareFormItem = async () => {
    if (shareSelectedRow && !Array.isArray(shareSelectedRow)) {
      try {
        await ShareForm(shareSelectedRow);
        toast.success(intl.formatMessage({ id: `Shared successfully` }));
        setShareSelectedRow(null);
        refetch();
      } catch (error) {
        toast.error(intl.formatMessage({ id: "Something went wrong" }));
        console.error("Share failed", error);
      }
    } else if (Array.isArray(shareSelectedRow)) {
      try {
        const response = await ShareForm({
          supplierList: shareSelectedRow,
          tenantId: currentUser?.tenantId,
        });
        toast.success(
          `${shareSelectedRow.length} ${intl.formatMessage({ id: "EXPORT_CALCULATOR_LIST" })}`,
        );
      } catch (error) {
        toast.error(intl.formatMessage({ id: "Something went wrong" }));
        console.error("Share failed", error);
      }
      refetch();
      setShareSelectedRow(null);
    }
    setShowModalShare(false);
  };

  const handleDelete = (item, table) => {
    //   let itemData = [item?.id, item?.type];
    //   deleteMutation.mutate(itemData);
    let itemData = [item?.id, item?.type];
    setDeleteSelectedRow(itemData); // Store itemData for deletion
    setShowModalDelete(true); // Show delete confirmation modal
  };

  const handleEdit = (item: SuppliersData) => {
    setAddSupplierFormOpen(true);
    setSelectedItem(item);
    if (item?.type === "Supplier" && item.status === "Active") {
      navigate(`edit-supplier`, { state: { itemData: item } });
    } else if (item?.type === "Customer") {
      navigate(`edit-customer`, { state: { itemData: item } });
    } else if (item?.type === "Supplier" && item.status === "Inactive") {
      navigate(`edit-invite-supplier`, { state: { itemData: item } });
    }

    // item?.type === "Supplier" && item.status === "Inactive"
    //   ? navigate(`edit-invite-supplier`)
    //   : item?.type === "edit-supplier"
    //     ? navigate(`edit-supplier`)
    //     : navigate(`edit-customer`);
  };

  const deleteRow = (id: any) => {
    setShowModalDelete(true);
    setDeleteSelectedRow(id);
  };

  const assesmentView = () => {
    setAItemsList("");
    setT(true);
  };

  const ShareRow = (id: any) => {
    setShowModalShare(true);
    setShareSelectedRow(id);
  };

  const assessmentRows = (id: any) => {
    navigate(`/setup/assessments/list?supplierId=${id.join(",")}`);
  };

  useEffect(() => {
    if (deleteMessage !== "") {
      setTimeout(() => {
        setDeleteMessage("");
      }, 3000);
    }
  }, [deleteMessage]);

  const shareCredentialMutation = useMutation({
    mutationKey: ["share-credential"],
    mutationFn: shareCredentials,
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["set-up-share-credential"],
      });
      toast.success(
        intl.formatMessage({
          // id: "Your credentials have been shared successfully",
          id: "Metrics Report is shared successfully",
        }),
      );
      refetch();
    },
    onError: (error) => {
      toast.error(error.message);
      refetch();
    },
  });

  useEffect(() => {
    let data: any = location?.state;
    if (Urlpath === "add-supplier" || Urlpath === "add-customer") {
      setAddSupplierFormOpen(true);
    }
    if (
      Urlpath === "edit-supplier" ||
      Urlpath === "edit-customer" ||
      Urlpath === "edit-invite-supplier"
    ) {
      setSelectedItem(data?.itemData);
      setAddSupplierFormOpen(true);
    }
  }, []);
  useEffect(() => {
    if (Urlpath === "customers" || Urlpath === "suppliers") {
      setAddSupplierFormOpen(false);
    }
  }, [Urlpath]);

  const sampleFun = () => {
    window.open(
      `./sample/${Urlpath === "customers" ? "customer" : "supplier"}.csv`,
    );
  };
  const handleShareCredentials = async (
    location: string,
    item?: SuppliersData,
  ) => {
    const selectedRows = tableRef.current?.table.getSelectedRowModel();

    if (selectedRows?.rows.length == 0 && location === "from header") {
      toast.error(
        intl.formatMessage({ id: "Please select supplier by checkbox" }),
      );
      return;
    } else {
      let IDLIST;
      if (!item && location === "from header") {
        IDLIST = selectedRows?.rows.map((el) => el.original.id);
        await shareCredentialMutation.mutateAsync({
          tenantId: currentUser?.tenantId,
          supplierList: IDLIST,
        });
      } else {
        IDLIST = [item?.id];
        await shareCredentialMutation.mutateAsync({
          tenantId: currentUser?.tenantId,
          supplierList: IDLIST,
        });
      }
    }
  };

  const supplierMetricsInfo = (item) => {
    if (page) {
      return;
    }
    setMetricsInfo(item);
    setShowMetrics(true);
  };

  const navigatingSupplerToDoRepo = (item) => {
    supplierMetricsInfo(item);
    navigate("/setup/documents", {
      state: { supplierData: item }, // Passing data in state
    });
  };
  const handleSave = async (item, fieldName, newValue, options = {}) => {
    try {
      // Show loader
      setIsloader(true);
      let processedValue = newValue;
      if (typeof item[fieldName] === "number") {
        processedValue = Number(newValue);
        if (isNaN(processedValue)) {
          throw new Error(`Invalid number format for ${fieldName}`);
        }
      } else if (typeof item[fieldName] === "boolean") {
        processedValue = newValue === "true" || newValue === true;
      }
      const updatedItem = { ...item, [fieldName]: processedValue };
      const formData = new FormData();
      formData.append(
        "tenantData",
        new Blob([JSON.stringify(updatedItem)], {
          type: "application/json",
        }),
      );

      if (selectedFile) {
        formData.append("logo", selectedFile);
      }
      await editSupplierMutation.mutateAsync({
        payload: formData,
        id: updatedItem?.id,
        tenantAddresses: [],
      });
      await refetch();
    } catch (error) {
      // Handle error
      console.error("Error updating item:", error);
    } finally {
      setIsloader(false);
    }
  };
  const columnConfig: ColumnConfiguration<SuppliersData>[] = [
    {
      id: "name",
      title: intl.formatMessage({
        id: `${Urlpath === "customers" ? intl.formatMessage({ id: "Customer Name" }) : intl.formatMessage({ id: "Supplier name" })}`,
        // id: "Supplier ",
      }),
      render: (item, items, index, isLoading) => {
        if (item.logo) {
          return (
            <>
              <div
                className="d-flex hoverNameSuppliers align-items-center justify-content-start  gap-5"
                onClick={() => handleEdit(item)}
              >
                <img
                  className=""
                  style={{ maxHeight: "35px", maxWidth: "35px" }}
                  src={`data:image/jpeg;base64,${item.logo}`}
                  alt=""
                />

                <span
                  className="hoverNameSuppliers  fs-6"
                  style={{ cursor: "pointer" }}
                >
                  {item?.name || "null"}
                </span>
              </div>
            </>
          );
        } else {
          return (
            <>
              <div
                className="d-flex hoverNameSuppliers align-items-center justify-content-start  gap-5"
                onClick={() => handleEdit(item)}
                style={{
                  cursor: "pointer",
                }}
              >
                <img
                  className=" border border-2 rounded-circle"
                  src={buildingIcon}
                  style={{ height: "35px", width: "35px" }}
                  alt=""
                ></img>
                <span className="" style={{ cursor: "pointer" }}>
                  {item?.name || "null"}
                </span>
              </div>
            </>
          );
        }
      },
      isSearchable: true,
      sort: {
        value: (item) => item.name,
      },
      size: 200,
    },
    // {
    //   id: "hqCountry",
    //   title: intl.formatMessage({ id: "hqCountry" }),
    //   render: (item, items, index, isLoading) => {
    //     // if (isLoading) return <Loader />;
    //     return (
    //       <span
    //         className="text-black fw-normal"
    //         onClick={() => supplierMetricsInfo(item)}
    //       >
    //         {item.hqCountry}
    //       </span>
    //     );
    //   },
    //   sort: {
    //     value: (item) => item.hqCountry,
    //   },
    // },

    {
      id: "category",
      title: intl.formatMessage({ id: "Category" }),
      render: (item, items, index, isLoading) => {
        // if (isLoading) return <Loader />;
        return (
          <span
            className=" fw-normal"
            // style={{ color: "#848584" }}
            // onClick={() => supplierMetricsInfo(item)}
          >
            {item.category}
          </span>
        );
      },
      sort: {
        value: (item) => item.category,
      },

      isSearchable: true,
    },

    // {
    //   id: "pcEmail",
    //   title: intl.formatMessage({ id: "PRIMARY CONTACT" }),
    //   render: (item, items, index, isLoading) => {
    //     if (isLoading) return <span>--</span>;
    //     return (
    //       <span
    //         className="text-black fw-normal"
    //         onClick={() => supplierMetricsInfo(item)}
    //       >
    //         {item.pcEmail}
    //       </span>
    //     );
    //   },
    //   // size: 300,
    // },
    // {
    //   id: "esgScore",
    //   title: intl.formatMessage({ id: "ESG RATTING" }),
    //   render: (item, items, index, isLoading) => {
    //     if (isLoading) return <span>--</span>;
    //     return (
    //       <span onClick={() => supplierMetricsInfo(item)}>{item.esgScore}</span>
    //     );
    //   },
    // },
    {
      id: "answeredKpis",
      title: intl.formatMessage({ id: "Data" }),
      render: (item: any, items, index, isLoading) => {
        if (isLoading) return <span>--</span>;
        return (
          <span
            className="hoverNameSupplie fw-normal fs-6"
            style={{ cursor: "pointer" }}
            onClick={() => supplierMetricsInfo(item)}
            // className={clsx("badge fs-6 p-3 rounded-2", {
            //   "badge-light-success": item.status === "Active",
            //   "badge-light-danger": item.status !== "Active" || null,
            // })}
          >
            {item?.answeredKpis}
          </span>
        );
      },
      size: 110,

      sort: {
        // value: (item) => Number(item?.answeredKpis ?? 0),
        value: (item) => item.answeredKpis?.toString(),
      },

      isSearchable: true,
    },
    // {
    //   id: "sbtiTarget",
    //   title: intl.formatMessage({ id: "SBTI Target" }),
    //   render: (item: any, items, index, isLoading) => {
    //     // if (isLoading) return <Loader />;
    //     return (
    //       <span
    //         className="text-black fw-normal"
    //         // onClick={() => supplierMetricsInfo(item)}
    //       >
    //         {/* {item.category} */}
    //         {item?.sbtiTarget ? item?.sbtiTarget : ""}
    //       </span>
    //     );
    //   },
    //   size: 100,
    //   isSearchable: true,
    //   sort: {
    //     value: (item) => item?.sbtiTarget,
    //   },
    // },
    {
      id: "totalCo2",
      title: intl.formatMessage({ id: "Total Co2" }),
      render: (item: any, items, index, isLoading) => {
        if (isLoading) return <span>--</span>;

        const value = item?.totalCo2 ?? 0;

        // if (value < 10) {
        //   setTotalCo2Color("text-danger");
        // } else if (value > 50 && value < 80) {
        //   setTotalCo2Color("text-warning");
        // } else if (value > 80) {
        //   setTotalCo2Color("text-success");
        // }

        return (
          <EditableCell
            value={value}
            onSave={handleSave}
            item={item}
            fieldName="totalCo2"
            validator={(val) => !isNaN(Number(val)) && Number(val) >= 0}
            prefix=""
            suffix=""
            type="number"
            valueMode="totalco2"
            totalCo2Color={totalCo2Color}
            allocationColor={""}
            scoreColor={""}
          />
        );
      },
      size: 150,
      isSearchable: true,
      sort: {
        value: (item) => item?.totalCo2?.toString() ?? 0,
      },
    },
    {
      id: "score",
      title: intl.formatMessage({ id: "SCORE" }),
      render: (item: SuppliersData, items, index, isLoading) => {
        if (isLoading) return <span>--</span>;

        const value = item?.score ?? 0;

        // if (value < 10) {
        //   setScoreColor("text-success");
        // } else if (value > 50) {
        //   setScoreColor("text-warning");
        // } else {
        //   setScoreColor("text-danger");
        // }

        return (
          <EditableCell
            value={value}
            onSave={handleSave}
            item={item}
            fieldName="score"
            validator={(val) =>
              !isNaN(Number(val)) && Number(val) >= 0 && Number(val) <= 100
            }
            prefix=""
            suffix=""
            type="number"
            valueMode="score"
            totalCo2Color={""}
            allocationColor=""
            scoreColor={scoreColor}
          />
        );
      },
      size: 70,
      isSearchable: true,
      sort: {
        value: (item) => item?.score?.toString() ?? 0,
      },
    },
    // {
    //   id: "tags",
    //   title: intl.formatMessage({ id: "TAGS" }),
    //   render: (item, items, index, isLoading) => {
    //     const tags = item.tags ? item.tags : "";
    //     // Function to generate a random color
    //     const getRandomColor = () => {
    //       const letters = "0123456789ABCDEF";
    //       let color = "#";
    //       for (let i = 0; i < 6; i++) {
    //         color += letters[Math.floor(Math.random() * 16)];
    //       }
    //       return color;
    //     };

    //     return (
    //       <div className="d-flex flex-wrap">
    //         {tags &&
    //           tags.split(",").map((i, idx) => (
    //             <span
    //               key={idx}
    //               className="text-black fw-normal m-1 px-2 rounded text-white"
    //               style={{ backgroundColor: getRandomColor() }} // Apply random color
    //               // onClick={() => supplierMetricsInfo(item)}
    //             >
    //               {/* <BsStars className="mx-1" /> */}
    //               {i}
    //             </span>
    //           ))}
    //       </div>
    //     );
    //   },
    //   isSearchable: true,
    //   // size: 250,
    // },
    {
      id: "tags",
      title: intl.formatMessage({ id: "Tags" }),
      render: (item, items, index, isLoading) => {
        const tags = item.tags ? item.tags : "";

        return <EditableTags tags={tags} onSave={handleSave} item={item} />;
      },
      isSearchable: true,
      size: 250,
    },
    {
      id: "Allocation",
      title: intl.formatMessage({ id: "Allocation" }),
      render: (item) => {
        // if (!item?.allocation && item?.allocation !== 0) return <span> </span>;

        const value = item?.allocation ?? 0;
        if (value < 10) {
          setAllocationColor("text-danger");
        } else if (value > 50 && value < 80) {
          setAllocationColor("text-warning");
        } else if (value > 80) {
          setAllocationColor("text-success");
        }

        return (
          <EditableCell
            value={value}
            onSave={handleSave}
            item={item}
            fieldName="allocation"
            validator={(val) =>
              !isNaN(Number(val)) && Number(val) >= 0 && Number(val) <= 100
            }
            prefix=""
            suffix="%"
            type="number"
            valueMode="allLocation"
            allocationColor={allocationColor}
            scoreColor=""
            totalCo2Color=""
          />
        );
      },
      isSearchable: true,
      size: 140,
      sort: {
        value: (item) => item?.allocation?.toString() ?? 0,
      },
    },

    // {
    //   id: "Attachments",
    //   title: intl.formatMessage({ id: "Attachments" }),
    //   render: (item, items, index, isLoading) => {
    //     // if (isLoading) return <Loader />;
    //     return (
    //       <span
    //         className="text-primary fw-normal"
    //         // onClick={() => supplierMetricsInfo(item)}
    //         onClick={() => {
    //           navigatingSupplerToDoRepo(item);
    //         }}
    //       >
    //         <ImAttachment className="fs-1 cursor-pointer" />
    //       </span>
    //     );
    //   },
    //   size: 120,
    // },
    // {
    //   id: "action",
    //   title: intl.formatMessage({ id: "ACTIONS" }),
    //   render: (item, items, index, isLoading, table) => {
    //     if (isLoading) return <span>--</span>;
    //     return (
    //       <TableActions
    //         hideOption={false}
    //         options={[
    //           {
    //             title: intl.formatMessage({ id: "Share Credentials" }),
    //             onClick: () => handleShareCredentials("from rows", item),
    //           },
    //           {
    //             title: intl.formatMessage({ id: "EDIT" }),
    //             onClick: () => {
    //               handleEdit(item);
    //             },
    //           },
    //           {
    //             title: intl.formatMessage({ id: "DELETE" }),
    //             onClick: () => handleDelete(item, table),
    //           },
    //         ]}
    //       />
    //     );
    //   },
    //   size: 200,
    // },
    {
      id: "action",
      title: intl.formatMessage({ id: "ACTIONS" }),
      render: (item, items, index, isLoading, table) => {
        if (isLoading) return <span>--</span>;

        return (
          <div className="d-flex align-items-center gap-3">
            {/* Edit Icon  */}
            <OverlayTrigger
              placement="top"
              overlay={
                <Tooltip>{intl.formatMessage({ id: "ATTACHMENT" })}</Tooltip>
              }
            >
              <div
                className="relative px-1 py-1 rounded"
                style={{
                  position: "relative",
                  display: "inline-block",
                }}
                onClick={() => navigatingSupplerToDoRepo(item)}
              >
                <ImAttachment
                  style={{ cursor: "pointer", color: "blue" }}
                  size={18}
                />
                {/* <img src={attachmentIcon} alt="" /> */}

                {item?.attachmentCount && item?.attachmentCount > 0 ? (
                  <span
                    className="badge bg-danger"
                    style={{
                      position: "absolute",
                      top: "-5px",
                      right: "-8px",
                      fontSize: "0.7rem",
                      minWidth: "20px",
                      height: "20px",
                      lineHeight: "20px",
                      borderRadius: "50%",
                      padding: "0",
                      textAlign: "center",
                      color: "white",
                      display: "inline-block",
                    }}
                  >
                    {item?.attachmentCount}
                  </span>
                ) : null}
              </div>
            </OverlayTrigger>
            {/* <OverlayTrigger placement="top" overlay={<Tooltip>Edit</Tooltip>}>
              <div>
                <FaEdit
                  style={{ cursor: "pointer", color: "#0d6efd" }}
                  size={20}
                  onClick={() => handleEdit(item)}
                />
              </div>
            </OverlayTrigger> */}

            {/* Share Icon */}
            {/* <OverlayTrigger placement="top" overlay={<Tooltip>Share</Tooltip>}>
              <div>
                <IoShareSocialSharp
                  style={{ cursor: "pointer", color: "#198754" }}
                  size={20}
                  onClick={() => handleShareCredentials("from rows", item)}
                />
              </div>
            </OverlayTrigger> */}

            {/* Delete Icon */}
            {/* <OverlayTrigger placement="top" overlay={<Tooltip>Delete</Tooltip>}>
              <div>
                <RiDeleteBin5Line
                  style={{ cursor: "pointer", color: "#dc3545" }}
                  size={20}
                  onClick={() => {
                    toast("Access Restricted", {
                      style: {
                        textAlign: "center",
                        borderRadius: "10px",
                        fontSize: "15px",
                      },
                    });
                    // handleDelete(item, table)
                  }}
                />
              </div>
            </OverlayTrigger> */}
            <OverlayTrigger
              placement="top"
              overlay={
                <Tooltip id="tooltip-bottom">
                  {intl.formatMessage({ id: "ANALYZE" })}
                </Tooltip>
              }
            >
              <div
                className="text-truncate mx-1  cursor-pointer"
                onClick={() => {
                  // setShowModal(true);
                  // setMetricsItenOnAnalyze(item);
                  supplierMetricsInfo(item);
                  // toast("Access Restricted", {
                  //   style: {
                  //     textAlign: "center",
                  //     borderRadius: "10px",
                  //     fontSize: "15px",
                  //   },
                  // });
                }}
              >
                <img src={Icon1} alt="" />
              </div>
            </OverlayTrigger>

            <div>
              <CustomDropdown
                options={[
                  {
                    label: intl.formatMessage({ id: "CRETE-ACTION-PLAN" }),
                    onClick: () =>
                      navigate("/project-tracker", {
                        state: { tenantId: item?.id },
                      }),
                  },
                  {
                    label: intl.formatMessage({ id: "Start Engagement" }),
                    onClick: () =>
                      navigate(
                        `/setup/assessments/list?supplierId=${item?.id}`,
                      ),
                  },
                  {
                    label: intl.formatMessage({ id: "AI Assistant" }),
                    onClick: () =>
                      toast.error(
                        intl.formatMessage({ id: "ACCESS_RESTRICTED" }),
                      ),
                  },
                  {
                    label: intl.formatMessage({ id: "Edit" }),
                    onClick: () => handleEdit(item),
                  },
                  {
                    label: intl.formatMessage({ id: "DELETE" }),
                    onClick: () => {
                      toast(intl.formatMessage({ id: "ACCESS_RESTRICTED" }), {
                        style: {
                          textAlign: "center",
                          borderRadius: "10px",
                          fontSize: "15px",
                        },
                      });
                      // handleDelete(item, table)
                    },
                    className: "text-danger",
                  },
                ]}
              />
            </div>
          </div>
        );
      },
      size: 100,
    },
  ];

  console.log(data?.data, "da");

  const sortedDaataWithTotalKpis = (data) => {
    return data?.data
      ?.sort((a, b) => a?.answeredKpis - b?.answeredKpis)
      .reverse();
  };

  const tableProps = {
    pageNumber: pageNumber,
    items: sortedDaataWithTotalKpis(data) ?? [],
    columnConfig,
    isError: isError,
    isShowDeleteButton: true,
    isShowShareButton: true,
    async onDelete(rows) {
      const rowIDs = rows.map((row) => row.original.id);
      deleteRow(rowIDs);
    },
    async onShare(rows) {
      const rowIDs = rows.map((row) => row.original.id);
      ShareRow(rowIDs);
    },
    async onNewAssessment(rows) {
      const rowIDs = rows.map((row) => row.original.id);
      assessmentRows(rowIDs);
    },
    async(rows) {
      const rowIDs = rows?.map((row) => row?.id);
      // assesmentView();
      setAItemsList(rows);
    },
    // messages: {
    //   error: <FormattedMessage id="ERROR IN LOADING LIST" />,
    //   empty: <FormattedMessage id="NO LIST AVAILABLE" />,
    // },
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
    initialSort: {
      column: "answeredKpis",
      direction: SortDirection.DESC,
    },
    isSearchFilter: true,
    showIndex: false,
    Pagination: true,
    actions: [
      {
        component: (
          <div style={{ display: "inline-block" }}>
            {/* <OverlayTrigger
              placement="bottom"
              overlay={
                <Tooltip id="AssismentExportTooltip">
                  {intl.formatMessage({ id: "Export" })}
                </Tooltip>
              }
            >
              <div onClick={onExport}>
                <CiExport
                  size={40}
                  className="text-primary mx-1"
                  style={{ fontSize: 30, cursor: "pointer" }}
                />
              </div>
            </OverlayTrigger> */}
            <div
              className="d-flex align-items-center p-1 mx-1 px-3 mb-2 border border-dark gap-2 cursor-pointer"
              style={{ borderRadius: "4px" }}
              onClick={onExport}
            >
              <img src={exportIcon} alt="" height={23} />
              <p className="m-0 text-dark py-2 px-2 ">
                {intl.formatMessage({ id: "EXPORT" })}
              </p>
            </div>
          </div>
        ),
      },
      {
        component: (
          <div
            // onMouseEnter={handleMouseEnter}
            // onMouseLeave={handleMouseLeave}
            className="d-flex"
          >
            {/* <input
              type="file"
              name="importFile"
              ref={importRef}
              className="d-none"
              accept=".csv,.pdf"
              multiple={false}
              onChange={(event) => {
                const files = event.target.files;
                if (!files || files.length === 0) {
                  toast.error("Please select any file.");
                  return;
                }
                const file = files.item(0);
                setSelectedFile(file);
              }}
            /> */}

            <div>
              {/* <CiImport
                size={40}
                className="text-primary mx-1"
                style={{ fontSize: 30, cursor: "pointer" }}
              /> */}
              <div
                className="d-flex align-items-center p-1 mx-1 px-3 mb-2 border border-dark gap-2 cursor-pointer"
                style={{ borderRadius: "3px" }}
                onClick={() => {
                  navigate("/setup/import-export/process?type=import", {
                    state: {
                      resourceId: Urlpath === "customers" ? 17 : 1,
                      service:
                        Urlpath === "customers" ? "customer" : "supplier",
                      checkingForNavigation: "true",
                      categotyNameService:
                        Urlpath === "customers" ? "customer" : "supplier",
                      resource:
                        Urlpath === "customers" ? "Customers" : "supplier",
                      path: window.location.hash,
                      title: Urlpath === "customers" ? "Customer" : "Supplier",
                    },
                  });
                }}
              >
                <img src={importIcon} alt="" height={23} />
                <p className="m-0 text-dark  py-2 px-2 ">
                  {intl.formatMessage({ id: "IMPORT" })}
                </p>
              </div>
            </div>
            {/* <Dropdown
              as={ButtonGroup}
              show={showDropdown}
              onMouseEnter={() => setShowDropdown(true)}
              onMouseLeave={() => setShowDropdown(false)}
            >
              <Dropdown.Toggle
                split
                style={{
                  backgroundColor: "#67ADFF",
                  opacity: "70%",
                  height: "44px",
                  borderTopRightRadius: "8px ",
                  borderBottomRightRadius: "8px",
                }}
                id="dropdown-custom-2"
                className="drop-down p-2"
              />
              <Dropdown.Menu className="super-colors">
                <Dropdown.Item onClick={sampleFun} eventKey="1">
                  {intl.formatMessage({ id: "Sample file" })}
                </Dropdown.Item>
                <Dropdown.Item>
                  <FormattedMessage id="Import" />
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown> */}
          </div>
        ),
      },
      // {
      //   component: (
      //     <div>
      //       <OverlayTrigger
      //         // placement="bottom"
      //         overlay={
      //           <Tooltip id="inviteSupplierTooltip">
      //             {intl.formatMessage({ id: " Add " })}

      //             {/* {`${ Urlpath === "customers" ? "Add Customer" : "Add Supplier"}`} */}
      //           </Tooltip>
      //         }
      //       >
      //         <div
      //           className="global-button add-button mx-1 btn  text-white  "
      //           onClick={() => assesmentView()}
      //           // onClick={() => {
      //           //   toast("Access Restricted", {
      //           //     style: {
      //           //       textAlign: "center",
      //           //       borderRadius: "10px",
      //           //       fontSize: "15px",
      //           //     },
      //           //   });
      //           // }}
      //         >
      //           + Assessment
      //         </div>
      //       </OverlayTrigger>
      //     </div>
      //   ),
      // },
      {
        component: (
          <div>
            {location.pathname.split("/")[
              location.pathname.split("/").length - 1
            ] === "suppliers" && ""}
          </div>
        ),
      },
      {
        component: (
          <div style={{ display: "inline-block" }}>
            <OverlayTrigger
              placement="bottom"
              overlay={
                <Tooltip id="AssismentExportTooltip">
                  {intl.formatMessage({ id: "MIND MAP" })}
                </Tooltip>
              }
            >
              <div
                className="mx-1 bg-grey"
                // onClick={() => navigate("/insights")}
                onClick={() => setShowInsights(true)}
              >
                <img
                  src={mindmap}
                  alt="Create Icon"
                  className="mx-0 mb-2"
                  style={{
                    maxHeight: "40px",
                    maxWidth: "40px",
                    cursor: "pointer",
                  }}
                />
              </div>
            </OverlayTrigger>
          </div>
        ),
      },
      {
        component: <AddSupplierButton onAddSupplier={handleAddSupplier} />,
      },
    ],
    isSelectable: true,
  };

  const completedFun = () => {
    setCardState("Completed");
    setFilterList("Completed");
  };

  const progressFun = () => {
    setCardState("In Progress");
    setFilterList("In Progress");
  };

  const noResFun = () => {
    setCardState("No Response");
    setFilterList("Yet to Start");
  };
  const engagementFun = () => {
    setCardState("Engagement");
    setFilterList("");
  };

  return (
    <KTCard>
      {!showMetrics && !isAddSupplierFormOpen && !showInsights && (
        <div className="card m-3">
          <div className="row p-4  justify-content-around">
            <div
              className="col-12 col-sm-6 col-md-2 col-lg-2  "
              style={{ minWidth: "21%" }}
            >
              <div
                className={`card px-3 py-3 text-start cursor-pointer ${cardState === "Total Suppliers" && "shadow-sm border border-primary"}`}
                onClick={() => setCardState("Total Suppliers")}
              >
                <div className="d-flex gap-2 align-items-start  justify-content-start">
                  <img src={TotalSuppliers} alt="" />
                  <div className="text-start">
                    <h2 style={{ color: "#919392" }} className="fs-sm-5">
                      {Urlpath === "customers"
                        ? intl.formatMessage({ id: "TOTAL_CUSTOMER" })
                        : intl.formatMessage({ id: "TOTAL_SUPPLIERS" })}
                    </h2>
                    <h4
                      className=" my-2 text-start"
                      style={{ color: "#919392" }}
                    >
                      {data?.data?.length ?? 0}
                    </h4>
                  </div>
                </div>
              </div>
            </div>
            <div
              className="col-12 col-sm-6 col-md-2 col-lg-2"
              style={{ minWidth: "20%" }}
            >
              <div
                className={`card px-3 py-3  text-start cursor-pointer ${cardState === "Engagement" && "shadow-sm border border-warning"}`}
                onClick={() => engagementFun()}
              >
                <div className="d-flex gap-2 align-items-start justify-content-start">
                  <img src={Engagement} alt="" />
                  <div className="text-start">
                    <h2 style={{ color: "#919392" }} className="fs-sm-4">
                      {intl.formatMessage({ id: "ENGAGEMENT" })}
                    </h2>

                    <h4 className="my-2" style={{ color: "#919392" }}>
                      {EngagementList?.assessments?.length ?? 0}
                    </h4>
                  </div>
                </div>
              </div>
            </div>
            <div
              className="col-12 col-sm-6 col-md-2 col-lg-2"
              style={{ minWidth: "19%" }}
            >
              <div
                className={`card px-3 py-3  text-start cursor-pointer ${cardState === "Completed" && "shadow-sm border border-success"}`}
                onClick={() => completedFun()}
              >
                <div className="d-flex gap-2 align-items-start justify-content-start">
                  <img src={completed} alt="" />
                  <div className="text-start">
                    <h2 style={{ color: "#919392" }} className="fs-sm-4">
                      {intl.formatMessage({ id: "COMPLETED" })}
                    </h2>
                    <h4 className="my-2 " style={{ color: "#919392" }}>
                      {EngagementList?.assessments?.filter(
                        (ele) => ele.status == "Completed",
                      )?.length ?? 0}
                    </h4>
                  </div>
                </div>
              </div>
            </div>
            <div
              className="col-12 col-sm-6 col-md-2 col-lg-2"
              style={{ minWidth: "20%" }}
            >
              <div
                className={`card px-3 py-3  text-start cursor-pointer ${cardState === "In Progress" && "shadow-sm border border-primary"}`}
                onClick={() => progressFun()}
              >
                <div className="d-flex gap-2 align-items-start justify-content-start">
                  <img src={InProgress} alt="" />
                  <div className="text-start">
                    <h2 style={{ color: "#919392" }} className="fs-sm-4">
                      {intl.formatMessage({ id: "IN_PROGRESS" })}
                    </h2>
                    <h4 className="my-2" style={{ color: "#919392" }}>
                      {EngagementList?.assessments?.filter(
                        (ele) => ele.status == "In Progress",
                      )?.length ?? 0}
                    </h4>
                  </div>
                </div>
              </div>
            </div>
            <div
              className="col-12 col-sm-6 col-md-2 col-lg-2"
              style={{ minWidth: "20%" }}
            >
              <div
                className={`card px-3 py-3 text-start cursor-pointer ${cardState === "No Response" && "shadow-sm border border-danger"}`}
                onClick={() => noResFun()}
              >
                <div className="d-flex gap-2 align-items-start justify-content-start">
                  <img src={NoResponse} alt="" />
                  <div className="text-start">
                    <h2 style={{ color: "#919392" }} className="fs-sm-4">
                      {intl.formatMessage({ id: "NO_RESPONSE" })}
                    </h2>
                    <h4 className="my-2" style={{ color: "#919392" }}>
                      {EngagementList?.assessments?.filter(
                        (ele) => ele.status == "Yet to Start",
                      )?.length ?? 0}
                    </h4>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      <Modal show={showModalDelete} onHide={handleCloseModal}>
        <Modal.Header closeButton>
          <Modal.Title>
            <FormattedMessage id="Delete ?" />
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div>
            <p>
              {" "}
              <FormattedMessage id="Are you sure you want to delete the selected rows?" />
            </p>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="danger" onClick={deleteFormItem}>
            <FormattedMessage id="DELETE" />
          </Button>
          <Button variant="secondary" onClick={handleCloseModal}>
            <FormattedMessage id="CLOSE" />
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal show={showModalShare} onHide={handleCloseModal}>
        <Modal.Header closeButton>
          <Modal.Title>
            <FormattedMessage id="SHARE CREDENTIALS" />
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div>
            <p>
              {" "}
              <FormattedMessage id="Confirm to Share?" />
            </p>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="success" onClick={shareFormItem}>
            <FormattedMessage id="SHARE" />
          </Button>
          <Button variant="secondary" onClick={handleCloseModal}>
            <FormattedMessage id="CLOSE" />
          </Button>
        </Modal.Footer>
      </Modal>
      <DashboardProgressModal
        showModal={showModal}
        handleCloseModal={handleCloseProgressModal}
      />
      {!showMetrics && (
        <>
          {!isAddSupplierFormOpen ||
            (t && (
              <PageTitle>{`${Urlpath === "customers" ? intl.formatMessage({ id: "Customer List" }) : intl.formatMessage({ id: "Suppliers List" })}`}</PageTitle>
            ))}
        </>
      )}
      {!showMetrics && (
        <div className="p-2 ">
          {deleteMessage !== "" && (
            <div className="d-flex justify-content-between align-items-center bg-danger text-white p-1">
              <span>{deleteMessage}</span>
              <span
                className="cursor-pointer"
                onClick={() => setDeleteMessage("")}
              >
                <KTIcon iconName="cross" className="fs-2 text-white" />
              </span>
            </div>
          )}

          {isAddSupplierFormOpen ? (
            selectedItem?.status === "Inactive" ||
            selectedItem?.status === null ? (
              <Invite
                cancel={(b) => {
                  setSelectedItem(null);
                  setAddSupplierFormOpen(b);
                }}
                item={selectedItem}
              />
            ) : (
              <FormProvider item={selectedItem}>
                <AddSupplier
                  cancel={(b) => {
                    Urlpath == "add-customer" || Urlpath == "edit-customer"
                      ? navigate("/setup/tenant/customers")
                      : navigate("/tenant/suppliers");

                    setSelectedItem(null);
                    setAddSupplierFormOpen(b);
                  }}
                  item={selectedItem}
                  isEditable={true}
                />
              </FormProvider>
            )
          ) : (
            <>
              {showInsights ? (
                <>
                  <div className="d-flex rounded cursor-pointer p-3 align-items-center bg-transparent">
                    <IoMdArrowRoundBack
                      className="fs-1"
                      onClick={() => setShowInsights(false)}
                    />{" "}
                  </div>
                  <InsightsPage />
                </>
              ) : (
                <>
                  {!t && !laodListData && (
                    <>
                      {cardState === "Total Suppliers" ? (
                        <div className="card">
                          <TableGridComponent {...tableProps} ref={tableRef} />
                        </div>
                      ) : (
                        <>
                          <EngagementSummary filterList={filterList} />
                        </>
                      )}
                    </>
                  )}
                </>
              )}
            </>
          )}
        </div>
      )}
      {showMetrics && (
        <MetricsAndRecomedationsSupplier
          metricsInfo={metricsInfo}
          setShowMetrics={setShowMetrics}
        />
      )}
      {t && <SupplierAssesmentScreen setT={setT} aItemsList={""} />}
    </KTCard>
  );
};

export default Suppliers;

const AddSupplierButton = ({ onAddSupplier }) => {
  const intl = useIntl();

  const [isHoveredCreate, setIsHoveredCreate] = useState(false);

  const [isHoveredAdd, setIsHoveredAdd] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  const handleMouseEnterCreate = () => {
    setIsHoveredCreate(true);
  };

  const handleMouseLeaveCreate = () => {
    setIsHoveredCreate(false);
  };
  const handleMouseEnterAdd = () => {
    setIsHoveredAdd(true);
  };

  const handleMouseLeaveAdd = () => {
    setIsHoveredAdd(false);
  };

  return (
    <>
      <style> {`.table-responsive { overflow-x: visible; } `} </style>

      {/* {location.pathname.split("/")[location.pathname.split("/").length - 1] ===
        "suppliers" && (
        <div
          onMouseEnter={handleMouseEnterCreate}
          onMouseLeave={handleMouseLeaveCreate}
        >
          <OverlayTrigger
            overlay={<Tooltip id="inviteSupplierTooltip">Invite</Tooltip>}
          >
            <div
              className="global-button add-button mx-2"
              onClick={() => navigate("invite-supplier")}
              // onClick={() =>
              //   toast("Access Restricted", {
              //     style: {
              //       textAlign: "center",
              //       borderRadius: "10px",
              //       fontSize: "15px",
              //     },
              //   })
              // }

              // navigate("invite-supplier");
            >
              <img src={createMail} alt="Create Icon" className="mx-2" />
            </div>
          </OverlayTrigger>
        </div>
      )} */}

      <div
        onMouseEnter={handleMouseEnterAdd}
        onMouseLeave={handleMouseLeaveAdd}
      >
        <div
          className="global-button h-25 rounded-1  d-flex align-items-center justify-contnet-center add-button mx-1 mb-4"
          onClick={onAddSupplier}
        >
          {/* <img src={CreateIconsWhite} alt="Create Icon" className="mx-2" /> */}
          <h5 className="m-0 text-white ">
            <MdAdd className="gap-1 text-white  fs-1 p-0 m-0" />
            {intl.formatMessage({ id: "Add Supplier" })}
          </h5>
        </div>
      </div>
    </>
  );
};
