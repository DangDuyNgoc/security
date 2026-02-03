"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CyberCard } from "@/components/ui/CyberCard";
import { CyberInput } from "@/components/ui/CyberInput";
import { CyberButton } from "@/components/ui/CyberButton";
import {
  Upload,
  X,
  FileCheck,
  ShieldAlert,
  User as UserIcon,
} from "lucide-react";
import { User } from "@/lib/types";

interface SendDocumentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSend: (formData: FormData) => Promise<void>;
  users: User[];
}

export function SendDocumentModal({
  isOpen,
  onClose,
  onSend,
  users,
}: SendDocumentModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [recipientId, setRecipientId] = useState("");
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !recipientId) return;

    const formData = new FormData();
    formData.append("file", file);
    formData.append("title", title);
    formData.append("recipientId", recipientId);

    try {
      setSending(true);
      await onSend(formData);
      onClose();
      setFile(null);
      setTitle("");
      setRecipientId("");
    } catch (err) {
      // Handled by hook
    } finally {
      setSending(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-md"
          >
            <CyberCard title="TRUYỀN DỮ LIỆU BẢO MẬT" variant="alert">
              <form onSubmit={handleSubmit} className="space-y-4 mt-2">
                <div className="p-4 border-2 border-dashed border-soc-border rounded-lg bg-soc-card/20 flex flex-col items-center justify-center transition-all hover:bg-soc-card/40 hover:border-soc-blue/50 group">
                  {file ? (
                    <div className="flex flex-col items-center">
                      <FileCheck className="text-soc-emerald mb-2" size={32} />
                      <p className="font-mono text-[10px] text-white uppercase">
                        {file.name}
                      </p>
                      <p className="font-mono text-[9px] text-soc-slate mt-1">
                        {(file.size / 1024).toFixed(2)} KB
                      </p>
                      <button
                        type="button"
                        onClick={() => setFile(null)}
                        className="mt-2 text-soc-red/60 hover:text-soc-red font-mono text-[9px] uppercase flex items-center"
                      >
                        <X size={10} className="mr-1" /> Gỡ bỏ
                      </button>
                    </div>
                  ) : (
                    <label className="cursor-pointer flex flex-col items-center w-full">
                      <Upload
                        className="text-soc-slate group-hover:text-soc-blue mb-2 transition-colors"
                        size={32}
                      />
                      <span className="font-mono text-[10px] text-soc-slate uppercase">
                        Chọn tệp để mã hóa
                      </span>
                      <input
                        type="file"
                        className="hidden"
                        onChange={(e) => setFile(e.target.files?.[0] || null)}
                      />
                    </label>
                  )}
                </div>

                <CyberInput
                  label="Tiêu đề tài liệu"
                  placeholder="VD: Báo cáo bảo mật Q4"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />

                <div className="flex flex-col space-y-1.5">
                  <label className="font-mono text-[10px] uppercase tracking-widest text-soc-slate ml-1 flex items-center">
                    <UserIcon size={12} className="mr-1" />
                    Người nhận
                  </label>
                  <select
                    className="bg-soc-card/30 border border-soc-border px-4 py-2 font-mono text-sm text-white focus:outline-none focus:border-soc-blue transition-all"
                    value={recipientId}
                    onChange={(e) => setRecipientId(e.target.value)}
                    required
                  >
                    <option value="">Chọn người nhận...</option>
                    {users.map((user) => (
                      <option key={user._id} value={user._id}>
                        {user.fullName} ({user.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="bg-soc-amber/10 border border-soc-amber/30 p-3 rounded flex items-start space-x-3 mb-2">
                  <ShieldAlert className="text-soc-amber shrink-0" size={16} />
                  <p className="font-mono text-[9px] text-soc-amber leading-relaxed uppercase">
                    TỆP SẼ ĐƯỢC MÃ HÓA BẰNG KHÓA CÔNG KHAI CỦA NGƯỜI NHẬN.
                    CHỈ HỌ MỚI CÓ THỂ GIẢI MÃ BÀNG KHÓA BÍ MẬT.
                  </p>
                </div>

                <div className="flex space-x-3 pt-2">
                  <CyberButton
                    type="button"
                    variant="outline"
                    className="flex-1"
                    onClick={onClose}
                  >
                    HỦY
                  </CyberButton>
                  <CyberButton
                    type="submit"
                    variant="secondary"
                    className="flex-1"
                    isLoading={sending}
                    disabled={!file || !recipientId}
                  >
                    MÃ HÓA & GỬI
                  </CyberButton>
                </div>
              </form>
            </CyberCard>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
