import {
  useCreateUser,
  useGetUserById,
  useGetUserRoles,
  useUpdateUser,
} from "../../../api/user-management/api";
import { useCallback, useMemo, useState } from "react";
import { Model } from "survey-core";
import { Survey } from "survey-react-ui";
import { KTCard } from "../../../../_metronic/helpers";
import { Loader } from "../../../components/Loader";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useGetFormByCategory } from "../../../modules/formDesigner/api";
import { PageTitle } from "../../../../_metronic/layout/core";
import { FormattedMessage, useIntl } from "react-intl";
import { useAuth } from "@/app/modules/auth";
import toast from "react-hot-toast";
import { AddPicture } from "./AddPicture";
import { JSONParser } from "@amcharts/amcharts5";
import { json } from "node:stream/consumers";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import { FaTimeline } from "react-icons/fa6";
export const CreateUser = ({ isEditMode }: { isEditMode?: boolean }) => {
  // const { data: modelData, isLoading, isError } = useUserSurveyJSON();
  const { currentUser } = useAuth();
  const intl = useIntl();
  const [searchParams] = useSearchParams();
  const [loader, setLoader] = useState(false);
  const [error, setError] = useState(false);
  const {
    data: modelData,
    isLoading,
    isError,
  } = useGetFormByCategory("Create User");

  const { state } = useLocation();
  const { mutateAsync: createUser } = useCreateUser();
  const { mutateAsync: updateUser } = useUpdateUser();

  const navigate = useNavigate();
  const onSave = useCallback(
    async (sender: Model, options: any) => {
      // options.showSaveInProgress("Saving the User");
      const values = sender.data;
      if (!values) {
        return;
      }
      // converting data in json formdata

      const data = AddPicture({
        ...values,
        tenantId: currentUser?.tenantId,
      });
      try {
        setLoader(true);
        if (isEditMode) {
          const result = await updateUser({ data: data, id: values.id });
          toast.success(
            `User ${values.firstName} ${values.lastName}  updated successfully`,
            { duration: 1000 },
          );
        } else {
          const result = await createUser(data);
          toast.success(
            `User ${values.firstName} ${values.lastName} created successfully`,
            { duration: 1000 },
          );
        }
        setLoader(false);
        // if(!searchParams.get("page")){
        //   navigate("/setup/user-management/list");
        // }else{
        //   navigate("/dashboard/home");
        // }
        navigate(-1);
      } catch (error: any) {
        toast.error(error?.message);
        setLoader(false);
        setError(error?.message);
        // options.showSaveError("Failed in saving the user");
      }
    },
    [createUser, currentUser?.tenantId, isEditMode, navigate, updateUser],
  );

  const { data: userData, isFetching } = useGetUserById((state as any)?.id);
  const { data: userRoles } = useGetUserRoles(currentUser?.tenantId);
  const surveyModel = useMemo(() => {
    if (!modelData || !onSave) {
      return null;
    }
    const data = modelData?.data;

    let metaData = modelData?.data?.formDesignerJson[0]?.metaData;
    if (typeof metaData == "string") {
      const jsondata = JSON.parse(metaData);
      jsondata.pages[0].elements.map((el) => {
        if (el.name === "userRoles" && userRoles) {
          return (el.choices = userRoles);
        } else {
          return el;
        }
      });
      metaData = JSON.stringify(jsondata);
    }
    if (typeof metaData == "string" && isEditMode) {
      const jsondata = JSON.parse(metaData);
      jsondata.pages[0].elements[5].readOnly = true;
      metaData = JSON.stringify(jsondata);
    }
    // console.log(metaData, "metadata");

    if (typeof metaData === "string" && isEditMode) {
      const jsonData = JSON.parse(metaData);
      jsonData.title = "Update user";

      // Find the password field and set it as read-only
      jsonData.pages[0].elements.forEach((element) => {
        if (element.name === "password") {
          element.readOnly = true;
        }
      });

      metaData = JSON.stringify(jsonData);
    }

    const model = new Model(metaData);
    model.onComplete.add(onSave);
    if (isEditMode && userData?.data) {
      const validTo = DataConversion(userData?.data?.validTo);
      const validFrom = DataConversion(userData?.data?.validFrom);
      const userRoles =
        (userData?.data?.userRoles &&
          userData?.data?.userRoles.map(
            (el: { roleName: string; userRoleStatus: string }): string => {
              return el.roleName;
            },
          )) ||
        [];
      //This password is just for display purpose
      //const slicedPassword = userData.data.password.slice(0, 20);

      // Converting images in the formate surveyjs accept
      if (userData?.data?.picture) {
        userData.data.picture = [
          {
            content: `data:image/jpeg;base64,${userData?.data?.picture}`,
            type: "image/jpeg",
            name: `avatar_${userData?.data?.firstName}.jpeg`,
          },
        ];
      }

      model.data = {
        ...userData?.data,
        // password: slicedPassword,
        validTo,
        validFrom,
        userRoles: userRoles,
      };
    }
    return model;
  }, [modelData, onSave, isEditMode, userData, userRoles]);

  if (isEditMode) {
    return (
      <>
        {/* <div className=" position-relative mt-6">
          <div
            className="position-absolute text-end "
            style={{ marginTop: "-42px", right: "0px" }}
          >
            <div
              className="form-label  text-decoration-none  text-center  btn px-1 "
              style={{ padding: "0px" }}
            >
             
              <button
                className="mx-5 btn btn btn-light text-center mt-4 p-1 px-2 fs-6"
                onClick={() =>
                  navigate(`/history?id=${userData?.data.id}&name=${"Users"}`)
                }
              >
                Timelines
              </button>
            </div>
          </div>
        </div> */}
        {!searchParams.get("page") ? (
          <PageTitle
            breadcrumbs={[
              {
                title: "Users List",
                path: "/setup/user-management",
                isActive: false,
                isSeparator: false,
              },
            ]}
            // leftComponent={<div>Show data</div>}
          >
            Update User
          </PageTitle>
        ) : null}
        <KTCard className="py-4 min-h-500px">
          {/* {isFetching && <p>Getting User data</p>} */}
          {loader && <Loader />}
          {error && <h3 className="text-center">{error}</h3>}
          {surveyModel && !loader && !error && <Survey model={surveyModel} />}
          {/* {surveyModel.valuesHash.userName && <Survey model={surveyModel} />} */}
        </KTCard>
      </>
    );
  }

  return (
    <>
      <PageTitle
        breadcrumbs={[
          {
            title: "Users List ",
            path: "/setup/user-management",
            isActive: false,
            isSeparator: false,
          },
        ]}
      >
        {/* <FormattedMessage id="Create a New User" /> */}
        {intl.formatMessage({ id: "Create User" })}
      </PageTitle>
      <KTCard className="py-4 min-h-500px">
        {isLoading && <Loader />}
        {loader && <Loader />}
        {error && <h3 className="text-center">{error}</h3>}
        {isError && (
          <p className="text-center">
            {" "}
            <FormattedMessage id="Error in loading the data" />
          </p>
        )}
        {!isLoading && !isError && !surveyModel && (
          <p className="text-center">
            {" "}
            <FormattedMessage id="No Data available" />
          </p>
        )}
        {!isLoading && !isError && surveyModel && !loader && !error && (
          <Survey model={surveyModel} />
        )}
      </KTCard>
    </>
  );
};

export function DataConversion(inputData: number | string): string {
  const date = new Date(inputData);
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const day = date.getDate().toString().padStart(2, "0");

  const formattedDate = `${year}-${month}-${day}`;
  return formattedDate;
}
