import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { adminSignInApi, adminSignUpApi, AuthUser, getCurrentUserApi, signInApi, signUpApi } from "@/lib/api";

const USER_TOKEN_STORAGE_KEY = "userToken";
const USER_STORAGE_KEY = "ballu_jewellery_user";
const ADMIN_TOKEN_STORAGE_KEY = "adminToken";
const ADMIN_STORAGE_KEY = "ballu_jewellery_admin";

interface AuthContextType {
  user: AuthUser | null;
  adminUser: AuthUser | null;
  loading: boolean;
  signUp: (email: string, password: string, name: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  adminSignIn: (email: string, password: string) => Promise<void>;
  adminSignUp: (name: string, email: string, password: string, adminKey: string) => Promise<void>;
  signOut: () => Promise<void>;
  signOutUser: () => Promise<void>;
  signOutAdmin: () => Promise<void>;
  isAdmin: boolean;
  isUser: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function getStoredUser(): AuthUser | null {
  const serialized = localStorage.getItem(USER_STORAGE_KEY);
  if (!serialized) return null;
  try {
    return JSON.parse(serialized) as AuthUser;
  } catch {
    localStorage.removeItem(USER_STORAGE_KEY);
    return null;
  }
}

function getStoredAdmin(): AuthUser | null {
  const serialized = localStorage.getItem(ADMIN_STORAGE_KEY);
  if (!serialized) return null;
  try {
    return JSON.parse(serialized) as AuthUser;
  } catch {
    localStorage.removeItem(ADMIN_STORAGE_KEY);
    return null;
  }
}

function persistUserSession(token: string, user: AuthUser) {
  localStorage.setItem(USER_TOKEN_STORAGE_KEY, token);
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
}

function persistAdminSession(token: string, user: AuthUser) {
  localStorage.setItem(ADMIN_TOKEN_STORAGE_KEY, token);
  localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(user));
}

function clearUserSession() {
  localStorage.removeItem(USER_TOKEN_STORAGE_KEY);
  localStorage.removeItem(USER_STORAGE_KEY);
}

function clearAdminSession() {
  localStorage.removeItem(ADMIN_TOKEN_STORAGE_KEY);
  localStorage.removeItem(ADMIN_STORAGE_KEY);
}

function getStoredUserToken() {
  return localStorage.getItem(USER_TOKEN_STORAGE_KEY) || "";
}

function getStoredAdminToken() {
  return localStorage.getItem(ADMIN_TOKEN_STORAGE_KEY) || "";
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(getStoredUser);
  const [adminUser, setAdminUser] = useState<AuthUser | null>(getStoredAdmin);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const restoreSession = async () => {
      const userToken = getStoredUserToken();
      const adminToken = getStoredAdminToken();

      try {
        if (!userToken) {
          setUser(null);
        }
        if (userToken) {
          try {
            const result = await getCurrentUserApi(userToken);
            if (result.user.role === "admin") {
              clearUserSession();
              setUser(null);
            } else {
              persistUserSession(userToken, result.user);
              setUser(result.user);
            }
          } catch {
            clearUserSession();
            setUser(null);
          }
        }

        if (!adminToken) {
          setAdminUser(null);
        }
        if (adminToken) {
          try {
            const result = await getCurrentUserApi(adminToken);
            if (result.user.role !== "admin") {
              clearAdminSession();
              setAdminUser(null);
            } else {
              persistAdminSession(adminToken, result.user);
              setAdminUser(result.user);
            }
          } catch {
            clearAdminSession();
            setAdminUser(null);
          }
        }
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  const signUp = async (email: string, password: string, name: string) => {
    setLoading(true);
    try {
      const result = await signUpApi(name, email, password);
      persistUserSession(result.token, result.user);
      setUser(result.user);
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email: string, password: string) => {
    setLoading(true);
    try {
      const result = await signInApi(email, password);
      persistUserSession(result.token, result.user);
      setUser(result.user);
    } finally {
      setLoading(false);
    }
  };

  const adminSignIn = async (email: string, password: string) => {
    setLoading(true);
    try {
      const result = await adminSignInApi(email, password);
      persistAdminSession(result.token, result.user);
      setAdminUser(result.user);
    } finally {
      setLoading(false);
    }
  };

  const adminSignUp = async (name: string, email: string, password: string, adminKey: string) => {
    setLoading(true);
    try {
      const result = await adminSignUpApi(name, email, password, adminKey);
      persistAdminSession(result.token, result.user);
      setAdminUser(result.user);
    } finally {
      setLoading(false);
    }
  };

  const signOutUser = async () => {
    clearUserSession();
    setUser(null);
  };

  const signOutAdmin = async () => {
    clearAdminSession();
    setAdminUser(null);
  };

  const signOut = signOutUser;

  const value = useMemo(
    () => ({
      user,
      adminUser,
      loading,
      signUp,
      signIn,
      adminSignIn,
      adminSignUp,
      signOut,
      signOutUser,
      signOutAdmin,
      isAdmin: adminUser?.role === "admin",
      isUser: Boolean(user),
    }),
    [user, adminUser, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
