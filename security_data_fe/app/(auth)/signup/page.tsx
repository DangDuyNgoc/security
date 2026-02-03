"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Mail,
  Lock,
  User,
  Phone,
  UserPlus,
  ChevronLeft,
  Shield,
  Briefcase,
  GraduationCap,
  Edit3,
  Layers,
} from "lucide-react";
import { motion } from "framer-motion";
import { CyberCard } from "@/components/ui/CyberCard";
import { CyberInput } from "@/components/ui/CyberInput";
import { CyberButton } from "@/components/ui/CyberButton";
import { GlitchText } from "@/components/ui/GlitchText";
import { useRouter } from "next/navigation";
import api from "@/utils/axiosInstance";

export default function SignupPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    roles: ["teacher"] as ("principal" | "teacher" | "student" | "department" | "unit")[],
  });

  const navigate = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const response = await api.post("/auth/register", formData);
      navigate.push("/login");
    } catch (error) {
      console.error("Signup error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full">
      <CyberCard title="Ghi danh nhân sự" className="w-full shadow-2xl">
        <div className="mb-6 mt-2 text-center">
          <GlitchText
            text="GHI DANH MỚI"
            className="text-xl font-mono font-bold tracking-[0.2em] text-soc-emerald"
          />
          <p className="text-[10px] font-mono text-soc-slate uppercase tracking-wider mt-2 opacity-60">
            Đăng ký nhân sự mới vào cơ sở dữ liệu
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <CyberInput
              label="Họ và tên"
              type="text"
              icon={User}
              placeholder="Nhập họ và tên của bạn"
              required
              value={formData.fullName}
              onChange={(e) =>
                setFormData({ ...formData, fullName: e.target.value })
              }
            />
            <CyberInput
              label="Thông tin liên lạc (SĐT)"
              type="tel"
              icon={Phone}
              placeholder="Nhập số điện thoại của bạn"
              required
              value={formData.phone}
              onChange={(e) =>
                setFormData({ ...formData, phone: e.target.value })
              }
            />
          </div>

          <CyberInput
            label="Định danh (Email)"
            type="email"
            icon={Mail}
            placeholder="Nhập email của bạn"
            required
            value={formData.email}
            onChange={(e) =>
              setFormData({ ...formData, email: e.target.value })
            }
          />

          <CyberInput
            label="Giao thức truy cập (Mật khẩu)"
            type="password"
            icon={Lock}
            placeholder="Nhập mật khẩu của bạn"
            required
            value={formData.password}
            onChange={(e) =>
              setFormData({ ...formData, password: e.target.value })
            }
          />

          {/* Role Selection */}
          <div className="space-y-2">
            <label className="font-mono text-[10px] uppercase tracking-widest text-soc-slate ml-1">
              Cấp độ truy cập (Vai trò)
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, roles: ["student"] })}
                className={`
                  flex items-center justify-center space-x-2 p-3 border font-mono text-xs uppercase transition-all duration-300
                  ${formData.roles[0] === "student"
                    ? "border-soc-emerald bg-soc-emerald/10 text-soc-emerald shadow-glow-emerald/20"
                    : "border-soc-border bg-soc-card/30 text-soc-slate hover:border-soc-emerald/50"
                  }
                `}
              >
                <GraduationCap size={14} />
                <span>Học sinh</span>
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, roles: ["teacher"] })}
                className={`
                  flex items-center justify-center space-x-2 p-3 border font-mono text-xs uppercase transition-all duration-300
                  ${formData.roles[0] === "teacher"
                    ? "border-soc-blue bg-soc-blue/10 text-soc-blue shadow-glow-blue/20"
                    : "border-soc-border bg-soc-card/30 text-soc-slate hover:border-soc-blue/50"
                  }
                `}
              >
                <Briefcase size={14} />
                <span>Giáo viên</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setFormData({ ...formData, roles: ["principal"] })
                }
                className={`
                  flex items-center justify-center space-x-2 p-3 border font-mono text-xs uppercase transition-all duration-300
                  ${formData.roles[0] === "principal"
                    ? "border-soc-amber bg-soc-amber/10 text-soc-amber shadow-glow-amber/20"
                    : "border-soc-border bg-soc-card/30 text-soc-slate hover:border-soc-amber/50"
                  }
                `}
              >
                <Shield size={14} />
                <span>Hiệu trưởng</span>
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, roles: ["department"] })}
                className={`
                  flex items-center justify-center space-x-2 p-3 border font-mono text-xs uppercase transition-all duration-300
                  ${
                    formData.roles[0] === "department"
                      ? "border-soc-purple bg-soc-purple/10 text-soc-purple shadow-glow-purple/20"
                      : "border-soc-border bg-soc-card/30 text-soc-slate hover:border-soc-purple/50"
                  }
                `}
              >
                <Edit3 size={14} />
                <span>Phòng</span>
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, roles: ["unit"] })}
                className={`
                  flex items-center justify-center space-x-2 p-3 border font-mono text-xs uppercase transition-all duration-300
                  ${
                    formData.roles[0] === "unit"
                      ? "border-soc-orange bg-soc-orange/10 text-soc-orange shadow-glow-orange/20"
                      : "border-soc-border bg-soc-card/30 text-soc-slate hover:border-soc-orange/50"
                  }
                `}
              >
                <Layers size={14} />
                <span>Khoa</span>
              </button>
            </div>
          </div>

          <CyberButton
            type="submit"
            variant={
              formData.roles[0] === "principal" ? "secondary" : "primary"
            }
            className="w-full mt-4"
            isLoading={isLoading}
          >
            <div className="flex items-center justify-center space-x-2">
              <UserPlus size={18} />
              <span>Xác nhận ghi danh</span>
            </div>
          </CyberButton>
        </form>

        <div className="mt-6 pt-6 border-t border-white/5 text-center">
          <p className="text-[10px] font-mono text-soc-slate uppercase">
            Đã có tài khoản trong khu vực?
          </p>
          <Link
            href="/login"
            className="mt-2 group flex items-center justify-center space-x-1 text-soc-emerald font-mono text-xs uppercase font-bold tracking-widest hover:text-white transition-colors"
          >
            <ChevronLeft
              size={14}
              className="group-hover:-translate-x-1 transition-transform"
            />
            <span>Đăng nhập hệ thống</span>
          </Link>
        </div>
      </CyberCard>
    </div>
  );
}
