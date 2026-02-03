import { motion, AnimatePresence } from "framer-motion";

interface UserToastProps {
  toast: {
    message: string;
    type: "success" | "error";
  } | null;
}

export function UserToast({ toast }: UserToastProps) {
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 50 }}
          className={`fixed bottom-8 right-8 z-[100] px-6 py-3 font-mono text-sm border shadow-glow-blue/20 backdrop-blur-md
            ${
              toast.type === "error"
                ? "bg-red-500/10 border-red-500/50 text-red-500 shadow-glow-red/20"
                : "bg-soc-blue/10 border-soc-blue/50 text-soc-blue shadow-glow-blue/20"
            }`}
        >
          <div className="flex items-center space-x-3">
            <div
              className={`w-2 h-2 rounded-full animate-pulse ${toast.type === "error" ? "bg-red-500" : "bg-soc-blue"}`}
            />
            <span>{toast.message}</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
