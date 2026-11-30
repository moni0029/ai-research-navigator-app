import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  loginUser as apiLoginUser,
  registerUser as apiRegisterUser,
  getMyProfile,
  getAuthToken,
  getStoredUser,
  logoutUser as apiLogoutUser,
  clearAuthData,
} from "../services/api";


// =========================================
// CREATE AUTHENTICATION CONTEXT
// =========================================

const AuthContext = createContext(null);


// =========================================
// AUTHENTICATION PROVIDER
// =========================================

export function AuthProvider({ children }) {

  const [user, setUser] = useState(getStoredUser());

  const [loading, setLoading] = useState(true);


  // =====================================
  // VERIFY EXISTING LOGIN SESSION
  // =====================================

  useEffect(() => {

    let isMounted = true;

    const verifySession = async () => {

      const token = getAuthToken();

      if (!token) {
        if (isMounted) {
          setLoading(false);
        }
        return;
      }

      try {

        const profile = await getMyProfile();

        if (isMounted) {
          setUser(profile);
        }

      } catch (error) {

        console.error(
          "Authentication session verification failed:",
          error.message
        );

        clearAuthData();

        if (isMounted) {
          setUser(null);
        }

      } finally {

        if (isMounted) {
          setLoading(false);
        }

      }
    };

    verifySession();

    return () => {
      isMounted = false;
    };

  }, []);


  // =====================================
  // REGISTER USER
  // =====================================

  const register = async (userData) => {

    const newUser = await apiRegisterUser(userData);

    return newUser;

  };


  // =====================================
  // LOGIN USER
  // =====================================

  const login = async (credentials) => {

    const response = await apiLoginUser(credentials);

    setUser(response.user);

    return response;

  };


  // =====================================
  // LOGOUT USER
  // =====================================

  const logout = () => {

    apiLogoutUser();

    setUser(null);

  };


  // =====================================
  // AUTHENTICATION STATUS
  // =====================================

  const isAuthenticated = Boolean(
    user && getAuthToken()
  );


  // =====================================
  // CONTEXT VALUES
  // =====================================

  const value = {
    user,
    loading,
    isAuthenticated,
    register,
    login,
    logout,
  };


  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );

}


// =========================================
// CUSTOM AUTHENTICATION HOOK
// =========================================

export function useAuth() {

  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside an AuthProvider"
    );
  }

  return context;

}