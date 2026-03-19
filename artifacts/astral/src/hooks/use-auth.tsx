import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from "react";
import { api, setToken, clearToken } from "@/lib/api-client";

export interface User {
  id: string;
  name: string;
  email: string;
  role: "customer" | "technician" | "admin";
  avatarUrl?: string | null;
  phone?: string | null;
  isActive: boolean;
  createdAt: string;
}

interface LoginData {
  email: string;
  password: string;
}

interface RegisterData {
  name: string;
  email: string;
  password: string;
  role?: string;
}

interface RegisterResult {
  requiresVerification: boolean;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (data: LoginData) => Promise<User>;
  register: (data: RegisterData) => Promise<RegisterResult>;
  verifyRegistration: (email: string, otp: string) => Promise<void>;
  logout: () => Promise<void>;
  checkSession: () => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

function normalizeUser(raw: any): User {
  return {
    id: String(raw.id),
    name: raw.name || raw.email?.split("@")[0] || "User",
    email: raw.email,
    role: raw.role || "customer",
    avatarUrl: raw.avatarUrl || raw.avatar_url || null,
    phone: raw.phone || null,
    isActive: raw.isActive ?? raw.is_active ?? true,
    createdAt: raw.createdAt || raw.created_at || new Date().toISOString(),
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setTokenState] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const checkSession = useCallback(async () => {
    const storedToken = localStorage.getItem("astral_token");
    if (!storedToken) {
      setUser(null);
      setTokenState(null);
      setIsLoading(false);
      return;
    }
    try {
      const userData = await api.get("/auth/me");
      setUser(normalizeUser(userData));
      setTokenState(storedToken);
    } catch {
      clearToken();
      setUser(null);
      setTokenState(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  const login = async ({ email, password }: LoginData): Promise<User> => {
    const data = await api.post("/auth/login", { email, password }, { auth: false });
    setToken(data.token);
    setTokenState(data.token);
    const normalized = normalizeUser(data.user);
    setUser(normalized);
    return normalized;
  };

  const register = async ({ name, email, password }: RegisterData): Promise<RegisterResult> => {
    const data = await api.post("/auth/register", { name, email, password }, { auth: false });
    setToken(data.token);
    setTokenState(data.token);
    const normalized = normalizeUser(data.user);
    setUser(normalized);
    return { requiresVerification: false };
  };

  const verifyRegistration = async (_email: string, _otp: string): Promise<void> => {
    // Local auth doesn't require email verification
    return;
  };

  const logout = async () => {
    try { await api.post("/auth/logout"); } catch { /* ignore */ }
    clearToken();
    setUser(null);
    setTokenState(null);
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      isLoading,
      login,
      register,
      verifyRegistration,
      logout,
      checkSession,
      isAuthenticated: !!user,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
}
