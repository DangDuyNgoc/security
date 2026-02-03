"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Send, ShieldCheck, Lock } from "lucide-react";
import { MatrixText } from "@/components/ui/MatrixText";
import { CyberButton } from "@/components/ui/CyberButton";
import { DocumentTable } from "@/components/documents/DocumentTable";
import { SendDocumentModal } from "@/components/documents/SendDocumentModal";
import { useDocuments } from "@/lib/hooks/useDocuments";
import { useUsers } from "@/lib/hooks/useUsers";
import { useAuth } from "@/context/AuthContext";
import { DecryptionModal } from "@/components/modals/DecryptionModal";
import { UserToast } from "../users/UserToast";

export default function DocumentsPage() {
  const [isSendModalOpen, setIsSendModalOpen] = useState(false);
  const { user } = useAuth();
  const {
    documents,
    loading,
    sendDocument,
    handleDecryptAndDownload,
    initiateDownload,
    isDecryptionModalOpen,
    setDecryptionModalOpen,
    selectedDoc,
    customToast,
  } = useDocuments();
  const { users } = useUsers();

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 mb-1">
            <ShieldCheck className="text-soc-blue" size={20} />
            <MatrixText
              text="TRAO ĐỔI TÀI LIỆU BẢO MẬT"
              className="text-xl font-mono font-bold tracking-wider text-white"
            />
          </div>
          <p className="text-soc-slate font-mono text-xs uppercase opacity-70">
            HỆ THỐNG TRUYỀN TỆP MÃ HÓA ĐẦU CUỐI
          </p>
        </div>

        <CyberButton onClick={() => setIsSendModalOpen(true)}>
          <div className="flex items-center space-x-2">
            <Send size={18} />
            <span>GỬI TÀI LIỆU</span>
          </div>
        </CyberButton>
      </div>

      {/* Documents Table */}
      <div className="bg-soc-card/20 border border-soc-border rounded-xl p-6 min-h-[400px]">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-mono text-xs font-bold text-soc-blue uppercase">
            Kho tài liệu
          </h3>
          <div className="text-[10px] font-mono text-soc-slate opacity-60">
            TỔNG SỐ BẢN GHI: {documents.length}
          </div>
        </div>
        <DocumentTable
          documents={documents}
          onDownload={initiateDownload}
          loading={loading}
          currentUserId={user?.id}
        />
      </div>

      {/* Send Document Modal */}
      <SendDocumentModal
        isOpen={isSendModalOpen}
        onClose={() => setIsSendModalOpen(false)}
        onSend={sendDocument}
        users={users}
      />

      {/* Decryption Modal */}
      <DecryptionModal
        isOpen={isDecryptionModalOpen}
        onClose={() => setDecryptionModalOpen(false)}
        onConfirm={handleDecryptAndDownload}
        filename={selectedDoc?.filename || ""}
        loading={loading}
      />

      <UserToast toast={customToast} />
    </div>
  );
}
