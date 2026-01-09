import { useAuth } from "../modules/auth";

export const useAccountType = () => {
  const { currentUser } = useAuth();
  if (currentUser?.email === "demo@demo.com") return "ngo";
  if (currentUser?.email === "melody@altbox.com") return "supplier";
  return "client";
};
