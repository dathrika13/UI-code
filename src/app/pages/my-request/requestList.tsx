import { TableGridComponent } from "../../components/TableGrid";
import { ColumnConfiguration, Props } from "@/app/components/TableGrid/types";
import { Button, OverlayTrigger, Tooltip } from "react-bootstrap";
import { FormattedMessage, useIntl } from "react-intl";
import { useNavigate, useSearchParams } from "react-router-dom";
import noRecordsImg from "/No Records Found.svg";
import { RiDeleteBin5Line } from "react-icons/ri";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/app/modules/auth";
import {
  deleteRequest,
  fetchRequestList,
  UpdateRequest,
  downloadAttachment,
} from "./api";
import userlogo from "/building.svg";
import { RenderPicture } from "../users-management/components/RenderPicture";
import { toast } from "react-hot-toast";
import { useCallback, useEffect, useMemo, useState } from "react";
import attachmentlogo from "../../../../public/file attachments-01.svg";
import Select from "react-select";
import { useGetAllUsers } from "@/app/api/user-management/api";
import { useLocation } from "react-use";
import { MdCancelPresentation } from "react-icons/md";
import {
  ApprovedIcon,
  OverdueIcons,
  PendingIcons,
  TotalIcon,
} from "../supplier/components/Icons";
import clsx from "clsx";
import deflogo from "/media/logos/favicon.ico";
import { FaEdit } from "react-icons/fa";
import SelectAdvanceOption from "@/app/components/selectoption";
import {
  downloadApi,
  downloadApiCall,
} from "@/app/modules/documentRepository/api";
import { title } from "node:process";

