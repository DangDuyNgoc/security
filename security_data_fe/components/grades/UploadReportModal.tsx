"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CyberCard } from "@/components/ui/CyberCard";
import { CyberInput } from "@/components/ui/CyberInput";
import { CyberButton } from "@/components/ui/CyberButton";
import { Upload, X, FileCheck, ShieldAlert } from "lucide-react";

interface UploadReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (formData: FormData) => Promise<void>;
}

export function UploadReportModal({
  isOpen,
  onClose,
  onUpload,
}: UploadReportModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [academicYear, setAcademicYear] = useState("2025-2026");
  const [semester, setSemester] = useState("Semester 1");
  const [uploading, setUploading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);
    formData.append("title", title);
    formData.append("academicYear", academicYear);
    formData.append("semester", semester);

    try {
      setUploading(true);
      await onUpload(formData);
      onClose();
      setFile(null);
      setTitle("");
    } catch (err) {
      // Handled by hook
    } finally {
      setUploading(false);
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
            <CyberCard title="TRẠM MÃ HÓA BÁO BÁO" variant="alert">
              <form onSubmit={handleSubmit} className="space-y-4 mt-2">
                <div className="p-4 border-2 border-dashed border-soc-border rounded-lg bg-soc-card/20 flex flex-col items-center justify-center transition-all hover:bg-soc-card/40 hover:border-soc-blue/50 group">
                  {file ? (
                    <div className="flex flex-col items-center">
                      <FileCheck className="text-soc-emerald mb-2" size={32} />
                      <p className="font-mono text-[10px] text-white uppercase">
                        {file.name}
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
                        Tải lên tệp Excel/PDF để mã hóa
                      </span>
                      <input
                        type="file"
                        className="hidden"
                        onChange={(e) => setFile(e.target.files?.[0] || null)}
                        accept=".xlsx,.xls,.pdf,.csv"
                      />
                    </label>
                  )}
                </div>

                <CyberInput
                  label="Nhãn báo cáo"
                  placeholder="VD: Điểm tổng kết - Khóa A"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />

                <div className="grid grid-cols-2 gap-4">
                  <CyberInput
                    label="Năm học"
                    value={academicYear}
                    onChange={(e) => setAcademicYear(e.target.value)}
                    required
                  />
                  <div className="flex flex-col space-y-1.5">
                    <label className="font-mono text-[10px] uppercase tracking-widest text-soc-slate ml-1">
                      Học kỳ
                    </label>
                    <select
                      className="bg-soc-card/30 border border-soc-border px-4 py-2 font-mono text-sm text-white focus:outline-none focus:border-soc-blue transition-all"
                      value={semester}
                      onChange={(e) => setSemester(e.target.value)}
                    >
                      <option value="Semester 1">Học kỳ 1</option>
                      <option value="Semester 2">Học kỳ 2</option>
                      <option value="Summer">Kỳ hè</option>
                    </select>
                  </div>
                </div>

                <div className="bg-soc-amber/10 border border-soc-amber/30 p-3 rounded flex items-start space-x-3 mb-2">
                  <ShieldAlert className="text-soc-amber shrink-0" size={16} />
                  <p className="font-mono text-[9px] text-soc-amber leading-relaxed uppercase">
                    DỮ LIỆU SẼ ĐƯỢC MÃ HÓA AES-256 TRƯỚC KHI LƯU TRỮ. CHỈ
                    NHÂN VIÊN ĐƯỢC ỦY QUYỀN MỚI CÓ THỂ TRUY XUẤT NỘI DUNG GỐC.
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
                    isLoading={uploading}
                    disabled={!file}
                  >
                    THỰC THI MÃ HÓA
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
