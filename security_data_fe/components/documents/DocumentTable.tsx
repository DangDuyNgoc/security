"use client";

import React from "react";
import { Document } from "@/lib/types";
import { Download, FileText, Lock, User, Calendar } from "lucide-react";
import { motion } from "framer-motion";

interface DocumentTableProps {
  documents: Document[];
  onDownload: (docId: string, filename: string) => void;
  loading: boolean;
  currentUserId?: string;
}

export function DocumentTable({
  documents,
  onDownload,
  loading,
  currentUserId,
}: DocumentTableProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-soc-blue"></div>
      </div>
    );
  }

  if (documents.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-soc-slate">
        <FileText size={48} className="mb-4 opacity-30" />
        <p className="font-mono text-sm uppercase">Không tìm thấy tài liệu nào</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-soc-border">
            <th className="text-left py-3 px-4 font-mono text-[10px] uppercase tracking-widest text-soc-slate">
              <div className="flex items-center">
                <FileText size={12} className="mr-2" />
                Tài liệu
              </div>
            </th>
            <th className="text-left py-3 px-4 font-mono text-[10px] uppercase tracking-widest text-soc-slate">
              <div className="flex items-center">
                <User size={12} className="mr-2" />
                Người gửi/nhận
              </div>
            </th>
            <th className="text-left py-3 px-4 font-mono text-[10px] uppercase tracking-widest text-soc-slate">
              <div className="flex items-center">
                <Calendar size={12} className="mr-2" />
                Ngày tạo
              </div>
            </th>
            <th className="text-left py-3 px-4 font-mono text-[10px] uppercase tracking-widest text-soc-slate">
              Thao tác
            </th>
          </tr>
        </thead>
        <tbody>
          {documents.map((doc, index) => {
            const isSender = doc.senderId._id === currentUserId;
            const otherUser = isSender ? doc.recipientId : doc.senderId;

            return (
              <motion.tr
                key={doc._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="border-b border-soc-border/30 hover:bg-soc-card/20 transition-colors"
              >
                <td className="py-3 px-4">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-soc-blue/10 rounded border border-soc-blue/30">
                      <Lock size={16} className="text-soc-blue" />
                    </div>
                    <div>
                      <p className="font-mono text-sm text-white">
                        {doc.title}
                      </p>
                      <p className="font-mono text-[10px] text-soc-slate">
                        {doc.filename} • {(doc.fileSize / 1024).toFixed(2)} KB
                      </p>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-4">
                  <div>
                    <p className="font-mono text-xs text-white">
                      {isSender ? "Đến: " : "Từ: "}
                      {otherUser.fullName}
                    </p>
                    <p className="font-mono text-[10px] text-soc-slate">
                      {otherUser.email}
                    </p>
                  </div>
                </td>
                <td className="py-3 px-4">
                  <p className="font-mono text-xs text-soc-slate">
                    {new Date(doc.createdAt).toLocaleDateString()}
                  </p>
                </td>
                <td className="py-3 px-4">
                  <button
                    onClick={() => onDownload(doc._id, doc.filename)}
                    className="flex items-center space-x-2 px-3 py-1.5 bg-soc-blue/10 border border-soc-blue/30 rounded hover:bg-soc-blue/20 transition-colors group"
                  >
                    <Download
                      size={14}
                      className="text-soc-blue group-hover:text-white transition-colors"
                    />
                    <span className="font-mono text-[10px] uppercase text-soc-blue group-hover:text-white transition-colors">
                      Giải mã
                    </span>
                  </button>
                </td>
              </motion.tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
