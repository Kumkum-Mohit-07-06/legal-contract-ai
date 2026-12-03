import React, { useState } from 'react'
import {
  FileText,
  Clock,
  MessageSquareCode,
  UploadCloud,
  FileUp,
  LogOut
} from 'lucide-react';
import axios from 'axios'
import { useNavigate } from 'react-router-dom'; 

const upload = () => {
  const [files, setFiles] = useState([]);
  const url = "http://localhost:5000/auth";
  const navigate = useNavigate();

  const handleFile = (e) => {
    const updatedFiles = Array.from(e.target.files);
    setFiles(prev => [...prev, ...updatedFiles]);
  }

  const handlefileremove = (ind) => {
    const updatedFiles = [...files];
    updatedFiles.splice(ind, 1);
    setFiles(updatedFiles);
  }

  const handleAnalyze = async (e) => {
    if (files.length === 0) return;
    const formData = new FormData();
    formData.append('contract', files[0]);
    try {
      const res = await axios.post(`${url}/savingfiletoanalyze`,formData, { withCredentials: true });
      const id = res.data.contractId;
      navigate(`/dashboard/result/${id}`);
    } catch (e) {
      console.log(e);
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">

      {/* Header Title */}
      <div className="flex flex-col space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          <span>Upload Legal Contract</span>
          <span className="text-xs px-2.5 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-emerald-400">Smart Clause Audit</span>
        </h1>
        <p className="text-xs text-slate-400">
          Upload PDF or DOCX legal agreements for instant clause analysis and risk scoring.
        </p>
      </div>

      {/* Upload Dropzone UI */}
      <div className="border-2 border-dashed border-slate-800 hover:border-emerald-500/50 rounded-2xl p-10 text-center transition-all duration-300 bg-slate-900/40 backdrop-blur-xl flex flex-col items-center justify-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.2)]">
          <FileUp className="w-8 h-8" />
        </div>

        <div className="space-y-1">
          <p className="text-sm font-semibold text-white">
            Drag and drop your legal contract here
          </p>
          <p className="text-xs text-slate-400">
            Supports PDF, DOCX up to 50MB with automated clause parsing
          </p>
        </div>

        <label className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl border border-slate-700 transition-all cursor-pointer shadow-md">
          Browse Files
          <input
            type="file"
            className="hidden"
            accept=".pdf,.docx"
            onChange={handleFile}
          />
        </label>

        {files.map((file, ind) => (
          <div key={ind} className="flex items-center justify-between px-4 py-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-slate-200 mt-3 shadow-sm group hover:border-emerald-500/40 transition-all">
            <div className="flex items-center space-x-3 truncate">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                📄
              </div>
              <div className="truncate">
                <p className="font-medium text-white truncate">{file.name}</p>
                <p className="text-[10px] text-slate-400">
                  {(file.size / (1024 * 1024)).toFixed(2)} MB • Ready to analyze
                </p>
              </div>
            </div>

            <button type="button" onClick={() => handlefileremove(ind)} className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-red-500/20 hover:text-red-400 text-slate-400 flex items-center justify-center transition-colors shrink-0 ml-3 cursor-pointer" title="Remove file">
              ✕
            </button>
          </div>
        ))}
      </div>

      {/* Metadata Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
        <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-1">
          <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Analysis Mode</p>
          <p className="text-xs font-semibold text-white">Full Risk & Clause Scan</p>
        </div>
        <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-1">
          <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Vector Store</p>
          <p className="text-xs font-semibold text-emerald-400">Instant Q&A Ready</p>
        </div>
        <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-1">
          <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Security Protocol</p>
          <p className="text-xs font-semibold text-white">Privacy: End-to-End Encrypted</p>
        </div>
      </div>

      {/* Action Button */}
      <button
        type="button"
        onClick={handleAnalyze}
        className="w-full py-4 text-sm font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-xl transition-all duration-200 shadow-[0_0_30px_rgba(52,211,153,0.35)] cursor-pointer"
      >
        ANALYZE CONTRACT WITH AI
      </button>
    </div>
  )
}

export default upload