import { TableGridComponent } from "@/app/components/TableGrid";
import { Loader } from "@/app/components/TableGrid/loader";
import { ColumnConfiguration } from "@/app/components/TableGrid/types";
import React, { useMemo, useState } from "react";
import { FormattedMessage, useIntl } from "react-intl";
import { useGetAllUsers } from "@/app/api/user-management/api";
import { useAuth } from "@/app/modules/auth";
import { TableActions } from "@/app/components/TableGrid/TableActions";
import { RenderPicture } from "../../users-management/components/RenderPicture";
import interSectionBy from "lodash/intersectionBy";
import clsx from "clsx";
import { KTCard } from "@/_metronic/helpers";
import "./organisationTree.css";
import {
  useGettAllUserMap,
  usePUTAllUserMap,
  usePostAllUserMap,
} from "../api/api";
import toast from "react-hot-toast";
const UserAndPermission = ({ isShowGenInfo }: { isShowGenInfo: any }) => {
  const [activeTab, setActiveTab] = useState(2);
  const handleTabClick = (tabNumber: number) => {
    setActiveTab(tabNumber);
  };
  const intl = useIntl();
  const { currentUser } = useAuth();
  const {
    data: users,
    isLoading,
    isError,
  } = useGetAllUsers(currentUser?.tenantId);
  const {
    data: userDatamap,
    refetch,
    isRefetchError,
  } = useGettAllUserMap(isShowGenInfo.id, Boolean(isShowGenInfo));

  const { mutateAsync: assignUser } = usePostAllUserMap();
  const { mutateAsync: removeAssignUser } = usePUTAllUserMap();
  const filteredData = useMemo(() => {
    if (!users?.data?.length || !userDatamap?.data?.length) {
      return [];
    }
    const assigned = interSectionBy(
      users?.data ?? [],
      userDatamap?.data ?? [],
      (user: any) => {
        if (!user?.parentId) {
          return user.id;
        }
        return (user as any).userId;
      },
    );
    const commonUsers = interSectionBy(users?.data ?? [], assigned ?? [], "id");
    const usersNotAssigned = users?.data.filter(
      (user) => !commonUsers.some((commonUser) => commonUser.id === user.id),
    );
    // console.log(userDatamap, isRefetchError);
    return { assigned, usersNotAssigned };
  }, [users, userDatamap]);
  // console.log(filteredData, userDatamap)
  const AssignUserFun = async (item: IUser) => {
    try {
      await assignUser({
        parentId: isShowGenInfo?.id,
        userId: item.id,
        type: "User",
      });
      refetch();
      toast.success(intl.formatMessage({ id: "User Assigned Successfully" }));
    } catch (error) {
      toast.error((error as any).message);
      console.log(error);
    }
  };
  const RemoveAccess = async (item: IUser) => {
    try {
      await removeAssignUser({
        parentId: isShowGenInfo?.id,
        userId: item.id,
      });
      refetch();
      toast.success(intl.formatMessage({ id: "User Assigned Successfully" }));
    } catch (error) {
      toast.error((error as any).message);
      console.log(error);
    }
  };
  const columnConfig = useMemo(
    (): ColumnConfiguration<IUser>[] => [
      {
        id: "userName",
        title: intl.formatMessage({ id: "User Name" }),

        sort: {
          value: (item) => item.userName,
        },
        render: (item) => (
          <div>
            {" "}
            <RenderPicture item={item} />
          </div>
        ),
        isSearchable: true,
      },
      {
        id: "email",
        title: intl.formatMessage({ id: "EMAIL" }),

        sort: {
          value: (item) => item.email,
        },
        render: (item) => (
          <div>
            <span>{item.email}</span>
          </div>
        ),
        isSearchable: true,
      },
      {
        id: "firstName",
        title: intl.formatMessage({ id: "NAME" }),

        render: (item) => {
          if (!item) {
            return "--";
          }
          if (!item.firstName) {
            return <p>--</p>;
          }

          return item.firstName + " " + item.lastName;
        },
      },
      // {
      //   id: "lastName",
      //   title: intl.formatMessage({ id: "LAST NAME" }),

      //   render: (item) => {
      //     if (!item) {
      //       return "--";
      //     }
      //     if (!item.lastName) {
      //       return <p>--</p>;
      //     }

      //     return item.lastName;
      //   },
      //   isSearchable: true,
      // },
      {
        id: "userStatus",
        title: intl.formatMessage({ id: "STATUS" }),

        render: function (item, items, index, isLoading) {
          if (isLoading) return <Loader />;

          return (
            <span
              className={clsx("badge p-3 rounded-2 fw-bold", {
                "badge-light-success": item.userStatus.toString() === "11001",
                "badge-light-danger": item.userStatus.toString() !== "11001",
              })}
            >
              {item.userStatus.toString() === "11001"
                ? "Active"
                : item.userStatus.toString() === "11002"
                  ? "Inactive"
                  : "--"}
            </span>
          );
        },
        size: 70,
      },
      {
        id: "action",
        title: intl.formatMessage({ id: "ACTIONS" }),

        render: (item, items, index, isLoading) => {
          if (isLoading) return <span>--</span>;
          return (
            <TableActions
              hideOption={false}
              options={
                activeTab === 2
                  ? [
                      {
                        title: intl.formatMessage({ id: "Assign" }),
                        onClick: () => {
                          AssignUserFun(item);
                        },
                      },
                    ]
                  : [
                      {
                        title: intl.formatMessage({ id: "Remove Access" }),
                        onClick: () => {
                          RemoveAccess(item);
                        },
                      },
                    ]
              }
            />
          );
        },
        size: 100,
      },
    ],

    [intl, activeTab, filteredData],
  );
  return (
    <>
      <style> {`.table-responsive {overflow-x: visible;}`} </style>
      <KTCard>
        <div className="Tabs  d-flex  border-bottom border-1 border-secondary gap-5">
          <button
            onClick={() => handleTabClick(1)}
            className={`${activeTab === 1 ? intl.formatMessage({ id: "Active" }) : ""}`}
          >
            <FormattedMessage
              id={`${intl.formatMessage({ id: "Assigned" })} (${(filteredData as any).assigned?.length ?? 0})`}
            />
          </button>
          <button
            onClick={() => handleTabClick(2)}
            className={
              activeTab === 2 ? intl.formatMessage({ id: "Active" }) : ""
            }
          >
            <FormattedMessage
              id={`${intl.formatMessage({ id: "Non-Assigned" })} (${isShowGenInfo.level === 0 && isShowGenInfo.level === undefined ? (users?.data?.length ?? 0) : ((filteredData as any).usersNotAssigned?.length ?? users?.data?.length)})`}
            />
          </button>
        </div>
        <TableGridComponent<IUser>
          isLoading={isLoading}
          isError={isError}
          items={
            activeTab === 2 &&
            isShowGenInfo.level === 0 &&
            isShowGenInfo.level === undefined
              ? (users?.data ?? [])
              : activeTab === 1
                ? ((filteredData as any).assigned ?? [])
                : ((filteredData as any).usersNotAssigned ?? users?.data ?? [])
          }
          columnConfig={columnConfig}
          isSelectable={false}
          showDummy
          isSearchFilter={true}
          messages={{
            error: intl.formatMessage({
              id: "Error in loading the data",
            }),
            empty: intl.formatMessage({ id: "Data not available" }),
          }}
          actions={[
            {
              component: <></>,
            },
          ]}
        />
      </KTCard>
    </>
  );
};

export default React.memo(UserAndPermission);
