/* eslint-disable react-hooks/set-state-in-effect */
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CyberCard } from "@/components/ui/CyberCard";
import { User } from "@/lib/types";

interface EditUserModalProps {
  user: User | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: (id: string, data: Partial<User>) => Promise<void>;
}

export function EditUserModal({
  user,
  isOpen,
  onClose,
  onUpdate,
}: EditUserModalProps) {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    roles: ["teacher"] as ("admin" 
      | "principal" 
      | "teacher" 
      | "student" 
      | "department" 
      | "unit" 
      | "division")[],
  });

  useEffect(() => {
    if (user) {
      setFormData({
        fullName: user.fullName || "",
        email: user.email || "",
        phone: user.phone || "",
        roles: user.roles,
      });
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?._id) return;
    try {
      await onUpdate(user._id, formData);
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && user && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-md"
          >
            <CyberCard title="CẬP NHẬT NGƯỜI DÙNG">
              <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                <div>
                  <label className="block text-xs font-mono text-soc-slate mb-1">
                    HỌ VÀ TÊN
                  </label>
                  <input
                    value={formData.fullName}
                    onChange={(e) =>
                      setFormData({ ...formData, fullName: e.target.value })
                    }
                    required
                    className="w-full bg-black/20 border border-white/10 rounded px-3 py-2 text-white focus:border-soc-blue/50 focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-soc-slate mb-1">
                    EMAIL
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    required
                    className="w-full bg-black/20 border border-white/10 rounded px-3 py-2 text-white focus:border-soc-blue/50 focus:outline-none transition-colors"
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
                    className="w-full bg-black/20 border border-white/10 rounded px-3 py-2 text-white focus:border-soc-blue/50 focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-soc-slate mb-1">
                    VAI TRÒ
                  </label>
                  <select
                    value={formData.roles[0]}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        roles: [
                          e.target.value as "admin" | "principal" | "teacher" | "student",
                        ],
                      })
                    }
                    className="w-full bg-black/20 border border-white/10 rounded px-3 py-2 text-white focus:border-soc-blue/50 focus:outline-none transition-colors"
                  >
                    <option value="teacher">Giáo viên</option>
                    <option value="principal">Hiệu trưởng</option>
                    <option value="admin">Quản trị viên</option>
                    <option value="student">Học sinh</option>
                    <option value="department">Khoa</option>
                    <option value="division">Phòng</option>
                    <option value="unit">Đơn vị</option>
                  </select>
                </div>
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 border border-white/10 rounded py-2 text-soc-slate hover:bg-white/5 transition-colors font-mono text-sm"
                  >
                    HỦY
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-soc-blue/10 border border-soc-blue/50 rounded py-2 text-soc-blue hover:bg-soc-blue/20 transition-colors font-mono text-sm font-bold"
                  >
                    CẬP NHẬT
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
