"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Key, Download, AlertTriangle, RefreshCw, Upload } from "lucide-react";
import { toast } from "sonner";

import { CyberCard } from "@/components/ui/CyberCard";
import { MatrixText } from "@/components/ui/MatrixText";
import { GenerateKeyModal } from "@/components/keys/GenerateKeyModal";
import { useKeys } from "@/lib/hooks/useKeys";
import { useAuth } from "@/context/AuthContext";
import type { UserKey } from "@/lib/types";

export default function KeyManagement() {
  const { user } = useAuth();
  const isAdmin = !!user?.roles.includes("admin");
  const {
    keys,
    loading,
    error,
    generateKey,
    revokeKey,
    exportKey,
    restoreKeys,
    refresh,
  } = useKeys();

  const [isRevokeOpen, setIsRevokeOpen] = useState(false);
  const [isGenerateOpen, setIsGenerateOpen] = useState(false);
  const [generateLoading, setGenerateLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserKey | null>(null);

  const [isImportOpen, setIsImportOpen] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);

  const getStatusColor = (status: UserKey["status"]) => {
    switch (status) {
      case "Active":
        return "text-emerald-400 border-emerald-500/30 bg-emerald-500/10";
      case "Revoked":
        return "text-red-400 border-red-500/30 bg-red-500/10";
      default:
        return "text-gray-400";
    }
  };

  return (
    <div className="p-6 space-y-6 min-h-screen bg-soc-bg text-white">
      {/* HEADER */}
      <header className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold font-mono tracking-wider mb-2">
            <MatrixText text="QUẢN LÝ KHÓA" />
          </h1>
          <p className="text-soc-slate text-sm">
            Quản lý danh tính và các khóa mã hóa
          </p>
        </div>

        <div className="flex space-x-2">
          <button
            onClick={refresh}
            className="flex items-center px-3 py-2 border border-white/10 rounded hover:bg-white/5"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          <button
            onClick={() => setIsImportOpen(true)}
            className="flex items-center px-4 py-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/40 rounded hover:bg-emerald-500/20"
          >
            <Upload className="w-4 h-4 mr-2" />
            NHẬP KHÓA
          </button>
        </div>
      </header>

      {/* ERROR */}
      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/30 rounded text-red-400">
          {error}
        </div>
      )}

      {/* LOADING */}
      {loading && (
        <div className="text-soc-slate font-mono">Đang tải khóa...</div>
      )}

      {/* KEY LIST */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {keys.map((key, index) => (
          <motion.div
            key={key.userId}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            whileHover={{ y: -4 }}
          >
            <CyberCard
              variant={key.status === "Revoked" ? "alert" : "default"}
              className="h-full"
            >
              {/* HEADER */}
              <div className="flex justify-between items-start mb-4">
                <div className="p-2 bg-white/5 rounded-lg">
                  <Key
                    className={`w-6 h-6 ${
                      key.status === "Active" ? "text-soc-blue" : "text-red-400"
                    }`}
                  />
                </div>

                <span
                  className={`px-2 py-1 rounded text-xs font-mono border ${getStatusColor(
                    key.status,
                  )}`}
                >
                  {key.status === "Active" ? "HOẠT ĐỘNG" : "ĐÃ THU HỒI"}
                </span>
              </div>

              {/* BODY */}
              <div className="space-y-2 mb-6 text-sm">
                <div>
                  <div className="text-xs text-soc-slate font-mono">
                    NGƯỜI DÙNG
                  </div>
                  <div>{key.fullName}</div>
                </div>

                <div>
                  <div className="text-xs text-soc-slate font-mono">EMAIL</div>
                  <div className="truncate">{key.email}</div>
                </div>

                <div>
                  <div className="text-xs text-soc-slate font-mono">
                    VAI TRÒ
                  </div>
                  <div>
                    {key.roles?.[0] === "admin"
                      ? "Quản trị viên"
                      : key.roles?.[0] === "principal"
                        ? "Hiệu trưởng"
                        : key.roles?.[0] === "teacher"
                          ? "Giáo viên"
                          : key.roles?.[0] === "student"
                            ? "Sinh Viên"
                            : key.roles?.[0] === "department"
                              ? "Khoa"
                              : key.roles?.[0] === "unit"
                                ? "Đơn vị"
                                : key.roles?.[0] === "division"
                                  ? "Phòng"
                                  : key.roles?.[0] || "—"}
                  </div>
                </div>

                <div>
                  <div className="text-xs text-soc-slate font-mono">
                    THUẬT TOÁN
                  </div>
                  <div>{key.keyType}</div>
                </div>

                <div>
                  <div className="text-xs text-soc-slate font-mono">MÃ HÓA</div>
                  <div>{key.encAlg || "—"}</div>
                </div>

                <div>
                  <div className="text-xs text-soc-slate font-mono">KDF</div>
                  <div>{key.kdf || "—"}</div>
                </div>

                <div>
                  <div className="text-xs text-soc-slate font-mono">
                    NGÀY TẠO
                  </div>
                  <div>
                    {key.createdAt
                      ? new Date(key.createdAt).toLocaleString()
                      : "—"}
                  </div>
                </div>
              </div>

              {/* ACTIONS */}
              <div className="flex space-x-2 pt-4 border-t border-white/10">
                {!key.hasKey && key.status === "Revoked" && (
                  <>
                    <button
                      onClick={() => {
                        setSelectedUser(key);
                        setIsGenerateOpen(true);
                      }}
                      className="flex-1 py-2 text-xs font-mono border border-white/10 rounded hover:bg-white/5"
                    >
                      TẠO KHÓA
                    </button>

                    <button
                      onClick={() => {
                        setSelectedUser(key);
                        setIsImportOpen(true);
                      }}
                      className="flex-1 py-2 text-xs font-mono border border-emerald-500/40 text-emerald-400 rounded hover:bg-emerald-500/10"
                    >
                      NHẬP
                    </button>
                  </>
                )}

                {/* ACTIVE */}
                {key.status === "Active" && (
                  <>
                    <button
                      onClick={() => exportKey(key.userId)}
                      className="flex-1 py-2 text-xs font-mono border border-soc-blue/40 text-soc-blue rounded hover:bg-soc-blue/10"
                    >
                      XUẤT KHÓA
                    </button>

                    <button
                      disabled={!isAdmin}
                      onClick={() => {
                        if (!isAdmin) {
                          toast.error(
                            "Từ chối truy cập: Chỉ quản trị viên mới có quyền thu hồi khóa",
                          );
                          return;
                        }
                        setSelectedUser(key);
                        setIsRevokeOpen(true);
                      }}
                      className={`flex-1 py-2 text-xs font-mono rounded transition-colors ${
                        isAdmin
                          ? "border border-red-500/30 text-red-400 hover:bg-red-500/10"
                          : "border border-red-500/20 text-red-400/50 opacity-50 cursor-not-allowed"
                      }`}
                    >
                      THU HỒI
                    </button>
                  </>
                )}
              </div>
            </CyberCard>
          </motion.div>
        ))}
      </div>

      {/* REVOKE MODAL */}
      <AnimatePresence>
        {isRevokeOpen && selectedUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md"
            >
              <CyberCard title="THU HỒI KHÓA">
                <div className="space-y-4 mt-4">
                  <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded flex items-start space-x-3">
                    <AlertTriangle className="w-5 h-5 text-amber-500" />
                    <p className="text-xs text-amber-200/80">
                      Thu hồi khóa này sẽ vô hiệu hóa vĩnh viễn khả năng giải
                      mã.
                    </p>
                  </div>

                  <div className="flex space-x-3">
                    <button
                      onClick={() => setIsRevokeOpen(false)}
                      className="flex-1 py-2 border border-white/10 rounded hover:bg-white/5"
                    >
                      HỦY
                    </button>

                    <button
                      onClick={async () => {
                        await revokeKey(selectedUser.userId);
                        setIsRevokeOpen(false);
                        toast.success("Thu hồi khóa thành công");
                        refresh();
                      }}
                      className="flex-1 py-2 bg-red-500/10 border border-red-500/50 rounded text-red-400 hover:bg-red-500/20"
                    >
                      XÁC NHẬN
                    </button>
                  </div>
                </div>
              </CyberCard>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* GENERATE KEY MODAL */}
      <GenerateKeyModal
        isOpen={isGenerateOpen}
        onClose={() => {
          setIsGenerateOpen(false);
          setSelectedUser(null);
        }}
        isLoading={generateLoading}
        selectedUser={selectedUser}
        onGenerate={async (passphrase) => {
          try {
            setGenerateLoading(true);
            await generateKey(selectedUser?.userId, passphrase);
            refresh();
          } finally {
            setGenerateLoading(false);
          }
        }}
      />

      {/* IMPORT MODAL */}
      <AnimatePresence>
        {isImportOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md"
            >
              <CyberCard title="NHẬP KHÓA">
                <div className="space-y-4 mt-4">
                  <input
                    type="file"
                    accept=".json"
                    onChange={(e) => setImportFile(e.target.files?.[0] || null)}
                    className="text-sm text-soc-slate"
                  />

                  <div className="flex space-x-3">
                    <button
                      onClick={() => {
                        setIsImportOpen(false);
                        setImportFile(null);
                      }}
                      className="flex-1 py-2 border border-white/10 rounded hover:bg-white/5"
                    >
                      HỦY
                    </button>

                    <button
                      disabled={!importFile}
                      onClick={async () => {
                        try {
                          await restoreKeys(importFile!);
                          toast.success("Nhập khóa thành công");
                          setIsImportOpen(false);
                          setImportFile(null);
                          refresh();
                        } catch {
                          toast.error("Nhập khóa thất bại");
                        }
                      }}
                      className="flex-1 py-2 bg-emerald-500/10 border border-emerald-500/50 rounded text-emerald-400 hover:bg-emerald-500/20 disabled:opacity-40"
                    >
                      NHẬP
                    </button>
                  </div>
                </div>
              </CyberCard>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
