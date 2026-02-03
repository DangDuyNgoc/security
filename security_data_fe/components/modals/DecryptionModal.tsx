/* eslint-disable react-hooks/set-state-in-effect */
"use client";
import React, { useState, useEffect } from "react";
import { Lock, Unlock, X, ShieldAlert, Loader2 } from "lucide-react";
import { MatrixText } from "@/components/ui/MatrixText";
import { CyberButton } from "@/components/ui/CyberButton";
import { BaseModal } from "./BaseModal";

interface DecryptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (password: string) => void;
  filename: string;
  loading: boolean;
}

export function DecryptionModal({
  isOpen,
  onClose,
  onConfirm,
  filename,
  loading = false,
}: DecryptionModalProps) {
  const [password, setPassword] = useState("");

  useEffect(() => {
    if (!isOpen) {
      setPassword("");
    }
  }, [isOpen]);

  const handleAction = () => {
    if (password.length > 0 && !loading) {
      onConfirm(password);
    }
  };

  return (
    <BaseModal open={isOpen} onClose={onClose}>
      <div className="bg-soc-card border border-soc-blue/40 p-6 rounded-lg relative overflow-hidden shadow-2xl min-w-[320px] md:min-w-[400px]">
        {loading && (
          <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/60 backdrop-blur-[2px] transition-all">
            <div className="relative">
              <div className="w-16 h-16 border-2 border-soc-blue/20 rounded-full" />
              <div className="absolute top-0 left-0 w-16 h-16 border-2 border-soc-blue border-t-transparent rounded-full animate-spin shadow-glow-blue" />
            </div>
            <MatrixText
              text="ĐANG_GIẢI_MÃ_DỮ_LIỆU..."
              className="mt-4 text-[10px] text-soc-blue font-mono tracking-widest"
            />
          </div>
        )}

        {/* Top Glow Bar */}
        <div className="absolute top-0 left-0 w-full h-0.5 bg-soc-blue shadow-glow-blue" />

        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2">
            <ShieldAlert className={`text-soc-blue ${loading ? 'animate-pulse' : ''}`} size={18} />
            <MatrixText
              text="GIAO THỨC GIẢI MÃ BẢO MẬT"
              className="text-soc-blue text-sm font-bold"
            />
          </div>
          <button
            onClick={onClose}
            disabled={loading}
            className="text-soc-slate hover:text-white transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-5">
          {/* File Info Box */}
          <div className="bg-black/40 p-3 border border-soc-border rounded group hover:border-soc-blue/30 transition-colors">
            <p className="text-[10px] font-mono text-soc-slate uppercase mb-1 opacity-60">
              Tệp mã hóa mục tiêu:
            </p>
            <p className="text-xs font-mono text-soc-emerald truncate">
              {filename || "TỆP_KHÔNG_XÁC_ĐỊNH.DAT"}
            </p>
          </div>

          {/* Password Input Area */}
          <div className="relative">
            <input
              type="password"
              placeholder={loading ? "HỆ_THỐNG_BẬN..." : "NHẬP MẬT KHẨU CHÍNH"}
              className="w-full bg-black/60 border border-soc-border focus:border-soc-blue p-3 pl-10 rounded font-mono text-sm text-white outline-none transition-all placeholder:text-soc-slate/40 disabled:opacity-50"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAction()}
              autoFocus
              disabled={loading}
            />
            <Lock
              className={`absolute left-3 top-1/2 -translate-y-1/2 transition-colors ${password ? 'text-soc-blue' : 'text-soc-blue/30'}`}
              size={16}
            />
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <CyberButton
              variant="outline"
              onClick={onClose}
              className="text-[10px]"
              disabled={loading}
            >
              HỦY
            </CyberButton>
            <CyberButton
              onClick={handleAction}
              disabled={!password || loading}
              className="text-[10px]"
            >
              {loading ? (
                <div className="flex items-center space-x-2">
                  <Loader2 className="animate-spin" size={14} />
                  <span>ĐANG XỬ LÝ...</span>
                </div>
              ) : (
                <div className="flex items-center">
                  <Unlock size={14} className="mr-2" />
                  <span>GIẢI MÃ TỆP</span>
                </div>
              )}
            </CyberButton>
          </div>
        </div>
      </div>
    </BaseModal>
  );
}