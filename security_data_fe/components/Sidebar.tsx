"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  Shield,
  Users,
  Key,
  Activity,
  Settings,
  LogOut,
  Lock,
  FileText,
  GraduationCap,
  FileKey,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import Image from "next/image";

const navItems = [
  {
    path: "/users",
    icon: Users,
    label: "Quản lý người dùng",
  },
  {
    path: "/keys",
    icon: Key,
    label: "Quản lý khóa",
  },
  {
    path: "/exams",
    icon: FileText,
    label: "Kỳ thi",
  },
  {
    path: "/documents",
    icon: Lock,
    label: "Tài liệu",
  },
  {
    path: "/grades",
    icon: GraduationCap,
    label: "Quản lý điểm",
  },
  {
    path: "/encryption",
    icon: FileKey,
    label: "Mã hóa",
  },
  {
    path: "/audit",
    icon: Activity,
    label: "Nhật ký hệ thống",
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  return (
    <motion.aside
      initial={{
        x: -240,
      }}
      animate={{
        x: 0,
      }}
      className="fixed left-0 top-0 h-full w-64 bg-soc-bg border-r border-white/10 flex flex-col z-50"
    >
      {/* Logo Area */}
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-soc-blue/10 border shadow-glow-blue rounded-lg">
            <Image
              src="/images/images.jpg"
              alt="Logo"
              width={32}
              height={32}
              className="object-contain"
            />
          </div>
          <div>
            <h1 className="text-lg font-bold font-mono tracking-wider text-white">
              Hệ Thống Phần Mềm Mã Hóa
            </h1>
            <div className="text-[10px] text-soc-slate font-mono">
              Dữ Liệu Trường SQTT
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-6 px-3 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.path;
          return (
            <Link
              key={item.path}
              href={item.path}
              className={`relative flex items-center px-4 py-3 rounded-lg transition-all duration-200 group ${isActive ? "bg-soc-blue/10 text-soc-blue" : "text-soc-slate hover:bg-white/5 hover:text-white"}`}
            >
              {isActive && (
                <motion.div
                  layoutId="activeNav"
                  className="absolute left-0 w-1 h-6 bg-soc-blue rounded-r-full shadow-[0_0_10px_rgba(0,212,255,0.5)]"
                />
              )}
              <item.icon
                className={`w-5 h-5 mr-3 transition-colors ${isActive ? "text-soc-blue" : "text-soc-slate group-hover:text-white"}`}
              />

              <span className="font-medium text-sm">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-white/10 bg-white/5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded bg-soc-blue/20 border border-soc-blue/50 flex items-center justify-center text-soc-blue font-bold uppercase">
              {user?.fullName?.substring(0, 2) ||
                user?.email?.substring(0, 2) ||
                "US"}
            </div>
            <div>
              <div className="text-sm font-medium text-white truncate max-w-[120px]">
                {user?.fullName || user?.email || "Người dùng"}
              </div>
              <div className="text-xs text-soc-slate uppercase">
                {user?.roles || "Nhân viên"}
              </div>
            </div>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center px-4 py-2 rounded border border-red-500/30 text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors text-xs font-mono uppercase tracking-wider"
        >
          <LogOut className="w-3 h-3 mr-2" />
          Đăng xuất
        </button>
      </div>
    </motion.aside>
  );
}
