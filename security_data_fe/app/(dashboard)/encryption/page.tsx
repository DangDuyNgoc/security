'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CyberCard } from '@/components/ui/CyberCard';
import { MatrixText } from '@/components/ui/MatrixText';
import {
  Upload,
  File as FileIcon,
  Folder,
  Files,
  Lock,
  Unlock,
  CheckCircle,
  FileText,
  Copy,
  Download,
  Trash2
} from 'lucide-react';
import { encryptionService } from '@/lib/api/encryption'; // Import real service

declare module 'react' {
  interface InputHTMLAttributes<T> extends HTMLAttributes<T> {
    webkitdirectory?: string | boolean;
    directory?: string | boolean;
  }
}

// Augment DataTransferItem for File System Access API
interface DataTransferItem {
  webkitGetAsEntry(): any;
}

// ... existing code ...

type Tab = 'file' | 'decrypt' | 'text';

export default function EncryptionPage() {
  const [activeTab, setActiveTab] = useState<Tab>('file');

  return (
    <div className="p-6 space-y-6 min-h-screen bg-soc-bg text-white">
      <header className="mb-8">
        <h1 className="text-2xl font-bold font-mono tracking-wider mb-2">
          <MatrixText text="MÔ ĐUN MÃ HÓA CỐT LÕI" />
        </h1>
        <p className="text-soc-slate text-sm">
          Mã hóa AES-256-GCM nâng cao cho Tệp và Văn bản
        </p>
      </header>

      {/* Tabs Navigation */}
      <div className="flex space-x-4 border-b border-white/10 pb-4">
        <TabButton id="file" icon={FileIcon} label="Mã hóa Tệp" active={activeTab} onClick={setActiveTab} />
        <TabButton id="decrypt" icon={Unlock} label="Giải mã Tệp" active={activeTab} onClick={setActiveTab} />
        <TabButton id="text" icon={FileText} label="Mã hóa Văn bản" active={activeTab} onClick={setActiveTab} />
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        <AnimatePresence mode="wait">
          {activeTab === 'file' && <FileEncryptionTab key="file" />}
          {activeTab === 'decrypt' && <FileDecryptionTab key="decrypt" />}
          {activeTab === 'text' && <TextEncryptionTab key="text" />}
        </AnimatePresence>
      </div>
    </div>
  );
}

// --- Components ---

const TabButton = ({ id, icon: Icon, label, active, onClick }: any) => (
  <button
    onClick={() => onClick(id)}
    className={`flex items-center px-4 py-2 rounded font-mono transition-all ${active === id
      ? 'bg-soc-blue/10 text-soc-blue border border-soc-blue shadow-[0_0_10px_rgba(0,212,255,0.2)]'
      : 'text-soc-slate hover:text-white hover:bg-white/5'
      }`}
  >
    <Icon className="w-4 h-4 mr-2" />
    {label}
  </button>
);

