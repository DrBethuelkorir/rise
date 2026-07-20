import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import ApiService from "../service/ApiService";
import type { User } from "../types";

type AuthContextValue = {
  user: User | null;
  token: string | null;
  role: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: {
    name: string;
    email: string;
    phoneNumber: number;
    password: string;
    role?: string;
  }) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(
  undefined
);

const readStoredUser = (): User | null => {
  try {
    const storedUser = localStorage.getItem("user");
    return storedUser ? JSON.parse(storedUser) : null;
  } catch {
    return null;
  }
};

export const AuthProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [user, setUser] = useState<User | null>(
    readStoredUser()
  );

  const [token, setToken] = useState<string | null>(
    localStorage.getItem("token")
  );

  const [role, setRole] = useState<string | null>(
    localStorage.getItem("role")
  );

  const normalizeUser = (rawUser: any): User | null => {
    if (!rawUser) return null;

    return {
      ...rawUser,
      phone:
        rawUser.phone ??
        (rawUser.phoneNumber
          ? String(rawUser.phoneNumber)
          : undefined),
    };
  };

  const refreshUser = async () => {
    if (!token) return;

    try {
      const profile = await ApiService.getUserProfile();

      const nextUser = normalizeUser(
        profile?.user || profile
      );

      if (nextUser) {
        setUser(nextUser);
        localStorage.setItem(
          "user",
          JSON.stringify(nextUser)
        );
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (token) {
      void refreshUser();
    }
  }, [token]);

  const login = async (
    email: string,
    password: string
  ) => {
    const response = await ApiService.loginUser({
      email,
      password,
    });

    console.log(
      "LOGIN RESPONSE:",
      JSON.stringify(response, null, 2)
    );

    const authToken =
      response?.token ||
      response?.jwt ||
      response?.accessToken;

    if (authToken) {
      localStorage.setItem("token", authToken);
      setToken(authToken);
    }

    let extractedRole: string | null = null;

    // THIS IS THE IMPORTANT FIX
    if (Array.isArray(response?.role)) {
      const adminRole = response.role.find(
        (r: any) => r?.authority === "ADMIN"
      );

      extractedRole =
        adminRole?.authority ||
        response.role[0]?.authority ||
        null;
    }

    if (extractedRole) {
      localStorage.setItem("role", extractedRole);
      setRole(extractedRole);

      console.log(
        "ROLE SAVED:",
        extractedRole
      );
    }

    const nextUser = normalizeUser(
      response?.user ||
      response?.data?.user ||
      response?.data
    );

    if (nextUser) {
      localStorage.setItem(
        "user",
        JSON.stringify(nextUser)
      );

      setUser(nextUser);
    }
  };

  const register = async (payload: {
    name: string;
    email: string;
    phoneNumber: number;
    password: string;
    role?: string;
  }) => {
    await ApiService.registerUser(payload);
  };

  const logout = () => {
    ApiService.logoutUser();

    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("user");

    setUser(null);
    setToken(null);
    setRole(null);
  };

  const value = useMemo(
    () => ({
      user,
      token,
      role,
      isAuthenticated: Boolean(token),
      login,
      register,
      logout,
      refreshUser,
    }),
    [user, token, role]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
};