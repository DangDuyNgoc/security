"use client";

import React from "react";
import { FileText, Download, User, Calendar, Clock } from "lucide-react";
import { MatrixText } from "@/components/ui/MatrixText";
import { CyberButton } from "@/components/ui/CyberButton";
import { GradeReport } from "@/lib/types";
import { format } from "date-fns";

interface GradeReportListProps {
  reports: GradeReport[];
  onDownload: (id: string, filename: string) => void;
  loading: boolean;
}

export function GradeReportList({
  reports,
  onDownload,
  loading,
}: GradeReportListProps) {
  if (loading && reports.length === 0) {
    return (
      <div className="flex justify-center p-12">
        <MatrixText
          text="ĐANG_GIẢI_MÃ_DANH_SÁCH_BÁO_CÁO..."
          className="text-soc-blue"
        />
      </div>
    );
  }

  if (reports.length === 0) {
    return (
      <div className="text-center p-12 border border-dashed border-soc-border rounded-lg bg-soc-card/20">
        <FileText
          className="mx-auto text-soc-slate mb-4 opacity-30"
          size={48}
        />
        <p className="font-mono text-sm text-soc-slate italic">
          KHÔNG TÌM THẤY BÁO CÁO MÃ HÓA TRONG CƠ SỞ DỮ LIỆU
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {reports.map((report) => (
        <div
          key={report._id}
          className="bg-soc-card/30 border border-soc-border p-5 rounded-lg hover:border-soc-blue/50 transition-all group relative overflow-hidden"
        >
          {/* Accent Glow */}
          <div className="absolute -right-10 -bottom-10 w-24 h-24 bg-soc-blue/5 blur-[40px] rounded-full group-hover:bg-soc-blue/10 transition-all" />

          <div className="flex items-start justify-between mb-4">
            <div className="p-3 bg-soc-blue/10 rounded-lg group-hover:shadow-glow-blue/20 transition-all">
              <FileText className="text-soc-blue" size={24} />
            </div>
            <div className="text-right">
              <span className="font-mono text-[9px] text-soc-emerald uppercase tracking-tighter border border-soc-emerald/30 px-1.5 py-0.5 rounded">
                BẢO MẬT: AES-256
              </span>
            </div>
          </div>

          <h4 className="font-mono text-sm font-bold text-white uppercase tracking-wider line-clamp-1 mb-1">
            {report.title}
          </h4>
          <p className="font-mono text-[10px] text-soc-slate mb-4 line-clamp-1 opacity-60">
            RAW_HASH: {report.filename}
          </p>

          <div className="space-y-2 mb-6">
            <div className="flex items-center text-[10px] font-mono text-soc-slate">
              <Calendar size={12} className="mr-2 text-soc-blue" />
              <span>
                HỌC KỲ: {report.semester} {report.academicYear}
              </span>
            </div>
            <div className="flex items-center text-[10px] font-mono text-soc-slate">
              <User size={12} className="mr-2 text-soc-blue" />
              <span>NGƯỜI TẢI LÊN: {report.uploadedBy?.fullName || "KHÔNG XÁC ĐỊNH"}</span>
            </div>
            <div className="flex items-center text-[10px] font-mono text-soc-slate">
              <Clock size={12} className="mr-2 text-soc-blue" />
              <span>
                THỜI GIAN:{" "}
                {format(new Date(report.createdAt), "yyyy-MM-dd HH:mm")}
              </span>
            </div>
          </div>

          <CyberButton
            variant="outline"
            className="w-full text-[11px]"
            onClick={() => onDownload(report._id, report.filename)}
          >
            <div className="flex items-center justify-center space-x-2">
              <Download size={14} />
              <span>GIẢI MÃ & TẢI XUỐNG</span>
            </div>
          </CyberButton>
        </div>
      ))}
    </div>
  );
}