// --- 1. File Encryption Tab ---
function FileEncryptionTab() {
  const [files, setFiles] = useState<File[]>([]);
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      // Append files instead of replacing
      setFiles(prev => [...prev, ...Array.from(e.target.files!)]);
    }
  };

  const removeFile = (indexToRemove: number) => {
    setFiles(files.filter((_, index) => index !== indexToRemove));
  };

  const clearAllFiles = () => {
    setFiles([]);
  };

  const [isDragging, setIsDragging] = useState(false);

  // --- Drag & Drop Utilities ---

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const items = e.dataTransfer.items;
    if (!items) return;

    const collectedFiles: File[] = [];
    const queue = [];

    // 1. Enqueue all root items
    for (let i = 0; i < items.length; i++) {
      // @ts-ignore
      const item = items[i].webkitGetAsEntry();
      if (item) {
        queue.push(traverseFileTree(item));
      }
    }

    // 2. Wait for all traversals
    const results = await Promise.all(queue);

    // 3. Flatten results
    results.forEach(fileList => {
      collectedFiles.push(...fileList);
    });

    if (collectedFiles.length > 0) {
      setFiles(prev => [...prev, ...collectedFiles]);
    }
  };

  // Rewrite of traverse logic to store path
  const traverseFileTree = (item: any, path = ""): Promise<File[]> => {
    return new Promise((resolve) => {
      if (item.isFile) {
        item.file((file: File) => {
          // Manually define webkitRelativePath for Folder structure preservation during upload
          // path contains trailing slash if it's nested
          const relativePath = path + file.name;
          Object.defineProperty(file, 'webkitRelativePath', {
            value: relativePath
          });
          resolve([file]);
        });
      } else if (item.isDirectory) {
        const dirReader = item.createReader();
        const entries: any[] = [];

        const readEntries = () => {
          dirReader.readEntries(async (result: any[]) => {
            if (result.length === 0) {
              // Done reading directory
              const promises = entries.map(entry => traverseFileTree(entry, path + item.name + "/"));
              const filesFromSubdirs = await Promise.all(promises);
              resolve(filesFromSubdirs.flat());
            } else {
              entries.push(...result);
              readEntries(); // Continue reading (readEntries returns batches)
            }
          });
        };
        readEntries();
      } else {
        resolve([]);
      }
    });
  };

  const handleEncrypt = async () => {
    if (!password || files.length === 0) return;
    setLoading(true);
    try {
      let res;
      // Use batch encryption if any file implies a directory structure (contains slashes) or multiple files are selected
      // Actually, standardizing on logic: Single file with no path -> encryptFile. Everything else -> encryptBatch
      const hasFolderStructure = files.some(f => f.webkitRelativePath && f.webkitRelativePath.includes('/'));

      if (files.length === 1 && !hasFolderStructure) {
        res = await encryptionService.encryptFile(files[0], password);
      } else {
        res = await encryptionService.encryptBatch(files, password);
      }
      setResult(res.data);
    } catch (error: any) {
      alert('Mã hóa thất bại: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <CyberCard title="TẢI TỆP LÊN">
        <div
          className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors flex flex-col justify-center items-center ${isDragging ? 'border-soc-blue bg-soc-blue/5' : 'border-white/10 hover:border-soc-blue/50'
            }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <Upload className={`w-12 h-12 mb-4 ${isDragging ? 'text-soc-blue' : 'text-soc-slate'}`} />

          <p className="text-lg font-bold text-white mb-1">
            {isDragging ? "Thả tệp vào đây..." : "Kéo & Thả Tệp hoặc Thư mục"}
          </p>
          <p className="text-soc-slate text-xs mb-6">
            Hỗ trợ: Tệp đơn lẻ, Thư mục con
          </p>

          <div className="flex space-x-2">
            <label className="cursor-pointer px-4 py-2 bg-soc-blue text-black font-bold font-mono text-xs rounded hover:bg-soc-blue/90 transition-all flex items-center">
              <FileIcon className="w-3 h-3 mr-2" />
              THÊM TỆP
              <input
                type="file"
                multiple
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            <label className="cursor-pointer px-4 py-2 bg-white/10 text-white font-bold font-mono text-xs rounded hover:bg-white/20 transition-all flex items-center">
              <Folder className="w-3 h-3 mr-2" />
              THÊM THƯ MỤC
              <input
                type="file"
                {...{ webkitdirectory: "", directory: "" }}
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Selected Files List */}
        {files.length > 0 && (
          <div className="mt-6">
            <div className="flex justify-between items-center mb-2">
              <h4 className="text-xs font-mono text-soc-slate uppercase">Tệp đã chọn ({files.length})</h4>
              <button
                onClick={clearAllFiles}
                className="text-xs text-red-400 hover:text-red-300 font-mono"
              >
                XÓA TẤT CẢ
              </button>
            </div>
            <div className="bg-black/20 rounded border border-white/5 max-h-[200px] overflow-y-auto custom-scrollbar">
              {files.map((file, index) => (
                <div key={index} className="flex items-center justify-between p-2 border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors group">
                  <div className="flex items-center space-x-3 overflow-hidden">
                    <div className="text-soc-blue">
                      {file.webkitRelativePath?.includes('/') ? <Folder className="w-4 h-4" /> : <FileIcon className="w-4 h-4" />}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-sm text-white truncate font-mono">
                        {file.webkitRelativePath || file.name}
                      </span>
                      <span className="text-xs text-soc-slate">
                        {(file.size / 1024).toFixed(1)} KB
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => removeFile(index)}
                    className="p-1 text-soc-slate hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Xóa tệp"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-4">
          <label className="block text-xs font-mono text-soc-slate mb-1">MẬT KHẨU MÃ HÓA</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-black/20 border border-white/10 rounded px-3 py-2 text-white focus:border-soc-blue focus:outline-none"
            placeholder="Nhập mật khẩu bảo mật"
            autoComplete="new-password"
          />
        </div>

        <button
          onClick={handleEncrypt}
          disabled={loading || !password || files.length === 0}
          className="mt-6 w-full py-3 bg-soc-blue text-black font-bold font-mono rounded hover:bg-soc-blue/90 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center"
        >
          {loading ? <div className="animate-spin w-5 h-5 border-2 border-black border-t-transparent rounded-full" /> : <><Lock className="w-4 h-4 mr-2" /> MÃ HÓA NGAY</>}
        </button>
      </CyberCard>

      {result && (
        <CyberCard title="KẾT QUẢ" className="border-emerald-500/30">
          <div className="text-center p-6">
            <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">Mã hóa thành công</h3>
            <div className="bg-black/30 p-4 rounded text-left space-y-2 mb-4 font-mono text-xs">
              <div className="flex items-center justify-between group">
                <p><span className="text-soc-slate">ID:</span> <span className="text-emerald-400">{result._id}</span></p>
                <button
                  onClick={() => navigator.clipboard.writeText(result._id)}
                  className="p-1 text-soc-slate hover:text-white"
                  title="Sao chép ID"
                >
                  <Copy className="w-3 h-3" />
                </button>
              </div>
              <p><span className="text-soc-slate">File:</span> {result.filename}</p>
              <p><span className="text-soc-slate">Path:</span> <span className="break-all">{result.encryptedPath}</span></p>
            </div>
          </div>
        </CyberCard>
      )}
    </div>
  );
}

// --- 2. File Decryption Tab ---
function FileDecryptionTab() {
  const [fileId, setFileId] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleDecrypt = async () => {
    if (!fileId || !password) return;
    setLoading(true);
    try {
      const response = await encryptionService.decryptFile(fileId, password);

      // Extract filename from Content-Disposition header if available
      let filename = `decrypted-${fileId}`;
      const disposition = response.headers?.['content-disposition'];
      if (disposition && disposition.indexOf('attachment') !== -1) {
        const filenameRegex = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/;
        const matches = filenameRegex.exec(disposition);
        if (matches != null && matches[1]) {
          filename = matches[1].replace(/['"]/g, '');
        }
      }

      // Create download link
      const url = window.URL.createObjectURL(response.data); // Axios blob is in data
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error: any) {
      alert('Giải mã thất bại. Vui lòng kiểm tra ID hoặc Mật khẩu.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto">
      <CyberCard title="GIẢI MÃ TỆP">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-mono text-soc-slate mb-1">ID TỆP (Từ Cơ sở dữ liệu/Kết quả)</label>
            <input
              type="text"
              value={fileId}
              onChange={(e) => setFileId(e.target.value)}
              className="w-full bg-black/20 border border-white/10 rounded px-3 py-2 text-white focus:border-soc-blue focus:outline-none"
              placeholder="Dán ID Tài liệu vào đây..."
              autoComplete="off"
            />
          </div>
          <div>
            <label className="block text-xs font-mono text-soc-slate mb-1">MẬT KHẨU</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-black/20 border border-white/10 rounded px-3 py-2 text-white focus:border-soc-blue focus:outline-none"
              autoComplete="new-password"
            />
          </div>
          <button
            onClick={handleDecrypt}
            disabled={loading || !fileId || !password}
            className="w-full py-3 bg-emerald-500 text-black font-bold font-mono rounded hover:bg-emerald-400 disabled:opacity-50 flex justify-center items-center"
          >
            {loading ? 'ĐANG GIẢI MÃ...' : <><Unlock className="w-4 h-4 mr-2" /> GIẢI MÃ & TẢI XUỐNG</>}
          </button>
        </div>
      </CyberCard>
    </div>
  );
}

// --- 3. Text Encryption Tab ---
function TextEncryptionTab() {
  const [input, setInput] = useState('');
  const [password, setPassword] = useState('');
  const [output, setOutput] = useState('');
  const [mode, setMode] = useState<'encrypt' | 'decrypt'>('encrypt');

  const handleProcess = async () => {
    if (!input || !password) return;
    try {
      if (mode === 'encrypt') {
        const res = await encryptionService.encryptText(input, password);
        // Combine for easy copy: encrypted::salt::iv::authTag
        const combined = JSON.stringify(res.result);
        setOutput(combined);
      } else {
        // Parse JSON input for decrypt
        try {
          const data = JSON.parse(input);
          const res = await encryptionService.decryptText({ ...data, password });
          setOutput(res.decrypted);
        } catch (e) {
          alert("Định dạng JSON không hợp lệ cho dữ liệu giải mã");
        }
      }
    } catch (error: any) {
      alert('Thao tác thất bại: ' + error.message);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <CyberCard title="ĐẦU VÀO">
        <div className="flex space-x-2 mb-4">
          <button onClick={() => setMode('encrypt')} className={`flex-1 py-1 text-xs font-mono rounded ${mode === 'encrypt' ? 'bg-soc-blue text-black' : 'bg-white/5 text-slate-400'}`}>CHẾ ĐỘ MÃ HÓA</button>
          <button onClick={() => setMode('decrypt')} className={`flex-1 py-1 text-xs font-mono rounded ${mode === 'decrypt' ? 'bg-emerald-500 text-black' : 'bg-white/5 text-slate-400'}`}>CHẾ ĐỘ GIẢI MÃ</button>
        </div>

        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="w-full h-32 bg-black/20 border border-white/10 rounded p-3 text-sm font-mono text-white focus:border-soc-blue focus:outline-none resize-none"
          placeholder={mode === 'encrypt' ? "Nhập văn bản thuần túy để mã hóa..." : "Dán kết quả JSON để giải mã..."}
        />

        <div className="mt-4">
          <label className="block text-xs font-mono text-soc-slate mb-1">MẬT KHẨU</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-black/20 border border-white/10 rounded px-3 py-2 text-white focus:border-soc-blue focus:outline-none"
            autoComplete="new-password"
          />
        </div>

        <button
          onClick={handleProcess}
          className={`mt-6 w-full py-3 font-bold font-mono rounded text-black ${mode === 'encrypt' ? 'bg-soc-blue hover:bg-soc-blue/90' : 'bg-emerald-500 hover:bg-emerald-400'}`}
        >
          {mode === 'encrypt' ? 'MÃ HÓA VĂN BẢN' : 'GIẢI MÃ VĂN BẢN'}
        </button>
      </CyberCard>

      <CyberCard title="ĐẦU RA">
        <div className="relative h-full bg-black/30 rounded p-4">
          <pre className="text-xs text-emerald-400 font-mono whitespace-pre-wrap break-all">
            {output || "// Kết quả sẽ hiển thị tại đây..."}
          </pre>
          {output && (
            <button
              onClick={() => navigator.clipboard.writeText(output)}
              className="absolute top-2 right-2 p-2 bg-white/10 rounded hover:bg-white/20"
              title="Sao chép vào bộ nhớ tạm"
            >
              <Copy className="w-4 h-4 text-white" />
            </button>
          )}
        </div>
      </CyberCard>
    </div>
  );
}

