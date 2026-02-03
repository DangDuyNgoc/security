'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { CyberCard } from '@/components/ui/CyberCard';
import { MatrixText } from '@/components/ui/MatrixText';
import {
  Calendar,
  Filter,
  ChevronDown,
  ChevronRight,
  AlertCircle,
  ShieldCheck,
  FileText,
  User,
  Loader
} from 'lucide-react';
import { getAuditLogs } from '@/lib/api/audit';

interface LogEntry {
  _id: string;
  action: string;
  modifyBy?: {
    fullName: string;
    email: string;
  };
  entityId?: string;
  description: string;
  ipAddress: string;
  status: 'SUCCESS' | 'FAILURE' | 'WARNING' | 'DANGER';
  metadata?: any;
  modifyDate: string;
}

export default function AuditLogs() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [filterAction, setFilterAction] = useState<string>('');

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const data = await getAuditLogs({ action: filterAction });
      setLogs(data.data);
    } catch (error) {
      console.error("Failed to fetch logs", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [filterAction]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'SUCCESS':
        return <ShieldCheck className="w-4 h-4 text-emerald-400" />;
      case 'WARNING':
        return <AlertCircle className="w-4 h-4 text-amber-400" />;
      case 'FAILURE':
      case 'DANGER':
        return <AlertCircle className="w-4 h-4 text-red-400" />;
      default:
        return <FileText className="w-4 h-4 text-soc-slate" />;
    }
  };
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'SUCCESS':
        return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
      case 'WARNING':
        return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
      case 'FAILURE':
      case 'DANGER':
        return 'text-red-400 bg-red-500/10 border-red-500/30';
      default:
        return 'text-soc-slate';
    }
  };

  return (
    <div className="p-6 space-y-6 min-h-screen bg-soc-bg text-white">
      <header className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold font-mono tracking-wider mb-2">
            <MatrixText text="NHẬT KÝ HỆ THỐNG" />
          </h1>
          <p className="text-soc-slate text-sm">
            Bản ghi không thể thay đổi của tất cả hoạt động hệ thống
          </p>
        </div>
        <div className="flex items-center space-x-2 text-xs font-mono text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded border border-emerald-500/30">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>ĐANG GHI NHẬT KÝ</span>
        </div>
      </header>

      <CyberCard className="min-h-[600px]">
        {/* Filters */}
        <div className="flex flex-wrap gap-4 mb-6 p-4 bg-white/5 rounded border border-white/10">
          <div className="flex items-center space-x-2 bg-black/20 px-3 py-2 rounded border border-white/10 cursor-pointer hover:bg-white/5">
            <Calendar className="w-4 h-4 text-soc-slate" />
            <span className="text-sm font-mono">24 Giờ qua</span>
            <ChevronDown className="w-3 h-3 text-soc-slate ml-2" />
          </div>
          <div className="flex items-center space-x-2 bg-black/20 px-3 py-2 rounded border border-white/10 cursor-pointer hover:bg-white/5">
            <User className="w-4 h-4 text-soc-slate" />
            <span className="text-sm font-mono">Tất cả người dùng</span>
            <ChevronDown className="w-3 h-3 text-soc-slate ml-2" />
          </div>
          <div className="flex items-center space-x-2 bg-black/20 px-3 py-2 rounded border border-white/10 cursor-pointer hover:bg-white/5">
            <Filter className="w-4 h-4 text-soc-slate" />
            <input
              type="text"
              placeholder="Lọc theo hành động"
              className="bg-transparent border-none text-sm font-mono focus:outline-none text-white placeholder-soc-slate"
              value={filterAction}
              onChange={(e) => setFilterAction(e.target.value)}
            />
          </div>
        </div>

        {/* Timeline Table */}
        <div className="relative">
          <div className="absolute left-6 top-0 bottom-0 w-px bg-white/10" />

          {loading ? (
            <div className="flex justify-center p-10">
              <Loader className="w-8 h-8 text-soc-blue animate-spin" />
            </div>
          ) : (
            <div className="space-y-2">
              {logs.length === 0 && (
                <div className="pl-14 text-soc-slate font-mono text-sm py-4">Không tìm thấy nhật ký.</div>
              )}
              {logs.map((log, index) =>
                <motion.div
                  key={log._id}
                  initial={{
                    opacity: 0,
                    x: -20
                  }}
                  animate={{
                    opacity: 1,
                    x: 0
                  }}
                  transition={{
                    delay: index * 0.05
                  }}
                  className="relative pl-14 group">

                  {/* Timeline Dot */}
                  <div className={`absolute left-[21px] top-6 w-2.5 h-2.5 rounded-full z-10 border-2 transition-colors ${log.status === 'DANGER' || log.status === 'FAILURE' ? 'bg-red-500 border-red-500' : 'bg-soc-bg border-soc-blue group-hover:bg-soc-blue'}`} />

                  <div
                    onClick={() =>
                      setExpandedRow(expandedRow === log._id ? null : log._id)
                    }
                    className={`bg-white/5 border border-white/10 rounded hover:bg-white/10 transition-all cursor-pointer overflow-hidden ${expandedRow === log._id ? 'border-soc-blue/50 shadow-[0_0_15px_rgba(0,212,255,0.1)]' : ''}`}>

                    <div className="p-4 flex items-center justify-between">
                      <div className="flex items-center space-x-4 flex-1">
                        <div className="font-mono text-xs text-soc-slate w-40">
                          {new Date(log.modifyDate).toLocaleString()}
                        </div>
                        <div className="flex items-center space-x-2 w-48">
                          <User className="w-3 h-3 text-soc-slate" />
                          <span className="text-sm font-medium truncate">{log.modifyBy ? log.modifyBy.fullName : 'Hệ thống'}</span>
                        </div>
                        <div className="flex-1 font-mono text-sm text-soc-blue truncate pr-4">
                          {log.action}
                        </div>
                      </div>

                      <div className="flex items-center space-x-6">
                        <div className="font-mono text-xs text-soc-slate w-32 truncate">
                          {log.ipAddress}
                        </div>
                        <div
                          className={`flex items-center space-x-2 px-2 py-1 rounded border text-xs font-mono w-28 justify-center ${getStatusColor(log.status)}`}>

                          {getStatusIcon(log.status)}
                          <span>{log.status}</span>
                        </div>
                        <ChevronRight
                          className={`w-4 h-4 text-soc-slate transition-transform ${expandedRow === log._id ? 'rotate-90' : ''}`} />

                      </div>
                    </div>

                    {/* Expanded Details */}
                    <motion.div
                      initial={false}
                      animate={{
                        height: expandedRow === log._id ? 'auto' : 0
                      }}
                      className="overflow-hidden bg-black/20">

                      <div className="p-4 border-t border-white/10 text-sm text-soc-slate font-mono">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <div className="text-xs text-white/40 mb-1">
                              CHI TIẾT
                            </div>
                            <p>{log.description}</p>
                            <p className="mt-2 text-xs text-white/30">ID: {log.entityId}</p>
                          </div>
                          <div>
                            <div className="text-xs text-white/40 mb-1">
                              METADATA
                            </div>
                            <pre className="text-xs bg-black/40 p-2 rounded overflow-auto max-h-40">
                              {JSON.stringify(log.metadata, null, 2)}
                            </pre>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  </div>
                </motion.div>
              )}
            </div>
          )}
        </div>
      </CyberCard>
    </div>);
}

