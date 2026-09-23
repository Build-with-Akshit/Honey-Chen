"use client";

import { useState, useEffect, createContext, useContext } from "react";
import { useRouter } from "next/navigation";
import { UserRole } from "@/lib/contracts";

export interface User {
  id: number;
  email: string;
  name: string;
  role: UserRole;
  phone: string | null;
  walletAddress: string | null;
  isVerified: boolean;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (credentials: any) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => Promise<void>;
  linkWallet: (walletAddress: string, signature?: string, message?: string) => Promise<void>;
  unlinkWallet: () => Promise<void>;
  checkAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  login: async () => {},
  register: async () => {},
  logout: async () => {},
  linkWallet: async () => {},
  unlinkWallet: async () => {},
  checkAuth: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  const checkAuth = async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (data.user) {
          setUser(data.user);
          try {
            localStorage.setItem("honeychain_user", JSON.stringify(data.user));
          } catch (e) {}
          return;
        }
      }
      // If unauthorized or no session on server, clear state
      setUser(null);
      try {
        localStorage.removeItem("honeychain_user");
      } catch (e) {}
    } catch (error) {
      // Retain existing cached state only on network failure / offline
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Restore cached user immediately on mount (client-side) to eliminate delay
    try {
      const saved = localStorage.getItem("honeychain_user");
      if (saved) {
        setUser(JSON.parse(saved));
        setIsLoading(false);
      }
    } catch (e) {}

    checkAuth();

    // Re-check auth whenever window/tab gains focus or becomes visible
    // (so editing in /dev tab immediately syncs when switching back!)
    const handleRecheck = () => {
      checkAuth();
    };

    window.addEventListener("focus", handleRecheck);
    const handleVisibility = () => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        checkAuth();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.removeEventListener("focus", handleRecheck);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  const login = async (credentials: any) => {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    setUser(data.user);
    try {
      localStorage.setItem("honeychain_user", JSON.stringify(data.user));
    } catch (e) {}
    if (data.user.role === "BEEKEEPER") {
      router.push("/dashboard/beekeeper");
    } else if (data.user.role === "ADMIN") {
      router.push("/dashboard/admin");
    } else {
      router.push("/dashboard/supply-chain");
    }
  };

  const register = async (userData: any) => {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(userData),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    setUser(data.user);
    try {
      localStorage.setItem("honeychain_user", JSON.stringify(data.user));
    } catch (e) {}
    if (data.user.role === "BEEKEEPER") {
      router.push("/dashboard/beekeeper");
    } else {
      router.push("/dashboard/supply-chain");
    }
  };

  const logout = async () => {
    try {
      localStorage.removeItem("honeychain_user");
    } catch (e) {}
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/");
  };

  const linkWallet = async (walletAddress: string, signature?: string, message?: string) => {
    const res = await fetch("/api/auth/link-wallet", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ walletAddress, signature, message }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    setUser(data.user);
    try {
      localStorage.setItem("honeychain_user", JSON.stringify(data.user));
    } catch (e) {}
  };

  const unlinkWallet = async () => {
    const res = await fetch("/api/auth/unlink-wallet", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    setUser(data.user);
    try {
      localStorage.setItem("honeychain_user", JSON.stringify(data.user));
    } catch (e) {}
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout, linkWallet, unlinkWallet, checkAuth }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
