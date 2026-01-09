import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { KTCard } from "../../../../_metronic/helpers";
import {
  useDeleteUser,
  useGetAllUsers,
} from "../../../api/user-management/api";
import { TableGridComponent } from "../../../components/TableGrid";
import { ColumnConfiguration } from "../../../components/TableGrid/types";
import { TableActions } from "../../../components/TableGrid/TableActions";
import { useLocation, useNavigate } from "react-router-dom";
import { FormattedMessage, useIntl } from "react-intl";
import { Button, Modal, OverlayTrigger, Tooltip } from "react-bootstrap";
import toast from "react-hot-toast";
import CreateIconsWhite from "/Create-white -1.svg";
import { useAuth } from "@/app/modules/auth";
import Papa from "papaparse";
import { Loader } from "@/app/components/Loader";
import { RenderPicture } from "./RenderPicture";
import clsx from "clsx";
import "../../../../../public/buttonStyles.css";
import { PaginationState, Table } from "@tanstack/react-table";
import { useMutation } from "@tanstack/react-query";
import { exportDataList } from "../../notification/api";
import { queryClient } from "@/queryClient";
import { AxiosError } from "axios";
import { filterObject } from "../../import-export/common/importExportFunction";
import { CiExport, CiImport } from "react-icons/ci";
import { debounce } from "lodash";
import exportIcon from "../../../../../assets/Export-Icon.svg";
import importIcon from "../../../../../assets/Import 1.svg";
import { MdAdd } from "react-icons/md";

export const toAbsoluteUrl = (pathname: string) => {
  const baseURL = import.meta.env.BASE_URL;
  let url = pathname;
  if (baseURL === "/") {
    return url;
  }
  return baseURL + url;
};

const CustomDeleteToast = () => {
  const intl = useIntl();
  return (
    <div style={{ display: "flex" }}>
      <span
        style={{
          marginLeft: "10px",
          marginRight: "10px",
          backgroundColor: "#FFF5F8",
          padding: "10px",
          display: "inline-block",
          width: "300px",
          height: "80px",
        }}
      >
        <h5 style={{ color: "#ff4b4b" }} className="mb-1">
          <img
            src={toAbsoluteUrl("/DeleteImage.svg")}
            alt="User Deleted"
            style={{ width: "25px", marginLeft: "10px", marginRight: "10px" }}
          />
          {intl.formatMessage({ id: "Deleted" })}
          {/* Deleted */}
        </h5>
        <div
          style={{ marginLeft: "45px", marginRight: "10px", color: "#ff4b4b" }}
        >
          {intl.formatMessage({ id: "User Deleted successfully" })}
          {/* User Deleted successfully */}
        </div>
      </span>
    </div>
  );
};

