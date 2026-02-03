/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  FileText,
  Plus,
  Upload,
  GraduationCap,
  ShieldCheck,
} from "lucide-react";
import { MatrixText } from "@/components/ui/MatrixText";
import { CyberButton } from "@/components/ui/CyberButton";
import { GradeTable } from "@/components/grades/GradeTable";
import { GradeReportList } from "@/components/grades/GradeReportList";
import { AddGradeModal } from "@/components/grades/AddGradeModal";
import { UploadReportModal } from "@/components/grades/UploadReportModal";
import { useGradeReports } from "@/lib/hooks/useGradeReports";
import { useGrades } from "@/lib/hooks/useGrades";
import { useUsers } from "@/lib/hooks/useUsers";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

export default function GradesPage() {
  const [activeTab, setActiveTab] = useState<"individual" | "reports">(
    "individual",
  );
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  const { user } = useAuth();
  const isStudent = user?.roles.includes("student");
  const isStaff = user?.roles.some((r) =>
    ["admin", "teacher", "principal"].includes(r),
  );

  const {
    reports,
    loading: reportsLoading,
    uploadReport,
    downloadReport,
  } = useGradeReports();
  const {
    grades,
    loading: gradesLoading,
    addGrade,
  } = useGrades(isStudent ? user?.id : undefined);
  const { users } = useUsers();

  const handleAddGrade = async (data: {
    studentId: string;
    subject: string;
    score: string;
  }) => {
    try {
      await addGrade(data);
      toast.success("Đã ghi nhận và mã hóa điểm thành công");
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 mb-1">
            <ShieldCheck className="text-soc-blue" size={20} />
            <MatrixText
              text="HỆ THỐNG BẢO VỆ ĐIỂM SỐ"
              className="text-xl font-mono font-bold tracking-wider text-white"
            />
          </div>
          <p className="text-soc-slate font-mono text-xs uppercase opacity-70">
            QUẢN LÝ LƯU TRỮ ĐIỂM MÃ HÓA & BÁO CÁO TỔNG HỢP
          </p>
        </div>

        <div className="flex items-center space-x-3">
          {isStaff && (
            <>
              {activeTab === "individual" ? (
                <CyberButton onClick={() => setIsAddModalOpen(true)}>
                  <div className="flex items-center space-x-2">
                    <Plus size={18} />
                    <span>NHẬP ĐIỂM</span>
                  </div>
                </CyberButton>
              ) : (
                <CyberButton
                  variant="secondary"
                  onClick={() => setIsUploadModalOpen(true)}
                >
                  <div className="flex items-center space-x-2">
                    <Upload size={18} />
                    <span>TẢI BÁO CÁO</span>
                  </div>
                </CyberButton>
              )}
            </>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/5">
        <button
          onClick={() => setActiveTab("individual")}
          className={`flex items-center space-x-2 px-6 py-3 font-mono text-xs uppercase transition-all duration-300 relative
            ${activeTab === "individual" ? "text-soc-blue" : "text-soc-slate hover:text-white"}`}
        >
          <GraduationCap size={16} />
          <span>Điểm cá nhân</span>
          {activeTab === "individual" && (
            <motion.div
              layoutId="activeTab"
              className="absolute bottom-0 left-0 w-full h-0.5 bg-soc-blue"
            />
          )}
        </button>
        {isStaff && (
          <button
            onClick={() => setActiveTab("reports")}
            className={`flex items-center space-x-2 px-6 py-3 font-mono text-xs uppercase transition-all duration-300 relative
            ${activeTab === "reports" ? "text-soc-amber" : "text-soc-slate hover:text-white"}`}
          >
            <FileText size={16} />
            <span>Báo cáo mã hóa</span>
            {activeTab === "reports" && (
              <motion.div
                layoutId="activeTab"
                className="absolute bottom-0 left-0 w-full h-0.5 bg-soc-amber"
              />
            )}
          </button>
        )}
      </div>

      {/* Content */}
      <div className="bg-soc-card/20 border border-soc-border rounded-xl p-6 min-h-[400px]">
        {activeTab === "individual" ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="font-mono text-xs font-bold text-soc-blue uppercase">
                Sổ cái điểm trực tuyến
              </h3>
              <div className="text-[10px] font-mono text-soc-slate opacity-60">
                SỐ BẢN GHI: {grades.length}
              </div>
            </div>
            <GradeTable grades={grades} loading={gradesLoading} />
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="font-mono text-xs font-bold text-soc-amber uppercase">
                Kho lưu trữ nhị phân
              </h3>
              <div className="text-[10px] font-mono text-soc-slate opacity-60">
                SỐ MỤC LƯU TRỮ: {reports.length}
              </div>
            </div>
            <GradeReportList
              reports={reports}
              onDownload={downloadReport}
              loading={reportsLoading}
            />
          </div>
        )}
      </div>

      {/* Modals */}
      <AddGradeModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddGrade}
        students={users}
      />

      <UploadReportModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onUpload={uploadReport}
      />
    </div>
  );
}
