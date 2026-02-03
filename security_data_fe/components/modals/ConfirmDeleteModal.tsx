import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, X } from "lucide-react";
import { CyberCard } from "@/components/ui/CyberCard";

interface ConfirmDeleteModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
  itemName?: string;
}

export function ConfirmDeleteModal({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
  loading = false,
  itemName,
}: ConfirmDeleteModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <motion.div
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-sm"
          >
            <CyberCard title={title} variant="alert">
              <div className="space-y-4 mt-4">
                {/* Warning Icon */}
                <div className="flex justify-center">
                  <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
                    <AlertTriangle className="w-8 h-8 text-red-500" />
                  </div>
                </div>

                {/* Message */}
                <div className="text-center space-y-2">
                  <p className="font-mono text-sm text-soc-slate">{message}</p>
                  {itemName && (
                    <p className="font-mono text-sm text-white font-bold">
                      &quot;{itemName}&quot;
                    </p>
                  )}
                </div>

                {/* Warning Text */}
                <div className="p-3 bg-red-500/5 border border-red-500/20 rounded text-[10px] font-mono text-red-300">
                  Hành động này không thể hoàn tác. Vui lòng xác nhận bạn muốn tiếp tục.
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={onCancel}
                    disabled={loading}
                    className="flex-1 px-4 py-2 border border-soc-border rounded font-mono text-sm uppercase text-soc-slate hover:bg-white/5 disabled:opacity-50 transition-colors"
                  >
                    Hủy
                  </button>
                  <button
                    onClick={onConfirm}
                    disabled={loading}
                    className="flex-1 px-4 py-2 bg-red-500/10 border border-red-500/30 rounded font-mono text-sm uppercase text-red-400 hover:bg-red-500/20 hover:border-red-500/50 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <div className="w-3 h-3 border-t border-red-400 rounded-full animate-spin" />
                        Đang xóa...
                      </>
                    ) : (
                      <>
                        <X className="w-4 h-4" />
                        Xóa
                      </>
                    )}
                  </button>
                </div>
              </div>
            </CyberCard>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
