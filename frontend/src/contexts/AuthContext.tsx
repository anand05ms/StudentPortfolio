import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import api from "../api/axios";

interface User {
  id: number;
  name: string;
  email: string;
  role: "STUDENT" | "FACULTY" | "ADMIN";
}

// Shape of the response from login/register API
interface AuthResponse {
  token: string;
  user: User;
}

interface AuthContextType {
  user: User | null;
  login(email: string, password: string): Promise<User>;
  register(data: RegisterData): Promise<User>;
  logout(): void;
  refreshUser(): Promise<void>;
}

interface RegisterData {
  name: string;
  email: string;
  password: string;
  role: "STUDENT" | "FACULTY" | "ADMIN";
  department?: string;
}

interface AuthProviderProps {
  children: ReactNode;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);

  // Restore user on mount using token in localStorage
  useEffect(() => {
    const restoreUser = async () => {
      const token = localStorage.getItem("token");
      if (token) {
        try {
          // Call backend to get current user profile
          const res = await api.get<{ profile: User }>("/profile/me");
          setUser(res.data.profile);
        } catch (err) {
          // Token invalid or expired, clean up
          localStorage.removeItem("token");
          setUser(null);
        }
      }
    };
    restoreUser();
  }, []);

  const login = async (email: string, password: string): Promise<User> => {
    const res = await api.post<AuthResponse>("/auth/login", {
      email,
      password,
    });
    localStorage.setItem("token", res.data.token);
    setUser(res.data.user);
    return res.data.user;
  };

  const register = async (data: RegisterData): Promise<User> => {
    const res = await api.post<AuthResponse>("/auth/register", data);
    localStorage.setItem("token", res.data.token);
    setUser(res.data.user);
    return res.data.user;
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  // Manual refresh user info, useful for dashboards refresh button
  const refreshUser = async (): Promise<void> => {
    try {
      const res = await api.get<{ profile: User }>("/profile/me");
      setUser(res.data.profile);
    } catch {
      setUser(null);
      localStorage.removeItem("token");
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, login, register, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
