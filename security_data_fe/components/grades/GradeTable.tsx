"use client";

import React from "react";
import { User, BookOpen, Calendar, ShieldCheck } from "lucide-react";
import { Grade } from "@/lib/types";
import { format } from "date-fns";

interface GradeTableProps {
  grades: Grade[];
  loading: boolean;
}

export function GradeTable({ grades, loading }: GradeTableProps) {
  if (loading && grades.length === 0) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-16 bg-white/5 animate-pulse rounded-lg border border-white/5"
          />
        ))}
      </div>
    );
  }

  if (grades.length === 0) {
    return (
      <div className="text-center p-8 border border-dashed border-soc-border rounded-lg bg-soc-card/20">
        <p className="font-mono text-xs text-soc-slate uppercase">
          KHÔNG CÓ DỮ LIỆU ĐIỂM CÁ NHÂN
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b border-soc-border text-left">
            <th className="py-4 px-4 font-mono text-[10px] uppercase tracking-widest text-soc-slate">
              Học sinh
            </th>
            <th className="py-4 px-4 font-mono text-[10px] uppercase tracking-widest text-soc-slate">
              Môn học
            </th>
            <th className="py-4 px-4 font-mono text-[10px] uppercase tracking-widest text-soc-slate">
              Điểm số
            </th>
            <th className="py-4 px-4 font-mono text-[10px] uppercase tracking-widest text-soc-slate">
              Thời gian nhập
            </th>
            <th className="py-4 px-4 font-mono text-[10px] uppercase tracking-widest text-soc-slate">
              Bảo mật
            </th>
          </tr>
        </thead>
        <tbody>
          {grades.map((grade) => (
            <tr
              key={grade._id}
              className="border-b border-white/5 hover:bg-white/5 transition-colors group"
            >
              <td className="py-4 px-4">
                <div className="flex items-center space-x-3">
                  <div className="p-1.5 bg-soc-blue/10 rounded-full">
                    <User size={14} className="text-soc-blue" />
                  </div>
                  <span className="font-mono text-sm text-white">
                    {typeof grade.studentId === "string"
                      ? "STUDENT_OBJ_MISSING"
                      : grade.studentId.fullName}
                  </span>
                </div>
              </td>
              <td className="py-4 px-4">
                <div className="flex items-center space-x-2">
                  <BookOpen size={14} className="text-soc-slate opacity-50" />
                  <span className="font-mono text-sm text-soc-slate uppercase">
                    {grade.subject}
                  </span>
                </div>
              </td>
              <td className="py-4 px-4">
                <div className="inline-block px-3 py-1 bg-soc-emerald/10 border border-soc-emerald/30 rounded text-soc-emerald font-mono font-bold text-sm">
                  {grade.score}
                </div>
              </td>
              <td className="py-4 px-4">
                <div className="flex items-center text-[11px] font-mono text-soc-slate">
                  <Calendar size={12} className="mr-2" />
                  {format(new Date(grade.createdAt), "yyyy-MM-dd HH:mm")}
                </div>
              </td>
              <td className="py-4 px-4">
                <div className="flex items-center text-[10px] font-mono text-soc-emerald opacity-60">
                  <ShieldCheck size={12} className="mr-1.5" />
                  ĐÃ MÃ HÓA AES
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
