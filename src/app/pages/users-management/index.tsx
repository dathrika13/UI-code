import { Navigate, Route, Routes } from "react-router-dom";
import { UsersList } from "./components/UsersList";
import { UnderConstruction } from "../../modules/errors/components/Building";
import { CreateUser } from "./components/CreateUser";
import { CreateForm } from "./components/CreateForm";

const UsersManagement = () => {
  return (
    <Routes>
      <Route index element={<Navigate to={"list"} />} />

      <Route path="/list" element={<UsersList />} />
      <Route path="/edit" element={<CreateUser isEditMode={true} />} />
      <Route path="/create" element={<CreateUser />} />
      <Route path="/create-form" element={<CreateForm />} />
      <Route path="*" element={<UnderConstruction />} />
    </Routes>
  );
};

export default UsersManagement;