export const UsersList = (props) => {
  const intl = useIntl();
  const { form, item } = props;
  const { currentUser, setIsloader } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const [filter, setSearchFilter] = useState("");
  const [offset, setOffset] = useState(0);

  let Urlpath =
    location.pathname.split("/")[location.pathname.split("/").length - 1];
  const [showModalDelete, setShowModalDelete] = useState(false);
  const [deleteSelectedRow, setDeleteSelectedRow] = useState(null);
  const [_selectedFile, setSelectedFile] = useState<File | null>();
  const [isHovered, setIsHovered] = useState(false);
  const isFirstRender = useRef(true);
  const importRef = useRef<HTMLInputElement | null>(null);
  const hideOption =
    Urlpath === "suppliers" || Urlpath === "customers" ? true : false;
  const {
    data: users,
    isLoading,
    isError,
    refetch,

    isFetching,
  } = useGetAllUsers(
    item?.id ? item?.id : currentUser?.tenantId,
    offset,
    100,
    filter,
  );
  useEffect(() => {
    const newOffset = Math.floor(pagination.pageIndex / pagination.pageSize);
    setOffset(newOffset);
  }, [pagination.pageIndex]);

  const newPageData = useMemo(() => {
    let targetPage = pagination.pageIndex % 10;
    const slicedData = users?.data.slice(
      targetPage * pagination.pageSize,
      targetPage * pagination.pageSize + pagination.pageSize,
    );
    return slicedData;
  }, [pagination, users]);

  useEffect(() => {
    if (isFetching) {
      setIsloader(true);
    } else {
      setIsloader(false);
    }
  }, [isFetching]);
  // console.log(tableRef?.current?.table?.getG)
  const onAddNewUser = () => {
    navigate("/setup/user-management/create", { state: currentUser });
  };

  const { mutateAsync: deleteUser } = useDeleteUser({
    onSuccess: () => {},
  });

  const onUpdate = useCallback(
    (user: any) => {
      navigate("/setup/user-management/edit", { state: user });
    },
    [navigate],
  );

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  // const onImport = useCallback(() => {
  //   importRef.current?.click();
  // }, []);
  const handleCloseModal = () => {
    // setShowModal(false);
    setShowModalDelete(false);
    // setSelectedRow(null);
  };

  const deleteRow = (id: any) => {
    setShowModalDelete(true);
    setDeleteSelectedRow(id);
  };

  const deleteUserItem = async () => {
    if (deleteSelectedRow) {
      await deleteUser(deleteSelectedRow);
      toast.custom(<CustomDeleteToast />, {
        duration: 1000, // duration in milliseconds (4000ms = 4 seconds)
      });
      refetch();
      setShowModalDelete(false);
    }
  };

  const onImport = useCallback(() => {
    importRef.current?.click();
  }, []);
  // Define the navigation function for import
  const onImportNavigate = () => {
    navigate("/setup/import-export/process?type=import", {
      state: {
        resourceId: 2,
        service: "usermanagement",
        checkingForNavigation: "true",
        categotyNameService: "usermanagement",
        resource: "usermanagement",
        path: window.location.hash,
        title: "User Management",
      },
    });
  };

  const exportCalculator = useMutation({
    mutationKey: ["Export-calculator-list"],
    mutationFn: exportDataList,
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["expport  Calculator List"],
      });
      // cancel(false);
    },
    onError: (error) => {
      if (error instanceof AxiosError && error.response?.status === 409) {
        toast.error(intl.formatMessage({ id: "Export  Calculator List" }));
        return;
      }
    },
  });

  const onExport = async () => {
    setIsloader(true);
    // const userData = users?.data;
    // if (!userData) {
    //   return;
    // }
    const payload = {
      tenantId: currentUser?.tenantId,
      templateId: 1,
      fileType: "json",
      calculatorType: "usermanagement",
    };

    try {
      let CallData: any = await exportCalculator.mutateAsync(payload);
      let userData = CallData.map(filterObject);
      console.log(userData);
      const csv = await Papa.unparse(userData);
      var csvData = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      var csvURL = window.URL.createObjectURL(csvData);
      var testLink = document.createElement("a");
      testLink.href = csvURL;
      testLink.setAttribute("test", "test.csv");
      testLink.download =
        "usermanagement_" + new Date(Date.now()).getTime().toString() + ".csv";
      testLink.click();
      setIsloader(false);
      toast.success(intl.formatMessage({ id: "Data Exported Successfully" }));
    } catch (error) {
      setIsloader(false);
      toast.error(intl.formatMessage({ id: "unable to download data" }));
    } finally {
      setIsloader(false);
    }
  };

  const sampleFun = () => {
    window.open("./sample/usermanagement.csv");
  };

  const columnConfig = useMemo(
    (): ColumnConfiguration<IUser>[] => [
      // {
      //   id: "userName",
      //   title: intl.formatMessage({ id: "USER NAME" }),

      //   sort: {
      //     value: (item) => item.userName,
      //   },
      //   render: (item) =>  <RenderPicture item={item} />,
      //   isSearchable: true,
      // },

      {
        id: "userName",
        title: intl.formatMessage({ id: "AUTH.INPUT.USERNAME" }),
        sort: {
          value: (item) => item.userName,
        },
        render: (item) => (
          <div onClick={() => onUpdate(item)} style={{ cursor: "pointer" }}>
            <RenderPicture item={item} />
          </div>
        ),
        isSearchable: true,
        size: 220,
      },
      {
        id: "email",
        title: intl.formatMessage({ id: "EMAIL" }),

        render: (item) => {
          if (!item) {
            return "--";
          }
          if (!item.email) {
            return <p>--</p>;
          }

          return item.email;
        },
        isSearchable: true,
        size: 220,
      },
      {
        id: "firstName",
        title: intl.formatMessage({ id: "FIRST NAME" }),

        render: (item) => {
          if (!item) {
            return "--";
          }
          if (!item.firstName) {
            return <p>--</p>;
          }

          return item.firstName;
        },
        isSearchable: true,
      },
      {
        id: "middleName",
        title: intl.formatMessage({ id: "MIDDLE NAME" }),

        render: (item) => {
          if (!item) {
            return "--";
          }
          if (!item.middleName) {
            return <p>--</p>;
          }

          return item.middleName;
        },
        isSearchable: true,
        size: 130,
      },
      {
        id: "lastName",
        title: intl.formatMessage({ id: "LAST NAME" }),

        render: (item) => {
          if (!item) {
            return "--";
          }
          if (!item.lastName) {
            return <p>--</p>;
          }

          return item.lastName;
        },
        isSearchable: true,
        size: 120,
      },
      {
        id: "userStatus",
        title: intl.formatMessage({ id: "STATUS" }),

        render: function (item, items, index, isLoading) {
          if (isLoading) return <Loader />;
          if (!item?.userStatus) {
            return "--";
          }
          if (!item?.userStatus) {
            return <p>--</p>;
          }
          return (
            <span
              className={clsx("badge p-4 rounded-2 fw-bold", {
                "badge-light-success": item?.userStatus?.toString() === "11001",
                "badge-light-danger": item?.userStatus?.toString() !== "11001",
              })}
            >
              {item?.userStatus?.toString() === "11001"
                ? "Active"
                : item?.userStatus?.toString() === "11002"
                  ? "Inactive"
                  : "--"}
            </span>
          );
        },
        size: 80,
      },
      {
        id: "action",
        title: intl.formatMessage({ id: "ACTIONS" }),

        render: (item, items, index, isLoading) => {
          if (isLoading) return <span>--</span>;
          return (
            <TableActions
              hideOption={hideOption}
              options={[
                {
                  title: intl.formatMessage({ id: "EDIT" }),
                  onClick: () => onUpdate(item),
                },
                {
                  title: intl.formatMessage({ id: "DELETE" }),

                  onClick: () => {
                    deleteRow(item.id?.toString());
                  },
                },
              ]}
            />
          );
        },
        size: 80,
      },
    ],

    [intl, onUpdate],
  );
  const handleSearch = (searchText: string) => {
    setSearchFilter(searchText);
    setOffset(0);
    setPagination({
      pageIndex: 0,
      pageSize: 10,
    });
  };
  return (
    <>
      <style> {`.table-responsive {overflow-x: visible;}`} </style>
      <h1>
        {" "}
        <FormattedMessage id="USERLIST" />
      </h1>
      {/* <WIndmills /> */}
      <Modal show={showModalDelete} onHide={handleCloseModal}>
        <Modal.Header closeButton>
          <Modal.Title>
            <FormattedMessage id="DELETE" />
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div>
            <p>
              {" "}
              <FormattedMessage id="Are you sure to delete this User ?" />
            </p>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="danger" onClick={deleteUserItem}>
            <FormattedMessage id="DELETE" />
          </Button>
          <Button variant="secondary" onClick={handleCloseModal}>
            <FormattedMessage id="CLOSE" />
          </Button>
        </Modal.Footer>
      </Modal>
      <KTCard>
        <TableGridComponent<IUser>
          isLoading={isLoading}
          isError={isError}
          items={newPageData ?? []}
          columnConfig={columnConfig}
          isSelectable={true}
          manualPagination={true}
          rowCount={users?.totalElements}
          onPaginationChange={setPagination}
          pagination={pagination}
          ManulaFilterData={handleSearch}
          showDummy
          isSearchFilter={true}
          isShowDeleteButton={false}
          messages={{
            error: intl.formatMessage({
              id: "Error in loading the data",
            }),
            empty: intl.formatMessage({ id: "Data not available" }),
          }}
          actions={[
            {
              component: form !== 4 && (
                <div>
                  {/* <OverlayTrigger
                    placement="bottom"
                    overlay={
                      <Tooltip id="UserListExportTooltip">
                        {intl.formatMessage({ id: "Export" })}
                      </Tooltip>
                    }
                  >
                    <div onClick={onExport}>
                      <CiExport
                        className="text-primary"
                        style={{ fontSize: 30 }}
                      />
                    </div>
                  </OverlayTrigger> */}
                  <div
                    className="d-flex align-items-center p-1 mx-1 px-3 mb-2 border border-dark gap-2 cursor-pointer"
                    style={{ borderRadius: "4px" }}
                    onClick={onExport}
                  >
                    <img src={exportIcon} alt="" height={23} />
                    <p className="m-0 text-dark  py-2 px-2 ">
                      {intl.formatMessage({ id: "EXPORT" })}
                    </p>
                  </div>
                </div>
              ),
            },

            {
              component: form !== 4 && (
                // <div
                //   onMouseEnter={handleMouseEnter}
                //   onMouseLeave={handleMouseLeave}
                // >
                //   <Dropdown
                //     as={ButtonGroup}
                //     show={showDropdown}
                //     onMouseEnter={() => setShowDropdown(true)}
                //     onMouseLeave={() => setShowDropdown(false)}
                //   >
                //     <OverlayTrigger
                //       placement="bottom"
                //       overlay={
                //         <Tooltip id="UserListImportTooltip">Import</Tooltip>
                //       }
                //     >
                //       <div className="global-button import-export-button import-export-button-drop">
                //         <img
                //           src={importIconsWhite}
                //           alt="Create Icon"
                //           className="mx-2"
                //           style={{ height: "24px" }}
                //         />
                //       </div>
                //     </OverlayTrigger>
                //     <Dropdown.Toggle
                //       split
                //       style={{
                //         backgroundColor: "67ADFF",
                //         opacity: "70%",
                //         height: "44px",
                //       }}
                //       id="dropdown-custom-2"
                //       className="p-2"
                //     ></Dropdown.Toggle>

                //     <Dropdown.Menu>
                //       <Dropdown.Item onClick={sampleFun}>
                //         Sample file
                //       </Dropdown.Item>
                //       <Dropdown.Item onClick={onImport}>
                //         {" "}
                //         <FormattedMessage id="Import" />
                //       </Dropdown.Item>
                //     </Dropdown.Menu>
                //   </Dropdown>
                //   <input
                //     type="file"
                //     name="importFile"
                //     ref={importRef}
                //     className="d-none"
                //     accept=".csv,.pdf"
                //     multiple={false}
                //     onChange={(event) => {
                //       const files = event.target.files;
                //       if (files?.length === 0) {
                //         toast.error(
                //           <FormattedMessage id="Please select any file." />,
                //         );
                //         return;
                //       }
                //       const file = files?.item(0);
                //       setSelectedFile(file);
                //     }}
                //   />
                // </div>

                <div
                  onMouseEnter={handleMouseEnter}
                  onMouseLeave={handleMouseLeave}
                  className="d-flex"
                >
                  <input
                    type="file"
                    name="importFile"
                    ref={importRef}
                    className="d-none"
                    accept=".csv,.pdf"
                    multiple={false}
                    onChange={(event) => {
                      const files = event.target.files;
                      if (!files || files.length === 0) {
                        toast.error(
                          intl.formatMessage({ id: "Please select any file." }),
                        );
                        return;
                      }
                      const file = files.item(0);
                      setSelectedFile(file);
                    }}
                  />
                  {/* <OverlayTrigger
                    placement="bottom"
                    overlay={
                      <Tooltip id="NotificationListImportTooltip">
                        {intl.formatMessage({ id: "IMPORT" })}
                      </Tooltip>
                    }
                  >
                    <div
                      // className="global-button import-export-button-drop import-export-button"
                      onClick={onImportNavigate}
                    >
                      <CiImport
                        className="text-primary mx-3"
                        onClick={() => {
                          navigate("/setup/import-export/process?type=import", {
                            state: {
                              resourceId: 2,
                              service: "usermanagement",
                              checkingForNavigation: "true",
                              categotyNameService: "usermanagement",
                              resource: "usermanagement",
                              path: window.location.hash,
                              title: "User Management",
                            },
                          });
                        }}
                        style={{ fontSize: 30 }}
                      />
                    </div>
                  </OverlayTrigger> */}
                  <div
                    className="d-flex align-items-center p-1 mx-1 px-3 mb-2 border border-dark gap-2 cursor-pointer"
                    style={{ borderRadius: "3px" }}
                    onClick={() => {
                      navigate("/setup/import-export/process?type=import", {
                        state: {
                          resourceId: 2,
                          service: "usermanagement",
                          checkingForNavigation: "true",
                          categotyNameService: "usermanagement",
                          resource: "usermanagement",
                          path: window.location.hash,
                          title: "User Management",
                        },
                      });
                    }}
                  >
                    <img src={importIcon} alt="" height={23} />
                    <p className="m-0 text-dark  py-2 px-2 ">
                      {intl.formatMessage({ id: "IMPORT" })}
                    </p>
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
                      <Dropdown.Item
                        onClick={() => {
                          navigate("/setup/import-export/process?type=import", {
                            state: {
                              resourceId: 2,
                              service: "usermanagement",
                              checkingForNavigation: "true",
                              categotyNameService: "usermanagement",
                              resource: "usermanagement",
                              path: window.location.hash,
                              title: "User Management",
                            },
                          });
                        }}
                        eventKey="2"
                      >
                        <FormattedMessage id="Import" />
                      </Dropdown.Item>
                    </Dropdown.Menu>
                  </Dropdown> */}
                </div>
              ),
            },

            {
              component: Urlpath !== "suppliers" && Urlpath !== "customers" && (
                <div>
                  <div
                    className="global-button add-button mb-2  "
                    onClick={onAddNewUser}
                  >
                    <h5 className="m-0 text-white text-capitalize mx-2 ">
                      <MdAdd className="gap-1 text-white fs-1 m-0 p-0" />
                      {intl.formatMessage({ id: "Add New User" })}
                    </h5>
                  </div>
                </div>
              ),
            },
          ]}
        />
      </KTCard>
    </>
  );
};
