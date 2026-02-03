"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CyberCard } from "@/components/ui/CyberCard";
import { CyberInput } from "@/components/ui/CyberInput";
import { CyberButton } from "@/components/ui/CyberButton";
import { User, Search, BookOpen, Hash } from "lucide-react";
import { User as UserType } from "@/lib/types";

interface AddGradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (data: {
    studentId: string;
    subject: string;
    score: string;
  }) => Promise<void>;
  students: UserType[];
}

export function AddGradeModal({
  isOpen,
  onClose,
  onAdd,
  students,
}: AddGradeModalProps) {
  const [studentSearch, setStudentSearch] = useState("");
  const [selectedStudent, setSelectedStudent] = useState<UserType | null>(null);
  const [subject, setSubject] = useState("");
  const [score, setScore] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const filteredStudents = students.filter(
    (s) =>
      s.roles.includes("student") &&
      (s.fullName.toLowerCase().includes(studentSearch.toLowerCase()) ||
        s.email.toLowerCase().includes(studentSearch.toLowerCase())),
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent || !subject || !score) return;

    try {
      setSubmitting(true);
      await onAdd({
        studentId: selectedStudent._id,
        subject,
        score,
      });
      onClose();
      setSelectedStudent(null);
      setSubject("");
      setScore("");
    } catch (err) {
      // Handled by hook
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-md"
          >
            <CyberCard title="TRẠM NHẬP ĐIỂM">
              <form onSubmit={handleSubmit} className="space-y-4 mt-2">
                {/* Student Selection */}
                <div className="space-y-1.5">
                  <label className="font-mono text-[10px] uppercase tracking-widest text-soc-slate ml-1">
                    HỌC SINH ĐÍCH
                  </label>
                  {selectedStudent ? (
                    <div className="flex items-center justify-between p-3 bg-soc-blue/10 border border-soc-blue/50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-soc-blue/20 rounded-full">
                          <User size={16} className="text-soc-blue" />
                        </div>
                        <div>
                          <p className="font-mono text-sm text-white">
                            {selectedStudent.fullName}
                          </p>
                          <p className="font-mono text-[9px] text-soc-blue uppercase">
                            {selectedStudent.email}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedStudent(null)}
                        className="text-soc-slate hover:text-white transition-colors"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <div className="relative">
                      <div className="absolute left-3 top-1/2 -translate-y-1/2 text-soc-slate">
                        <Search size={16} />
                      </div>
                      <input
                        className="w-full bg-soc-card/30 border border-soc-border pl-10 pr-4 py-2 font-mono text-sm text-white focus:outline-none focus:border-soc-blue transition-all"
                        placeholder="TÌM KIẾM THEO TÊN HOẶC EMAIL..."
                        value={studentSearch}
                        onChange={(e) => setStudentSearch(e.target.value)}
                      />
                      {studentSearch && (
                        <div className="absolute z-20 w-full mt-1 bg-soc-bg border border-soc-border rounded shadow-2xl max-h-40 overflow-y-auto">
                          {filteredStudents.map((s) => (
                            <button
                              key={s._id}
                              type="button"
                              className="w-full text-left p-2 hover:bg-soc-blue/10 font-mono text-xs text-soc-slate hover:text-white border-b border-white/5 last:border-0"
                              onClick={() => {
                                setSelectedStudent(s);
                                setStudentSearch("");
                              }}
                            >
                              {s.fullName} ({s.email})
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <CyberInput
                  label="Môn học / Kỳ thi"
                  icon={BookOpen}
                  placeholder="VD: Mật mã học nâng cao"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  required
                />

                <CyberInput
                  label="Điểm số"
                  icon={Hash}
                  placeholder="Nhập điểm (0-100)"
                  value={score}
                  onChange={(e) => setScore(e.target.value)}
                  required
                />

                <div className="flex space-x-3 pt-4">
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
                    variant="primary"
                    className="flex-1"
                    isLoading={submitting}
                    disabled={!selectedStudent}
                  >
                    GHI ĐIỂM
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

import { X } from "lucide-react";
