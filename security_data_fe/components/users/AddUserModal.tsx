import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CyberCard } from "@/components/ui/CyberCard";
import { CreateUserInput } from "@/lib/types";

interface AddUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (data: CreateUserInput & { password?: string }) => Promise<void>;
}

export function AddUserModal({ isOpen, onClose, onCreate }: AddUserModalProps) {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    roles: ["teacher"] as (
      | "admin"
      | "principal"
      | "teacher"
      | "student"
      | "department"
      | "unit"
      | "division"
    )[],
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await onCreate(formData);
      setFormData({
        fullName: "",
        email: "",
        phone: "",
        password: "",
        roles: ["teacher"],
      });
    } catch (err) {
      console.log(err);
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
            <CyberCard title="THÊM NGƯỜI DÙNG MỚI" variant="default">
              <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                <div>
                  <label className="block text-xs font-mono text-soc-slate mb-1">
                    HỌ VÀ TÊN
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={(e) =>
                      setFormData({ ...formData, fullName: e.target.value })
                    }
                    className="w-full bg-black/20 border border-white/10 rounded px-3 py-2 text-white focus:border-soc-blue/50 focus:outline-none transition-colors"
                    placeholder="Nhập họ và tên"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-soc-slate mb-1">
                    ĐỊA CHỈ EMAIL
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className="w-full bg-black/20 border border-white/10 rounded px-3 py-2 text-white focus:border-soc-blue/50 focus:outline-none transition-colors"
                    placeholder="user@school.edu"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-soc-slate mb-1">
                    SỐ ĐIỆN THOẠI
                  </label>
                  <input
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    className="w-full bg-black/20 border border-white/10 rounded px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-soc-slate mb-1">
                    MẬT KHẨU
                  </label>
                  <input
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                    type="password"
                    required
                    className="w-full bg-black/20 border border-white/10 rounded px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-soc-slate mb-1">
                    PHÂN QUYỀN VAI TRÒ
                  </label>
                  <select
                    value={formData.roles[0]}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        roles: [
                          e.target.value as
                            | "admin"
                            | "principal"
                            | "teacher"
                            | "student"
                            | "department"
                            | "unit"
                            | "division",
                        ],
                      })
                    }
                    className="w-full bg-black/20 border border-white/10 rounded px-3 py-2 text-white focus:border-soc-blue/50 focus:outline-none transition-colors"
                  >
                    <option value="teacher">Teacher</option>
                    <option value="principal">Principal</option>
                    <option value="admin">Administrator</option>
                    <option value="student">Student</option>
                    <option value="department">Khoa</option>
                    <option value="division">Phòng</option>
                    <option value="unit">Đơn vị</option>
                  </select>
                </div>
                <div className="flex space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 px-4 py-2 border border-white/10 rounded text-soc-slate hover:bg-white/5 hover:text-white transition-colors font-mono text-sm"
                  >
                    HỦY
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-soc-blue/10 border border-soc-blue/50 rounded text-soc-blue hover:bg-soc-blue/20 transition-colors font-mono text-sm font-bold"
                  >
                    TẠO NGƯỜI DÙNG
                  </button>
                </div>
              </form>
            </CyberCard>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
