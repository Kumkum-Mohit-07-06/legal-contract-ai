import React, { useState } from 'react'
import {
  FileText,
  Clock,
  MessageSquareCode,
  UploadCloud,
  FileUp,
  LogOut
} from 'lucide-react';
import { Outlet, useNavigate } from 'react-router-dom'

const dashboard = () => {
  const navigate = useNavigate();


  return (
    <>
      <div className="min-h-screen bg-[#05080E] text-slate-100 font-sans selection:bg-emerald-500 selection:text-black flex flex-col overflow-hidden">
        {/* 1. STATIC TOP NAVIGATION */}
        <header className="h-17 border-b border-slate-800/80 bg-[#0A0E17]/90 backdrop-blur-md px-6 flex items-center justify-between z-30 shrink-0">

          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-slate-900 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold text-lg shadow-[0_0_15px_rgba(16,185,129,0.2)]">
              ⚖️
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-base tracking-tight text-white flex items-center gap-2">
                ContractLens
                <span className="text-emerald-400 text-xs px-2 py-0.5 rounded-full bg-emerald-950/50 border border-emerald-500/30">
                  AI Workspace
                </span>
              </span>
              <span className="text-[11px] text-slate-400">
                AI Contract Risk &amp; Summary Checker
              </span>
            </div>
          </div>

          {/* Top Right Profile & Status */}
          <div className="flex items-center space-x-4">
            <div className="hidden md:flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-slate-950/50 border border-slate-800/80 text-xs text-slate-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>AI Legal Engine: <strong className="text-emerald-400">Ready</strong></span>
            </div>

            <div className="flex items-center space-x-3 pl-3 border-l border-slate-800">
              <div className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 font-semibold text-xs">
                AS
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-white">A. Sharma</p>
                <p className="text-[10px] text-slate-400">Workspace</p>
              </div>
            </div>
          </div>

        </header>

        {/* MAIN CONTAINER */}
        <div className="flex flex-1 overflow-hidden">
          {/* 2. STATIC LEFT SIDEBAR */}
          <aside className="w-64 border-r border-slate-800/80 bg-[#070A10] flex flex-col justify-between p-4 shrink-0 z-20">
            <div className="space-y-6">
              {/* Quick Upload Action */}
              <div>
                <button
                  onClick={() => navigate('/dashboard/upload')}
                  className={`w-full py-3 px-4 rounded-xl text-xs font-bold flex items-center justify-center space-x-2 transition-all shadow-[0_0_20px_rgba(52,211,153,0.2)] cursor-pointer`}
                >
                  <UploadCloud className="w-4 h-4" />
                  <span>UPLOAD DOCUMENT</span>
                </button>
              </div>

              {/* Navigation Links */}
              <div className="space-y-1">
                <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">Workspace Navigation</p>

                <button
                  onClick={() => navigate('/dashboard/recent')}
                  className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all cursor-pointer`}
                >
                  <Clock className="w-4 h-4" />
                  <span>Recent Activity</span>
                </button>

                <button
                  onClick={() => navigate('/dashboard/allcontracts')}
                  className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all cursor-pointer`}
                >
                  <FileText className="w-4 h-4" />
                  <span>All Contracts</span>
                </button>

                <button
                  onClick={() => navigate('/dashboard/prompts')}
                  className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all cursor-pointer`}
                >
                  <MessageSquareCode className="w-4 h-4" />
                  <span>Custom Prompts</span>
                </button>

              </div>
            </div>

            {/* Sidebar Footer */}
            <div className="pt-4 border-t border-slate-800/80">
              <button className="w-full flex items-center space-x-3 px-3 py-2 rounded-xl text-xs font-medium text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer">
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>

          </aside>

          {/* 3. DYNAMIC RIGHT WORKSPACE CONTENT */}
          <main className="flex-1 overflow-y-auto p-8 relative bg-[#05080E]">
            <Outlet />
          </main>
        </div>
      </div>
    </>
  );
}

export default dashboard