const RequestList = () => {
  const navigate = useNavigate();
  const { currentUser, setIsloader } = useAuth();
  const [selectField, setSelectField] = useState({
    label: "",
    value: String(""),
  });
  const [filterData, setFilterData] = useState([]);
  const [showinput, setShowInput] = useState<any>();
  const [userContact, setUserContact] = useState<any>();
  const [requestApiCal, setrequestApiCal] = useState(["notRequestCall", {}]);
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const page = searchParams.get("page");
  const [tittleData, setTittle] = useState(
    searchParams.get("status") ? "Completed" : "Pending",
  );
  const intl = useIntl();
  const updateQueryParam = (searchValue, id?: number | string) => {
    const updatedParams = new URLSearchParams(searchParams);
    updatedParams.set("place", searchValue);
    if (id) {
      updatedParams.set("id", id.toString());
    }
    setSearchParams(updatedParams);
  };
  const updateQueryParamResponse = (searchValue) => {
    const updatedParams = new URLSearchParams(searchParams);
    updatedParams.set("request", searchValue);
    updatedParams.set("year", "2025");
    setSearchParams(updatedParams);
  };
  const { data: users } = useGetAllUsers(currentUser?.tenantId);
  const payload = {
    tenantid: currentUser?.tenantId,
    pageNo: -1,
    pageSize: 0,
  };
  const {
    data: requestData,
    isLoading: requestLoading,
    isError,
    refetch: requestRefetch,
  } = useQuery({
    queryKey: [`${"requestList"}`],
    queryFn: () => fetchRequestList(payload),
    refetchOnWindowFocus: false,
    retry: 0,
  });

  useEffect(() => {
    if (requestLoading) {
      setIsloader(true);
    } else {
      let filtestable = requestData?.filter(
        (ele) =>
          // Not completed AND due date is in future
          parseInt(ele.status) !== 100 && ele.dueDate > Date.now(),
      );
      setFilterData(filtestable);
      setIsloader(false);
      if (searchParams.get("status")) {
        filterMyAssesment("Completed");
      }
    }
  }, [requestData]);

  useEffect(() => {
    if (isError) {
      setIsloader(false);
    }
    if (requestLoading) {
      setIsloader(true);
    } else {
      setIsloader(false);
    }
  }, [requestData, isError]);

  const handleDownload = async (item) => {
    setIsloader(true);
    if (!item) {
      setIsloader(false);
      toast.error(intl.formatMessage({ id: "No item provided for download" }));
      return;
    }

    try {
      // Prepare the URL
      let downloadUrl;
      if (item.documentUrl) {
        // Check if the URL already contains the tenant ID prefix
        if (
          item.documentUrl.includes("/4058eb54-f06a-492d-ad7b-a7fcb3ea713c/")
        ) {
          downloadUrl = item.documentUrl;
        } else {
          // Add the tenant ID prefix to the URL
          const url = new URL(item.documentUrl);
          url.pathname = `/4058eb54-f06a-492d-ad7b-a7fcb3ea713c${url.pathname}`;
          downloadUrl = url.href;
        }
      } else {
        setIsloader(false);
        toast.error(intl.formatMessage({ id: "Invalid document URL" }));
        return;
      }

      console.log("Download URL:", downloadUrl);

      // Use your existing downloadApi
      const data = {
        documentUrl: downloadUrl,
        fileName: item.fileName,
        fileType: item.fileType,
      };

      // Call your download API to get the data
      const responseData = await downloadApi(data);

      // Check if the response is a hexadecimal string (starts with "%PDF" in hex)
      let binaryData;
      if (
        typeof responseData === "string" &&
        responseData.startsWith("255044462d")
      ) {
        console.log("Detected hex-encoded PDF, converting to binary");
        // Convert hex string to binary
        binaryData = hexStringToBinary(responseData);
      } else {
        // Use the data as-is, assuming it's already binary
        binaryData = responseData;
      }

      // Create a blob with the correct MIME type
      const blob = new Blob([binaryData], { type: "application/pdf" });

      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.setAttribute("download", `${item.fileName}`);

      // Append to body, click and remove
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Cleanup
      window.URL.revokeObjectURL(url);
      setIsloader(false);
      toast.success(
        intl.formatMessage({ id: "File downloaded successfully!" }),
      );
    } catch (error: any) {
      setIsloader(false);
      console.error("Download failed", error);
      toast.error(
        `${intl.formatMessage({ id: "Failed to download file:" })} ${error?.message}`,
      );
    }
  };
  const handleDownloadRequestAttachment = async (item) => {
    setIsloader(true);
    console.log(item, "item");
    if (item.documentUrl) {
      handleDownload(item);
      return;
    }
    try {
      const attachments = await downloadAttachment(
        item?.id,
        currentUser?.tenantId,
      );

      if (!attachments || attachments.length === 0) {
        toast.error(intl.formatMessage({ id: "No attachments found" }));
        setIsloader(false);
        return;
      }
      for (const file of attachments) {
        await downloadSingleFile(file);
      }

      toast.success(
        intl.formatMessage({ id: `All files downloaded successfully!` }),
      );
    } catch (error) {
      console.error(
        intl.formatMessage({ id: "Error downloading attachments:" }),
        error,
      );
      toast.error(intl.formatMessage({ id: "Failed to download attachments" }));
    } finally {
      setIsloader(false);
    }
  };
  // Helper function to download a single file
  const downloadSingleFile = async (file) => {
    try {
      // Create data object for API
      const data = {
        documentUrl: file.url,
        fileName: file.name,
        fileType: file.fileType,
      };

      // Download file content
      const fileContent = await downloadApi(data);
      console.log(fileContent, "fileContent");
      // Process based on file type
      let binaryData;
      if (
        file.fileType.toLowerCase() === "pdf" &&
        typeof fileContent === "string" &&
        fileContent.startsWith("255044462d")
      ) {
        // Convert hex-encoded PDF to binary
        binaryData = hexStringToBinary(fileContent);
      } else {
        // Use content as-is for other file types
        binaryData = fileContent;
      }

      // Determine content type
      const contentType = getContentType(file.fileType);

      // Create blob and download
      const blob = new Blob([binaryData], { type: contentType });
      saveAs(blob, file.name);

      return true;
    } catch (error) {
      console.error(
        `${intl.formatMessage({ id: "Error downloading" })} ${file.name}:`,
        error,
      );
      toast.error(
        `${intl.formatMessage({ id: "Failed to download" })}  ${file.name}`,
      );
      return false;
    }
  };
  const getContentType = (fileType) => {
    const typeMap = {
      pdf: "application/pdf",
      xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      xls: "application/vnd.ms-excel",
      docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      doc: "application/msword",
      txt: "text/plain",
      csv: "text/csv",
      png: "image/png",
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
    };

    return typeMap[fileType.toLowerCase()] || "application/octet-stream";
  };

  const saveAs = (blob, fileName) => {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.setAttribute("download", fileName);

    // Append, click and remove link
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Clean up
    window.URL.revokeObjectURL(url);
  };
  // Function to convert hexadecimal string to binary data
  function hexStringToBinary(hexString) {
    // Remove any whitespace or newlines
    hexString = hexString.replace(/\s/g, "");

    // Create a buffer to hold the binary data
    const byteArray = new Uint8Array(hexString.length / 2);

    // Convert each pair of hex characters to a byte
    for (let i = 0; i < hexString.length; i += 2) {
      byteArray[i / 2] = parseInt(hexString.substring(i, i + 2), 16);
    }

    return byteArray;
  }

  const updateUserAPI = async (editItem, userContact, selectField) => {
    setIsloader(true);
    const payload = {
      ...editItem,
      emailId: userContact,
      assignTo: selectField.label,
    };
    try {
      await UpdateRequest(payload, editItem.id);
      toast.success(
        intl.formatMessage({ id: "Request updated successfully!" }),
      );
      setShowInput(null);
      setrequestApiCal(["notRequestCall", {}]);
      requestRefetch();
      setIsloader(false);
    } catch (error) {
      setIsloader(false);
      console.error(
        intl.formatMessage({ id: "Error updating request:" }),
        error,
      );
      toast.error(
        intl.formatMessage({
          id: "Failed to update request. Please try again.",
        }),
      );
      // setLoader(false);
    }
  };

  useEffect(() => {
    if (requestApiCal[0] === "RequestCall") {
      console.log(requestApiCal, "RequestCall");
      updateUserAPI(requestApiCal[1], userContact, selectField);
    }
  }, [userContact]);

  const handleAssignUser = (item) => {
    let findUser = users?.data.find((ele) => ele.userName === item?.assignTo);
    setSelectField({
      label: findUser?.userName ? findUser?.userName : "",
      value: String(findUser?.id),
    });
    setShowInput(item.id);
    setrequestApiCal(["RequestCall", item]);
  };

  const handleDeleteModel = async (item: any) => {
    setIsloader(true);
    try {
      await deleteRequest(item.id);
      setIsloader(false);
      requestRefetch();

      toast.success(intl.formatMessage({ id: "Record deleted successfully!" })); // Success message
    } catch (error) {
      toast.error(
        intl.formatMessage({
          id: "Failed to delete record. Please try again.",
        }),
      ); // Error message
    }
  };

  const composeFun = () => {
    if (page === "request") {
      updateQueryParam("create-request");
    } else {
      navigate("/my-request/create");
    }
  };

  const handelEdit = (editItem) => {
    if (page) {
      navigate(
        `/search/help?page=request&place=create-request&id=${editItem?.id}`,
        { state: editItem },
      );
    } else {
      navigate("/my-request/edit", { state: editItem });
    }
  };

  const handelView = (editItem) => {
    if (page) {
      navigate(
        `/search/help?page=request&place=create-request&id=${editItem?.id}&view=view`,
        { state: editItem },
      );
    } else {
      navigate(`/my-request/view`, { state: editItem });
    }
  };

  const columnConfig: ColumnConfiguration<Iprojecttracker | any>[] = [
    {
      id: "from",
      title: intl.formatMessage({ id: "REQUESTER" }),
      render: function (item, items, index, isLoading) {
        if (isLoading) return <span>--</span>;
        return (
          <>
            <div
              className="d-flex cursor-pointer align-items-center"
              onClick={() => handelView(item)}
              data-toggle="tooltip"
              data-bs-placement="top"
              title="Click Here"
            >
              <img
                src={`${item.companyLogo && item.companyLogo !== "null" ? `data:image/png;base64,${item?.companyLogo}` : userlogo}`}
                height={"30px"}
                width={"30px"}
                alt="title"
                className="rounded-circle"
              />
              <div>
                <p className="px-1 my-0 " style={{ maxWidth: "auto" }}>
                  {/* {item?.contactInfo?.split("@")[1].split(".")[0]} */}
                  {item.companyName}
                </p>
                {/* <p
                  className="px-1 my-0  hoverNameSupplier"
                  style={{ maxWidth: "auto" }}
                >
                  {item?.contactInfo}
                </p> */}
              </div>
            </div>
          </>
        );
      },
      isSearchable: true,
      sort: {
        value: (item) => item.contactInfo,
      },
      size: 150,
    },
    {
      id: "attachment",
      title: " ",
      render: function (item, items, index, isLoading) {
        if (isLoading) return <span>--</span>;
        return (
          <div className="d-flex ">
            <OverlayTrigger
              placement="top"
              overlay={
                <Tooltip id="tooltip-bottom">
                  {intl.formatMessage({ id: "Attachment" })}
                </Tooltip>
              }
            >
              <div
                className="text-truncate 1"
                onClick={() => handleDownloadRequestAttachment(item)}
              >
                <img src={attachmentlogo} alt="" height={30} />
              </div>
            </OverlayTrigger>
          </div>
        );
      },
      // isSearchable: true,
      sort: {
        value: (item) => item.owner,
      },
      size: 0,
    },
    {
      id: "duedate",
      title: intl.formatMessage({ id: "Due Date" }),
      render: function (item, items, index, isLoading) {
        if (isLoading) return <span>--</span>;
        if (!item?.dueDate) return "";

        // Convert epoch timestamp to UTC date
        const date = new Date(item.dueDate);

        // Get UTC components
        const day = String(date.getUTCDate()).padStart(2, "0");
        const month = date.toLocaleString("en-US", {
          month: "short",
          timeZone: "UTC",
        });
        const year = date.getUTCFullYear();

        return (
          <div className="d-flex">
            <p className="mt-3" style={{ width: "90px" }}>
              {day} {month} {year}
            </p>
          </div>
        );
      },
      // isSearchable: true,
      sort: {
        value: (item) => item.dueDate, // Fixed: should sort by dueDate, not owner
      },
      size: 0,
    },

    {
      id: "category",
      title: intl.formatMessage({ id: "Category" }),
      render: function (item, items, index, isLoading) {
        if (isLoading) return <span>--</span>;
        if (item.category == "null") return <span>--</span>;
        if (!item?.category) return "";
        return (
          <p className="mt-3" style={{ width: "80px" }}>
            {item?.category}
          </p>
        );
      },
      // isSearchable: true,
      sort: {
        value: (item) => item.owner,
      },
      size: 10,
    },

    {
      id: "assignedto",
      title: intl.formatMessage({ id: "ASSIGNED_TO" }),
      sort: {
        value: (item) => item?.validTo,
      },
      // render: (item) => <RenderPicture item={item} /> ,
      render: function (item, items, index, isLoading) {
        return (
          <>
            {showinput === item.id ? (
              // <Select
              //   name="user"
              //   placeholder="Select User"
              //   isLoading={isLoading}
              //   options={users?.data?.map((user) => ({
              //     label: user?.userName, // Map the username to the label
              //     value: String(user?.id), // Map the user ID to the value
              //   }))}
              //   id="user"
              //   className="basic-multi-select  rounded  bg-light px-1 border-0 border-primary"
              //   classNamePrefix="select"
              //   onChange={(selectedOption) => {
              //     let findUser = users?.data.find(
              //       (ele) => ele.userName === selectedOption?.label,
              //     );
              //     setUserContact(findUser?.email);
              //     setSelectField({
              //       label: findUser?.userName ? findUser?.userName : "",
              //       value: String(findUser?.id),
              //     });
              //   }}
              //   value={selectField}
              // />
              <>
                <SelectAdvanceOption
                  users={users}
                  setUserContact={setUserContact}
                  setSelectField={setSelectField}
                />
                {/* <Select
                  components={{ Option: CustomOption }}
                  name="user"
                  options={users?.data?.map((user) => ({
                    label: user?.userName, // Map the username to the label
                    value: String(user?.id), // Map the user ID to the value
                  }))}
                  onChange={(selectedOption) => {
                    let findUser = users?.data.find(
                      (ele) => ele.userName === selectedOption?.label,
                    );
                    setUserContact(findUser?.email);
                    setSelectField({
                      label: findUser?.userName ? findUser?.userName : "",
                      value: String(findUser?.id),
                    });
                  }}
                  onInputChange={handleInputChange}
                  placeholder="search"
                  className="w-full"
                  isSearchable={true}
                  menuIsOpen={menuIsOpen}

                  filterOption={(option, inputValue) =>
                    option.label.toLowerCase().includes(inputValue.toLowerCase())
                  }
                  styles={{
                    control: (base) => ({
                      ...base,
                      borderColor: '#e2e8f0',
                      '&:hover': {
                        borderColor: '#cbd5e1'
                      }
                    }),
                    input: (base) => ({
                      ...base,
                      padding: '2px'
                    })
                  }}
                /> */}
              </>
            ) : (
              <RenderPicture item={item} />
            )}
          </>
        );
      },

      // isSearchable: true,

      size: 130,
    },
    {
      id: "edit",
      title: "",
      sort: {
        value: (item) => item?.validTo,
      },
      // render: (item) => <RenderPicture item={item} /> ,
      render: function (item, items, index, isLoading) {
        return (
          <>
            {requestApiCal[0] === "RequestCall" && showinput === item.id ? (
              <OverlayTrigger
                placement="top"
                overlay={
                  <Tooltip>{intl.formatMessage({ id: "Cancel" })} </Tooltip>
                }
              >
                <div>
                  <MdCancelPresentation
                    style={{ cursor: "pointer", color: "rgb(13, 110, 253)" }}
                    size={20}
                    onClick={() => {
                      setShowInput("");
                      setrequestApiCal(["notRequestCall", {}]);
                    }}
                  />
                </div>
              </OverlayTrigger>
            ) : (
              <OverlayTrigger
                placement="top"
                overlay={
                  <Tooltip>{intl.formatMessage({ id: "ASSIGN_T" })} </Tooltip>
                }
              >
                <div>
                  <FaEdit
                    style={{ cursor: "pointer", color: "rgb(13, 110, 253)" }}
                    size={20}
                    onClick={() => handleAssignUser(item)}
                  />
                </div>
              </OverlayTrigger>
            )}
          </>
        );
      },

      // isSearchable: true,

      size: 10,
    },

    {
      id: "priority",
      title: intl.formatMessage({ id: "Priority" }),
      render: function (item, items, index, isLoading) {
        if (isLoading) return <span>--</span>;
        let priorityStyle = "";
        if (item?.priority === "high") {
          priorityStyle = "text-danger bg-light-danger";
        } else if (item?.priority === "medium") {
          priorityStyle = "text-warning bg-light-warning";
        } else if (item?.priority === "low") {
          priorityStyle = "text-success bg-light-success";
        }

        return (
          <div className={`" ${priorityStyle}  badge p-3 round-3 "`}>
            <span
              style={{ fontWeight: 400, width: "50px" }}
              className="fs-6 text-gray text-capitalize"
            >
              {item?.priority}
            </span>
          </div>
        );
      },
      size: 0,
    },
    {
      id: "status",
      title: intl.formatMessage({ id: "STATUS" }),
      render: function (item, items, index, isLoading) {
        let number = parseInt(item?.status);
        let colors;
        if (number > 0) {
          colors = "bg-success";
        }
        if (isLoading) return <span>--</span>;
        return (
          <div
            className="progress border "
            style={{ width: "90px", height: "20px", position: "relative" }}
          >
            <div
              className={`progress-bar border  ${colors}`}
              role="progressbar"
              style={{ width: `${number}%` }}
              aria-valuenow={number}
              aria-valuemin={0}
              aria-valuemax={100}
            ></div>
            <div
              className="fs-7"
              style={{
                fontWeight: 450,
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                color: "black", // Adjust the color as needed
              }}
            >
              {number}%
            </div>
          </div>
        );
      },
      // size: currentUser?.userType !== "Supplier" ? 350 : 200,
      // isSearchable: true,
      sort: {
        value: (item) => item?.status,
      },
      size: 0,
    },
    {
      id: "Action",
      title: intl.formatMessage({ id: "Actions" }),
      render: (item, items, index, isLoading) => {
        if (isLoading) return <span>--</span>;

        return (
          <div className="d-flex align-items-center gap-3">
            <OverlayTrigger
              placement="top"
              overlay={<Tooltip>{intl.formatMessage({ id: "Edit" })}</Tooltip>}
            >
              <div>
                {/* Edit Icon */}
                <FaEdit
                  size={20}
                  style={{ cursor: "pointer", color: "rgb(13, 110, 253)" }}
                  onClick={() => handelEdit(item)}
                  title="Edit"
                />
              </div>
            </OverlayTrigger>

            <OverlayTrigger
              placement="top"
              overlay={
                <Tooltip>{intl.formatMessage({ id: "DELETE" })}</Tooltip>
              }
            >
              <div>
                <RiDeleteBin5Line
                  size={20}
                  style={{ cursor: "pointer", color: "#dc3545" }}
                  onClick={() => handleDeleteModel(item)}
                  title="Delete"
                />
              </div>
            </OverlayTrigger>
            <OverlayTrigger
              placement="top"
              overlay={
                <Tooltip id="tooltip-bottom">
                  {intl.formatMessage({ id: "RESPONSES" })}
                </Tooltip>
              }
            >
              <div
                className="text-truncate mx-1 py-1"
                style={{ cursor: "pointer" }}
                onClick={() => {
                  if (page) {
                    if (item.documentUrl) {
                      handleDownload(item);
                      return;
                    } else {
                      updateQueryParamResponse((item as any)?.id);
                      return;
                    }
                  }
                  navigate(
                    `/my-request/show-filled-assessment/request/${(item as any)?.id}`,
                  );
                }}
              >
                <img src={deflogo} alt="" height={17} />
              </div>
            </OverlayTrigger>

            {/* Delete Icon */}
          </div>
        );
      },
      size: 0,
    },
  ];
  const tableProps: Props<any> = {
    items: filterData?.slice().reverse() || [],
    columnConfig,
    // isLoading: isLoading,
    // isError: isError,
    isShowDeleteButton: true,
    async onDelete(rows) {
      const rowIDs = rows?.map((row) => row?.id);
    },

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
    isSearchFilter: page ? false : true,
    Pagination: true,
    isSelectable: true,
    actions: page
      ? undefined
      : [
          {
            component: (
              <div>
                <Button
                  className="mx-3 mb-4 btn btn-success btn-md fs-14 cursor-pointer"
                  onClick={composeFun}
                >
                  + <FormattedMessage id=" New Request" />
                </Button>
              </div>
            ),
          },
        ],
  };

  const CARD_DATA = useMemo(() => {
    return [
      {
        title: intl.formatMessage({ id: "TOTAL" }),
        value: 0,
        color: "primary",
        icons: <TotalIcon />,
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
        title: intl.formatMessage({ id: "COMPLETED" }),
        value: 0,
        color: "success",
        icons: <ApprovedIcon />,
      },
    ];
  }, []);
  const filterMyAssesment = useCallback(
    (tittle: string) => {
      setTittle(tittle);

      let filtestable;
      if (tittle === "Total") {
        setFilterData(requestData);
      }
      if (tittle === "Pending") {
        filtestable = requestData?.filter(
          (ele) =>
            // Not completed AND due date is in future
            parseInt(ele.status) !== 100 && ele.dueDate > Date.now(),
        );
        setFilterData(filtestable);
      }
      if (tittle === "Overdue") {
        filtestable = requestData?.filter(
          (ele) =>
            // Not completed AND due date has passed
            parseInt(ele.status) !== 100 && ele.dueDate < Date.now(),
        );
        setFilterData(filtestable);
      }
      if (tittle === "Completed") {
        filtestable = requestData?.filter(
          (ele) => parseInt(ele.status) === 100,
        );
        setFilterData(filtestable);
      }
    },
    [requestData],
  );
  console.log(filterData);
  const itemcount = useMemo(() => {
    if (!requestData) {
      return {
        total: 0,
        completed: 0,
        overdue: 0,
        inProgress: 0,
      };
    }

    const total = requestData?.length ?? 0;

    // Completed: status is 100
    const completed =
      requestData?.filter((ele) => parseInt(ele.status) === 100)?.length ?? 0;

    // Overdue: status is NOT 100 AND due date has passed
    const Overdue =
      requestData?.filter(
        (ele) => parseInt(ele.status) !== 100 && ele.dueDate < Date.now(),
      )?.length ?? 0;

    // Pending: status is NOT 100 AND due date is in future
    const inProgress =
      requestData?.filter(
        (ele) => parseInt(ele.status) !== 100 && ele.dueDate > Date.now(),
      )?.length ?? 0;

    return {
      total,
      inProgress,
      Overdue,
      completed,
    };
  }, [requestData]);

  return (
    <>
      <div>
        <div className="row d-flex  ">
          {CARD_DATA.map((item, index) => {
            let activeBorder = "";

            if (tittleData === item.title && tittleData === "Total") {
              activeBorder = "activeBorde0";
            } else if (tittleData === item.title && tittleData === "Pending") {
              activeBorder = "activeBorder1";
            } else if (tittleData === item.title && tittleData === "Overdue") {
              activeBorder = "activeBorder2";
            } else if (
              tittleData === item.title &&
              tittleData === "Completed"
            ) {
              activeBorder = "activeBorder3";
            }
            return (
              <div
                key={item.title + item.color}
                className="col-md-3"
                onClick={() => filterMyAssesment(item.title)}
                style={{ minWidth: "20%" }}
              >
                <div
                  className={clsx(
                    "card shadow-md px-3 p-2 h-70px pt-3",
                    `${activeBorder}`,
                  )}
                >
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <p className="fs-7 fw-bold m-0">{item.title} </p>
                      <div className="">
                        {itemcount && (
                          <p className="fs-3 fw-bold m-0">
                            {index === 0
                              ? itemcount.total
                              : index === 1
                                ? itemcount.inProgress
                                : index === 2
                                  ? itemcount.Overdue
                                  : index === 3 && itemcount.completed}
                          </p>
                        )}
                      </div>
                    </div>
                    <div>
                      {requestData && (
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

        <TableGridComponent {...tableProps} Pagination={true} />
      </div>
    </>
  );
};

export default RequestList;
