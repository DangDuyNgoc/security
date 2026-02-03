/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, Lock, LogIn, ChevronRight, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { CyberCard } from "@/components/ui/CyberCard";
import { CyberInput } from "@/components/ui/CyberInput";
import { CyberButton } from "@/components/ui/CyberButton";
import { GlitchText } from "@/components/ui/GlitchText";
import { useRouter } from "next/navigation";
import api from "@/utils/axiosInstance";
import { useAuth } from "@/context/AuthContext";
export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const navigate = useRouter();
  const { login: saveAuth } = useAuth();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.stopPropagation();

    // Validate inputs
    if (!formData.email || !formData.password) {
      setError("Vui lòng nhập email và mật khẩu");
      return;
    }

    if (!formData.email.includes("@")) {
      setError("Vui lòng nhập địa chỉ email hợp lệ");
      return;
    }

    setError(null);
    setIsLoading(true);
    try {
      const response = await api.post("/auth/login", formData);
      saveAuth(response.data.user);
      navigate.push("/users");
    } catch (error: any) {
      console.log(error);
      const errorMessage =
        error.response?.data?.message || "Đăng nhập thất bại. Vui lòng thử lại.";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full">
      <CyberCard title="Xác thực nhân viên" className="w-full shadow-2xl">
        <div className="mb-8 mt-2 text-center">
          <GlitchText
            text="ĐĂNG NHẬP"
            className="text-xl font-mono font-bold tracking-[0.2em] text-soc-blue"
          />
          <p className="text-[10px] font-mono text-soc-slate uppercase tracking-wider mt-2 opacity-60">
            Yêu cầu xác thực để truy cập hệ thống
          </p>
        </div>

        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-6 p-3 bg-red-500/10 border border-red-500/30 rounded flex items-start space-x-3"
            >
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-mono text-red-400 uppercase tracking-tighter">
                  {error}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleSubmit} className="space-y-6">
          <CyberInput
            label="Định danh Email"
            type="email"
            icon={Mail}
            placeholder="user@gmail.com"
            value={formData.email}
            onChange={(e) => {
              setFormData({ ...formData, email: e.target.value });
              if (error) setError(null);
            }}
          />

          <CyberInput
            label="Mật khẩu truy cập"
            type="password"
            icon={Lock}
            placeholder="••••••••"
            value={formData.password}
            onChange={(e) => {
              setFormData({ ...formData, password: e.target.value });
              if (error) setError(null);
            }}
          />

          <div className="flex items-center justify-between py-2">
            <label className="flex items-center space-x-2 cursor-pointer group">
              <div className="w-3 h-3 border border-soc-blue/50 flex items-center justify-center p-[2px] group-hover:border-soc-blue transition-colors">
                <div className="w-full h-full bg-soc-blue scale-0 group-hover:scale-100 transition-transform" />
              </div>
              <span className="text-[10px] font-mono text-soc-slate uppercase group-hover:text-soc-blue transition-colors">
                Ghi nhớ đăng nhập
              </span>
            </label>
            <Link
              href="/forgot-password"
              className="text-[10px] font-mono text-soc-blue/50 hover:text-soc-blue uppercase tracking-tighter"
            >
              Quên mật khẩu?
            </Link>
          </div>

          <CyberButton type="submit" className="w-full" isLoading={isLoading}>
            <div className="flex items-center justify-center space-x-2">
              <LogIn size={18} />
              <span>Vào hệ thống</span>
            </div>
          </CyberButton>
        </form>

        <div className="mt-8 pt-6 border-t border-white/5 text-center">
          <p className="text-[10px] font-mono text-soc-slate uppercase">
            Chưa có tài khoản?
          </p>
          <Link
            href="/signup"
            className="mt-2 group flex items-center justify-center space-x-1 text-soc-blue font-mono text-xs uppercase font-bold tracking-widest hover:text-white transition-colors"
          >
            <span>Đăng ký nhân viên</span>
            <ChevronRight
              size={14}
              className="group-hover:translate-x-1 transition-transform"
            />
          </Link>
        </div>
      </CyberCard>

      {/* Decorative footer */}
      <div className="mt-6 flex justify-between items-center px-4 opacity-30 grayscale transition-all hover:opacity-100 hover:grayscale-0">
        <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-soc-blue/30" />
        <span className="mx-4 text-[8px] font-mono text-soc-blue tracking-tighter uppercase font-bold">
          System v4.2.0-secure.local
        </span>
        <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-soc-blue/30" />
      </div>
    </div>
  );
}
