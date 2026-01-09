import { SuspensedView } from "@/app/components/SuspenseView";
import { useAuth } from "@/app/modules/auth";
import { lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import BpmnModelerComponent from "../BpmnModelerComponent";
import FoldersList from "@/app/modules/documentRepository/FoldersList";

const FormDesignerEditor = lazy(
  () => import("../../modules/formDesigner/formDesignerEditor"),
);

const CalculatorList = lazy(() => import("../../modules/calculator/List"));
const UsersPage = lazy(() => import("../../pages/users-management/index"));
const AssessmentsPage = lazy(() => import("../../pages/survey"));
const ImportExport = lazy(() => import("../../pages/import-export"));
const ConnectorsPage = lazy(() => import("../../pages/Connectors"));
const Suppliers = lazy(() => import("../../modules/apps/suppliers"));
const FormDesigner = lazy(() => import("../../modules/formDesigner/index"));
const OrganizationHierarchy = lazy(
  () => import("../../pages/Organisation-setup/index"),
);
const MyOrganization = lazy(
  () => import("../../modules/apps/suppliers/myOrganization"),
);
const DocumentRepository = lazy(
  () => import("../../modules/documentRepository/index"),
);
const NotificationTableList = lazy(
  () => import("../../pages/notification/NotificationsTable/NotificationsList"),
);
const NotificationCreate = lazy(
  () => import("../../pages/notification/EmailCompose"),
);
const NotificationView = lazy(
  () => import("../../pages/notification/EmailCompose"),
);
const NotificationEdit = lazy(
  () => import("../../pages/notification/EmailCompose"),
);
const FileUploadButton = lazy(
  () => import("../../pages/notification/FilesUpload/FileUploadButton"),
);

const SendEmail = lazy(
  () => import("../../pages/notification/sendEmail/SendEmail"),
);

const Setup = () => {
  const { currentUser } = useAuth();
  return (
    <Routes>
      <Route
        path="form/form-designer/create-form"
        element={
          <SuspensedView>
            <FormDesignerEditor />
          </SuspensedView>
        }
      />
      <Route
        path="form/form-designer/edit-form"
        element={
          <SuspensedView>
            <FormDesignerEditor />
          </SuspensedView>
        }
      />
      <Route
        path="my-organization/*"
        element={
          <SuspensedView>
            <MyOrganization />
          </SuspensedView>
        }
      />

      <Route
        path="my-organization/*"
        element={
          <SuspensedView>
            <Suppliers />
          </SuspensedView>
        }
      />
      <Route
        path="user-management/*"
        element={
          <SuspensedView>
            <UsersPage />
          </SuspensedView>
        }
      />

      <Route
        path="assessments/*"
        element={
          <SuspensedView>
            <AssessmentsPage />
          </SuspensedView>
        }
      />

      <Route
        path="import-export/*"
        element={
          <SuspensedView>
            <ImportExport />
          </SuspensedView>
        }
      />

      <Route
        path="connectors/*"
        element={
          <SuspensedView>
            <ConnectorsPage />
          </SuspensedView>
        }
      />

      <Route
        path="setup/calculator"
        element={
          <SuspensedView>
            <CalculatorList />
          </SuspensedView>
        }
      />

      <Route
        path="form"
        element={
          <SuspensedView>
            <FormDesigner />
          </SuspensedView>
        }
      />

      <Route
        path="documents"
        element={
          <SuspensedView>
            <DocumentRepository />
          </SuspensedView>
        }
      />
      <Route
        path="folders"
        element={
          <SuspensedView>
            <FoldersList />
          </SuspensedView>
        }
      />
      <Route
        path="bpmncomponent"
        element={
          <SuspensedView>
            <BpmnModelerComponent />
          </SuspensedView>
        }
      />
      <Route
        path="notifications/*"
        element={
          <Routes>
            <Route index element={<Navigate to={"list"} />} />
            <Route
              path="list"
              element={
                <SuspensedView>
                  <NotificationTableList />
                </SuspensedView>
              }
            />
            <Route
              path="create"
              element={
                <SuspensedView>
                  <NotificationCreate />
                </SuspensedView>
              }
            />
            <Route
              path="view"
              element={
                <SuspensedView>
                  <NotificationCreate />
                </SuspensedView>
              }
            />
            <Route
              path="edit"
              element={
                <SuspensedView>
                  <NotificationCreate />
                </SuspensedView>
              }
            />

            <Route
              path="send-email"
              element={
                <SuspensedView>
                  <SendEmail />
                </SuspensedView>
              }
            />
          </Routes>
        }
      />
      <Route
        path="organisation/*"
        element={
          <SuspensedView>
            <OrganizationHierarchy />
          </SuspensedView>
        }
      />

      {currentUser?.tenantId === 0 && (
        <>
          <Route
            path="tenant/customers/*"
            element={
              <SuspensedView>
                <Suppliers />
              </SuspensedView>
            }
          />

          <Route
            path="/attachments"
            element={
              <SuspensedView>
                <FileUploadButton name={""} component={""} />
              </SuspensedView>
            }
          />

          <Route
            path="send-email"
            element={
              <SuspensedView>
                <SendEmail />
              </SuspensedView>
            }
          />
        </>
      )}
      <Route path="*" element={<Navigate to={"/"} />} />
    </Routes>
  );
};

export default Setup;
