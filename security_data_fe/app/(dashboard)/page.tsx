'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Terminal } from 'lucide-react';
export default function Dashboard() {
  return (
    <div className="min-h-screen bg-soc-bg p-4 md:p-6 text-white font-sans selection:bg-soc-blue selection:text-black">
      <motion.header
        initial={{
          y: -20,
          opacity: 0
        }}
        animate={{
          y: 0,
          opacity: 1
        }}
        className="flex items-center justify-between mb-6 border-b border-white/10 pb-4">

        <div className="flex items-center space-x-3">
          <div className="p-2 bg-soc-blue/10 rounded border border-soc-blue/30">
            <Terminal className="w-6 h-6 text-soc-blue" />
          </div>
          <div>
            <h1 className="text-2xl font-bold font-mono tracking-wider text-white">
              SEC<span className="text-soc-blue">OPS</span> CENTER
            </h1>
            <div className="flex items-center space-x-2 text-xs font-mono text-soc-slate">
              <span className="w-2 h-2 rounded-full bg-soc-emerald animate-pulse" />
              <span>HỆ THỐNG TRỰC TUYẾN</span>
              <span className="text-white/20">|</span>
              <span>v2.4.0-RC</span>
            </div>
          </div>
        </div>
        <div className="font-mono text-right hidden md:block">
          <div className="text-xl font-bold text-soc-blue">
            {new Date().toLocaleTimeString('en-US', {
              hour12: false
            }).replace('AM', 'SA').replace('PM', 'CH')}
          </div>
          <div className="text-xs text-soc-slate">
            {new Date().
              toLocaleDateString('en-US', {
                weekday: 'short',
                year: 'numeric',
                month: 'short',
                day: 'numeric'
              }).
              toUpperCase()}
          </div>
        </div>
      </motion.header>

      <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-4 gap-4 md:gap-6 max-w-[1600px] mx-auto">
        <div className="col-span-1 md:col-span-4">
          <SecurityMetrics />
        </div>

        <div className="col-span-1 md:col-span-1 space-y-4 md:space-y-6 flex flex-col">
          <div className="flex-1">
            <SystemStatus />
          </div>
          <div className="flex-[2]">
            <EncryptionStatus />
          </div>
        </div>

        <div className="col-span-1 md:col-span-2 space-y-4 md:space-y-6 flex flex-col">
          <div className="h-[300px]">
            <NetworkActivity />
          </div>
          <div className="flex-1 min-h-[300px]">
            <ThreatMonitor />
          </div>
        </div>

        <div className="col-span-1 md:col-span-1 space-y-4 md:space-y-6 flex flex-col">
          <div className="h-[250px]">
            <AlertPanel />
          </div>
          <div className="flex-1">
            <FileScanner />
          </div>
        </div>
      </div>

      <motion.div
        initial={{
          opacity: 0
        }}
        animate={{
          opacity: 1
        }}
        transition={{
          delay: 1
        }}
        className="fixed bottom-0 left-0 w-full bg-soc-card border-t border-white/10 px-4 py-1 flex justify-between items-center text-[10px] font-mono text-soc-slate z-50">

        <div className="flex space-x-4">
          <span>ĐỘ TRỄ: 12ms</span>
          <span>THỜI GIAN HOẠT ĐỘNG: 42d 14h 22m</span>
        </div>
        <div>ĐÃ THIẾT LẬP KẾT NỐI MÃ HÓA</div>
      </motion.div>
    </div>);
}
