"use client";

import React from "react";
import { motion } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import { GlitchText } from "@/components/ui/GlitchText";
import Image from "next/image";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-6 relative overflow-hidden bg-soc-bg">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-20">
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-soc-blue/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-soc-amber/5 blur-[100px] rounded-full" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8 }}
        className="z-10 w-full max-w-md flex flex-col items-center"
      >
        <div className="flex items-center space-x-3 mb-8">
          <div className="p-3 bg-soc-blue/10 border shadow-glow-blue rounded-lg">
            <Image
              src="/images/images.jpg"
              alt="Logo"
              width={32}
              height={32}
              className="object-contain"
            />
          </div>
          <div className="flex flex-col">
            <span className="text-2xl font-mono font-bold tracking-[0.2em] text-white">
              Hệ Thống Phần Mềm Mã Hóa
            </span>
            <div className="h-[2px] w-full bg-soc-blue/30" />
            <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-soc-blue/60 mt-1">
              dữ liệu trường SQTT
            </span>
          </div>
        </div>

        {children}

        <div className="mt-8">
          <GlitchText
            text="ĐANG THIẾT LẬP KẾT NỐI BẢO MẬT..."
            className="text-[10px] font-mono text-soc-blue/40 tracking-widest uppercase"
          />
        </div>
      </motion.div>

      {/* Corner scan FX */}
      <div className="absolute top-0 left-0 w-32 h-32 border-t border-l border-soc-blue/20 pointer-events-none m-8" />
      <div className="absolute bottom-0 right-0 w-32 h-32 border-b border-r border-soc-blue/20 pointer-events-none m-8" />
    </div>
  );
}
