/* eslint-disable react-hooks/purity */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  Plus,
  Lock,
  Unlock,
  Signature,
  Clock,
  CheckCircle2,
  AlertCircle,
  Eye,
} from "lucide-react";

import { CyberCard } from "@/components/ui/CyberCard";
import { CyberButton } from "@/components/ui/CyberButton";
import { CyberInput } from "@/components/ui/CyberInput";
import { MatrixText } from "@/components/ui/MatrixText";
import { useExams } from "@/lib/hooks/useExams";
import { useAuth } from "@/context/AuthContext";
import { UserToast } from "../users/UserToast";

export default function ExamManagement() {
  const { user } = useAuth();
  const {
    exams,
    loading,
    error,
    createExam,
    getChallenge,
    submitSignature,
    openExam,
    refresh,
  } = useExams();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isSignModalOpen, setIsSignModalOpen] = useState(false);
  const [selectedExamId, setSelectedExamId] = useState<string | null>(null);
  const [decryptedContent, setDecryptedContent] = useState<string | null>(null);
  const [signPassphrase, setSignPassphrase] = useState("");
  const [isSigningLoading, setIsSigningLoading] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const [newExam, setNewExam] = useState({
    title: "",
    content: "",
    unlockAt: "",
  });

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleCreateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createExam(newExam);
      setIsCreateModalOpen(false);
      setNewExam({ title: "", content: "", unlockAt: "" });
      showToast("Tạo kỳ thi thành công", "success");
    } catch (err: any) {
      showToast(err.response?.data?.message || err.message, "error");
    }
  };

  const handleSignClick = (examId: string) => {
    setSelectedExamId(examId);
    setSignPassphrase("");
    setIsSignModalOpen(true);
  };

  const handleSubmitSignature = async () => {
    if (!signPassphrase.trim()) {
      showToast("Vui lòng nhập mật khẩu", "error");
      return;
    }

    if (!selectedExamId) return;

    try {
      setIsSigningLoading(true);
      const challenge = await getChallenge(selectedExamId);
      await submitSignature(selectedExamId, challenge, signPassphrase);
      showToast("Ký duyệt thành công", "success");
      setIsSignModalOpen(false);
      setSignPassphrase("");
      await refresh();
    } catch (err: any) {
      showToast(err.response?.data?.message || err.message, "error");
    } finally {
      setIsSigningLoading(false);
    }
  };

  const handleOpen = async (examId: string) => {
    try {
      const content = await openExam(examId);
      setDecryptedContent(content);
      setSelectedExamId(examId);
      setIsViewModalOpen(true);
    } catch (err: any) {
      showToast(err.response?.data?.message || err.message, "error");
    }
  };

  const isTeacher = user?.roles.includes("teacher");
  const isPrincipal = user?.roles.includes("principal");

  return (
    <div className="p-6 space-y-6 min-h-screen bg-soc-bg text-white">
      <header className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold font-mono tracking-wider mb-2">
            <MatrixText text="QUẢN LÝ KỲ THI" />
          </h1>
          <p className="text-soc-slate text-sm">
            Xác thực đa bên bảo mật để giải mã đề thi
          </p>
        </div>

        {isTeacher && (
          <CyberButton
            onClick={() => setIsCreateModalOpen(true)}
            size="sm"
            className="flex items-center"
          >
            <Plus className="w-4 h-4 mr-2" />
            TẠO KỲ THI
          </CyberButton>
        )}
      </header>

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/30 rounded text-red-400 flex items-center">
          <AlertCircle className="w-5 h-5 mr-3" />
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-soc-blue"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {exams.map((exam, index) => {
            const isUnlocked = new Date() >= new Date(exam.unlockAt);
            const isSignedByTeacher = exam.approval?.teacherApproved;
            const isSignedByPrincipal = exam.approval?.principalApproved;
            const isFullyApproved = isSignedByTeacher && isSignedByPrincipal;

            return (
              <motion.div
                key={exam._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <CyberCard className="h-full group">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-2 bg-white/5 rounded-lg">
                      <FileText className="w-6 h-6 text-soc-blue" />
                    </div>
                    <div className="flex flex-col items-end space-y-1">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono border ${isUnlocked
                          ? "text-emerald-400 border-emerald-500/30 bg-emerald-500/10"
                          : "text-amber-400 border-amber-500/30 bg-amber-500/10"
                          }`}
                      >
                        {isUnlocked ? "ĐÃ MỞ KHÓA" : "ĐANG KHÓA"}
                      </span>
                    </div>
                  </div>

                  <h3 className="text-lg font-bold mb-2 truncate">
                    {exam.title}
                  </h3>

                  <div className="space-y-3 mb-6 text-sm text-soc-slate">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <Clock className="w-3.5 h-3.5 mr-2" />
                        <span>Ngày mở khóa</span>
                      </div>
                      <span className="text-white font-mono text-xs">
                        {new Date(exam.unlockAt).toLocaleString()}
                      </span>
                    </div>

                    <div className="pt-3 border-t border-white/5">
                      <div className="text-[10px] uppercase tracking-wider mb-2">
                        Phê duyệt
                      </div>
                      <div className="flex space-x-4">
                        <div className="flex items-center space-x-1.5">
                          {isSignedByTeacher ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                          ) : (
                            <div className="w-3.5 h-3.5 rounded-full border border-soc-slate/30" />
                          )}
                          <span
                            className={
                              isSignedByTeacher
                                ? "text-white"
                                : "text-soc-slate"
                            }
                          >
                            Giáo viên
                          </span>
                        </div>
                        <div className="flex items-center space-x-1.5">
                          {isSignedByPrincipal ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                          ) : (
                            <div className="w-3.5 h-3.5 rounded-full border border-soc-slate/30" />
                          )}
                          <span
                            className={
                              isSignedByPrincipal
                                ? "text-white"
                                : "text-soc-slate"
                            }
                          >
                            Hiệu trưởng
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex space-x-2 pt-4 border-t border-white/10">
                    {((isTeacher && !isSignedByTeacher) ||
                      (isPrincipal && !isSignedByPrincipal)) && (
                        <button
                          onClick={() => handleSignClick(exam._id)}
                          className="flex-1 py-2 text-xs font-mono border border-soc-blue/30 text-soc-blue rounded hover:bg-soc-blue/10 transition-colors flex items-center justify-center"
                        >
                          <Signature className="w-3.5 h-3.5 mr-2" />
                          KÝ DUYỆT
                        </button>
                      )}

                    {isFullyApproved && isUnlocked ? (
                      <button
                        onClick={() => handleOpen(exam._id)}
                        className="flex-1 py-2 text-xs font-mono bg-soc-blue/10 border border-soc-blue/50 text-soc-blue rounded hover:bg-soc-blue/20 transition-colors flex items-center justify-center"
                      >
                        <Unlock className="w-3.5 h-3.5 mr-2" />
                        MỞ ĐỀ
                      </button>
                    ) : (
                      <div className="flex-1 py-2 text-xs font-mono bg-white/5 border border-white/10 text-soc-slate rounded flex items-center justify-center cursor-not-allowed">
                        <Lock className="w-3.5 h-3.5 mr-2" />
                        ĐANG KHÓA
                      </div>
                    )}
                  </div>
                </CyberCard>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* CREATE MODAL */}
      <AnimatePresence>
        {isCreateModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg"
            >
              <CyberCard title="KỲ THI MỚI" className="relative">
                <form onSubmit={handleCreateExam} className="space-y-4 py-4">
                  <CyberInput
                    label="Tiêu đề kỳ thi"
                    value={newExam.title}
                    onChange={(e) =>
                      setNewExam({ ...newExam, title: e.target.value })
                    }
                    required
                  />
                  <div className="flex flex-col space-y-1.5">
                    <label className="font-mono text-[10px] uppercase tracking-widest text-soc-slate ml-1">
                      Nội dung đề thi
                    </label>
                    <textarea
                      value={newExam.content}
                      onChange={(e) =>
                        setNewExam({ ...newExam, content: e.target.value })
                      }
                      className="w-full bg-soc-card/30 border border-soc-border p-4 font-mono text-sm text-white focus:outline-none focus:border-soc-blue focus:shadow-glow-blue/20 h-32 transition-all"
                      placeholder="Nhập câu hỏi kỳ thi tại đây..."
                      required
                    />
                  </div>
                  <CyberInput
                    label="Mở khóa lúc"
                    type="datetime-local"
                    value={newExam.unlockAt}
                    onChange={(e) =>
                      setNewExam({ ...newExam, unlockAt: e.target.value })
                    }
                    required
                  />

                  <div className="flex space-x-3 pt-4">
                    <button
                      type="button"
                      onClick={() => setIsCreateModalOpen(false)}
                      className="flex-1 py-2 border border-white/10 rounded text-soc-slate hover:bg-white/5"
                    >
                      HỦY
                    </button>
                    <CyberButton type="submit" className="flex-1">
                      TẠO & MÃ HÓA
                    </CyberButton>
                  </div>
                </form>
              </CyberCard>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* SIGN PASSPHRASE MODAL */}
      <AnimatePresence>
        {isSignModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md"
            >
              <CyberCard title="KÝ DUYỆT KỲ THI" className="relative">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSubmitSignature();
                  }}
                  className="space-y-4 py-4"
                >
                  <p className="text-soc-slate text-sm mb-4">
                    Nhập mật khẩu của bạn để giải mã khóa bí mật và ký duyệt kỳ thi.
                  </p>
                  <CyberInput
                    label="Mật khẩu"
                    type="password"
                    value={signPassphrase}
                    onChange={(e) => setSignPassphrase(e.target.value)}
                    placeholder="Nhập mật khẩu..."
                    required
                  />

                  <div className="flex space-x-3 pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        setIsSignModalOpen(false);
                        setSignPassphrase("");
                      }}
                      disabled={isSigningLoading}
                      className="flex-1 py-2 border border-white/10 rounded text-soc-slate hover:bg-white/5 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      HỦY
                    </button>
                    <CyberButton
                      type="submit"
                      disabled={isSigningLoading}
                      className="flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isSigningLoading ? "ĐANG KÝ..." : "KÝ DUYỆT"}
                    </CyberButton>
                  </div>
                </form>
              </CyberCard>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* VIEW MODAL */}
      <AnimatePresence>
        {isViewModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-2xl"
            >
              <CyberCard
                title={
                  exams.find((e) => e._id === selectedExamId)?.title ||
                  "NỘI DUNG KỲ THI"
                }
              >
                <div className="py-6 space-y-6">
                  <div className="p-6 bg-white/5 border border-white/10 rounded font-mono text-sm whitespace-pre-wrap leading-relaxed">
                    {decryptedContent}
                  </div>

                  <div className="flex justify-end">
                    <button
                      onClick={() => setIsViewModalOpen(false)}
                      className="px-8 py-2 border border-white/10 rounded text-soc-slate hover:bg-white/5"
                    >
                      ĐÓNG
                    </button>
                  </div>
                </div>
              </CyberCard>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <UserToast toast={toast} />
    </div>
  );
}
