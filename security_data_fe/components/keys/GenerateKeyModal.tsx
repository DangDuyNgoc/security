"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { CyberCard } from "@/components/ui/CyberCard";
import type { UserKey } from "@/lib/types";

interface GenerateKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGenerate: (passphrase: string) => Promise<void>;
  isLoading?: boolean;
  selectedUser?: UserKey | null;
}

export function GenerateKeyModal({
  isOpen,
  onClose,
  onGenerate,
  isLoading = false,
  selectedUser,
}: GenerateKeyModalProps) {
  const [passphrase, setPassphrase] = useState("");
  const [confirmPassphrase, setConfirmPassphrase] = useState("");
  const [showPassphrase, setShowPassphrase] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setError(null);

    // Validation
    if (!passphrase) {
      setError("Vui lòng nhập mật khẩu");
      return;
    }

    if (passphrase.length < 6) {
      setError("Mật khẩu phải có ít nhất 6 ký tự");
      return;
    }

    if (passphrase !== confirmPassphrase) {
      setError("Mật khẩu không khớp");
      return;
    }

    try {
      await onGenerate(passphrase);
      toast.success("Tạo khóa thành công");
      handleClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Tạo khóa thất bại");
      toast.error("Tạo khóa thất bại");
    }
  };

  const handleClose = () => {
    setPassphrase("");
    setConfirmPassphrase("");
    setShowPassphrase(false);
    setError(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-md"
      >
        <CyberCard title="TẠO KHÓA MÃ HÓA">
          <div className="space-y-4 mt-4">
            {/* WARNING */}
            <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded flex items-start space-x-3">
              <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
              <div className="text-xs text-amber-200/80">
                <p className="font-semibold mb-1">Quan trọng:</p>
                <p>
                  Mật khẩu này sẽ được dùng để mã hóa khóa bí mật của bạn. Bạn
                  sẽ cần nhập nó mỗi khi giải mã tài liệu.
                </p>
              </div>
            </div>

            {/* USER INFO */}
            {selectedUser && (
              <div className="p-3 bg-soc-blue/5 border border-soc-blue/30 rounded text-xs">
                <div className="text-soc-slate mb-1">Đang tạo khóa cho:</div>
                <div className="font-mono">{selectedUser.fullName}</div>
                <div className="text-soc-slate">{selectedUser.email}</div>
              </div>
            )}

            {/* PASSPHRASE FIELD */}
            <div>
              <label className="block text-xs font-mono text-soc-slate mb-2">
                MẬT KHẨU KHÓA
              </label>
              <div className="relative">
                <input
                  type={showPassphrase ? "text" : "password"}
                  value={passphrase}
                  onChange={(e) => setPassphrase(e.target.value)}
                  placeholder="Nhập mật khẩu"
                  disabled={isLoading}
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-sm text-white placeholder-gray-600 disabled:opacity-50"
                />
              </div>
            </div>

            {/* CONFIRM PASSPHRASE FIELD */}
            <div>
              <label className="block text-xs font-mono text-soc-slate mb-2">
                XÁC NHẬN MẬT KHẨU
              </label>
              <div className="relative">
                <input
                  type={showPassphrase ? "text" : "password"}
                  value={confirmPassphrase}
                  onChange={(e) => setConfirmPassphrase(e.target.value)}
                  placeholder="Xác nhận mật khẩu"
                  disabled={isLoading}
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-sm text-white placeholder-gray-600 disabled:opacity-50"
                />
              </div>
            </div>

            {/* SHOW PASSWORD TOGGLE */}
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showPassphrase}
                onChange={(e) => setShowPassphrase(e.target.checked)}
                disabled={isLoading}
                className="w-4 h-4 cursor-pointer"
              />
              <span className="text-xs text-soc-slate">Hiển thị mật khẩu</span>
            </label>

            {/* ERROR */}
            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 rounded text-xs text-red-400">
                {error}
              </div>
            )}

            {/* ACTIONS */}
            <div className="flex space-x-3 pt-2">
              <button
                onClick={handleClose}
                disabled={isLoading}
                className="flex-1 py-2 border border-white/10 rounded hover:bg-white/5 disabled:opacity-50"
              >
                HỦY
              </button>

              <button
                onClick={handleGenerate}
                disabled={isLoading || !passphrase || !confirmPassphrase}
                className="flex-1 py-2 bg-soc-blue/10 border border-soc-blue/50 rounded text-soc-blue hover:bg-soc-blue/20 disabled:opacity-50 flex items-center justify-center space-x-2"
              >
                {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{isLoading ? "ĐANG TẠO..." : "TẠO KHÓA"}</span>
              </button>
            </div>
          </div>
        </CyberCard>
      </motion.div>
    </div>
  );
}
