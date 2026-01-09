import {
  FC,
  useState,
  useEffect,
  createContext,
  useContext,
  Dispatch,
  SetStateAction,
} from "react";
import { LayoutSplashScreen } from "../../../../_metronic/layout/core";
import { AuthModel, UserModel } from "./_models";
import * as authHelper from "./AuthHelpers";
import { WithChildren } from "../../../../_metronic/helpers";
import { verifyToken } from "./_requests";
import { boolean } from "yup";
import Loaders from "@/app/components/loader/Loaders";

type AuthContextProps = {
  auth: AuthModel | undefined;
  saveAuth: (auth: AuthModel | undefined) => void;
  currentUser: UserModel | undefined;
  setCurrentUser: Dispatch<SetStateAction<UserModel | undefined>>;
  logout: () => void;
  isLoader: boolean | undefined;
  setIsloader: (ele: boolean) => void;
};

const initAuthContextPropsState = {
  auth: authHelper.getAuth(),
  saveAuth: () => {},
  currentUser: undefined,
  setCurrentUser: () => {},
  logout: () => {},
  isLoader: undefined,
  setIsloader: () => {},
};

const AuthContext = createContext<AuthContextProps>(initAuthContextPropsState);

const useAuth = () => {
  return useContext(AuthContext);
};

const AuthProvider: FC<WithChildren> = ({ children }) => {
  const [auth, setAuth] = useState<AuthModel | undefined>(authHelper.getAuth());
  const [currentUser, setCurrentUser] = useState<UserModel | undefined>();
  const [isLoader, setIsloader] = useState<boolean | undefined>(false);
  const saveAuth = (auth: AuthModel | undefined) => {
    setAuth(auth);
    if (auth) {
      authHelper.setAuth(auth);
    } else {
      authHelper.removeAuth();
    }
  };

  const logout = () => {
    // window.localStorage.clear();
    localStorage.removeItem("DASHBOARD_ITEMS");
    localStorage.removeItem("ENVIRONMENT_ITEMS");
    localStorage.removeItem("GOVERNANCE_ITEMS");
    localStorage.removeItem("SOCIAL_ITEMS");

    saveAuth(undefined);
    setCurrentUser(undefined);
  };

  return (
    <AuthContext.Provider
      value={{
        auth,
        saveAuth,
        currentUser,
        setCurrentUser,
        logout,
        isLoader,
        setIsloader,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

const AuthInit: FC<WithChildren> = ({ children }) => {
  const { auth, currentUser, logout, setCurrentUser, isLoader, setIsloader } =
    useAuth();
  const [showSplashScreen, setShowSplashScreen] = useState(true);

  // We should request user by authToken (IN OUR EXAMPLE IT'S API_TOKEN) before rendering the application
  useEffect(() => {
    const requestUser = async (apiToken: string) => {
      try {
        if (!currentUser) {
          setIsloader(true);
          const { data } = await verifyToken(apiToken);
          if (data.active) {
            const savedUser = authHelper.getAuth();
            if (!savedUser) {
              logout();
            }
            setCurrentUser(savedUser);
            return;
          }
          logout();
        }
      } catch (error) {
        console.error(error);
        if (currentUser) {
          logout();
        }
      } finally {
        setIsloader(false);
        setShowSplashScreen(false);
      }
    };

    if (!!auth?.token) {
      requestUser(auth.token);
    } else {
      logout();
      setShowSplashScreen(false);
    }
    // eslint-disable-next-line
  }, []);

  return (
    <>
      {showSplashScreen ? <LayoutSplashScreen /> : <>{children}</>}
      {isLoader && <Loaders />}
    </>
  );
};

export { AuthProvider, AuthInit, useAuth };
