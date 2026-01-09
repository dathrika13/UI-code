import { Navigate, Route, Routes } from "react-router-dom";
import { UnderConstruction } from "../../modules/errors/components/Building";
import { OrganisationChart } from "./OrganisationChart";
import { TreeProvider } from "./contextAPI/organizationContext";

const OrgationHierarchy = () => {
  return (
    <Routes>
      <Route index element={<Navigate to={"hierarchy"} />} />

      <Route
        path="/hierarchy"
        element={
          <TreeProvider>
            <OrganisationChart />
          </TreeProvider>
        }
      />
      {/* <Route path="/edit" element={<CreateUser isEditMode={true} />} />
      <Route path="/create" element={<CreateUser />} />
      <Route path="/create-form" element={<CreateForm />} /> */}
      <Route path="*" element={<UnderConstruction />} />
    </Routes>
  );
};

export default OrgationHierarchy;

export const tableData = [
  {
    id: 1,
    userID: 3214,
    firstName: "Arvind",
    middleName: "",
    role: "Manager",
    lastLogin: "10-02-2024",
    status: "Active",
  },
];
