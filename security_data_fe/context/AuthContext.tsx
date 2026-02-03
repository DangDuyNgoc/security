"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import api, { setUpInterceptors } from "@/utils/axiosInstance";

export interface User {
  id: string;
  fullName: string;
  email: string;
  roles: ("admin" | "principal" | "teacher" | "student" | "department" | "unit")[];
  status?: "active" | "locked" | "disabled";
  phone?: string | null;
}

interface AuthContextType {
  user: User | null;
  login: (data: User) => void;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initialize axios interceptors
    setUpInterceptors({
      clearData: () => {
        setUser(null);
        localStorage.removeItem("user");
      },
    });

    // Check for saved user in localStorage
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const login = (userData: User) => {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setUser(null);
      localStorage.removeItem("user");
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
