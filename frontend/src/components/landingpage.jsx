import React from 'react'
import { useNavigate } from 'react-router-dom';

const landingpage = () => {
  const navigate = useNavigate();

  return (
    <div className="relative min-h-screen bg-[#05080E] text-slate-100 font-sans overflow-hidden selection:bg-emerald-500 selection:text-black">

      {/* 1. Deep Slate to Black Ambient Background Gradients */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_35%,_var(--tw-gradient-stops))] from-emerald-950/20 via-[#0A0E17]/60 to-[#05080E] pointer-events-none" />

      {/* 2. Flowing Wave Lines SVG Overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-40 z-0 flex items-center justify-center">
        <svg viewBox="0 0 1440 600" fill="none" className="w-full h-auto text-emerald-500/20">
          <path d="M-100,200 C300,100 500,450 900,300 C1200,200 1400,350 1600,250" stroke="currentColor" strokeWidth="1.5" />
          <path d="M-100,230 C320,130 520,470 920,320 C1220,220 1420,370 1620,270" stroke="currentColor" strokeWidth="1.2" opacity="0.8" />
          <path d="M-100,260 C340,160 540,490 940,340 C1240,240 1440,390 1640,290" stroke="currentColor" strokeWidth="0.9" opacity="0.6" />
          <path d="M-100,290 C360,190 560,510 960,360 C1260,260 1460,410 1660,310" stroke="currentColor" strokeWidth="0.6" opacity="0.4" />
        </svg>
      </div>

      {/* 3. Floating Geometric Triangles */}
      <div className="absolute top-28 right-[42%] w-6 h-6 border-t-2 border-r-2 border-emerald-500/40 transform rotate-[15deg] pointer-events-none" />
      <div className="absolute top-20 right-16 flex flex-col space-y-2 opacity-30 pointer-events-none">
        <div className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-b-[10px] border-b-emerald-400 rotate-180" />
        <div className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-b-[10px] border-b-emerald-400 rotate-180" />
      </div>

      {/* Navigation */}
      <nav className="relative z-10 max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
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

        <div className="hidden md:flex items-center space-x-8 text-sm font-medium text-slate-400">
          <a href="#features" className="hover:text-emerald-400 transition-colors">Features</a>
          <a href="#how-it-works" className="hover:text-emerald-400 transition-colors">How it Works</a>
          <a href="#pricing" className="hover:text-emerald-400 transition-colors">Pricing</a>
          <a href="#enterprise" className="hover:text-emerald-400 transition-colors">Enterprise</a>
        </div>

        <div className="flex items-center space-x-4">
          <button className="px-6 py-2.5 text-sm font-medium text-slate-300 hover:text-white bg-slate-900/60 hover:bg-slate-800 border border-slate-700/60 rounded-xl transition-colors" onClick={() => navigate('/login')}>
            Login
          </button>
          <button className="px-5 py-2 text-sm font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-full transition-all duration-200 shadow-[0_0_20px_rgba(52,211,153,0.3)] hover:shadow-[0_0_25px_rgba(52,211,153,0.5)]" onClick={() => navigate('/signup')}>
            Get Started Free
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-12 pb-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">

        {/* Left Column */}
        <div className="lg:col-span-7 space-y-6">
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-[1.12]">
            REVOLUTIONIZE <br />
            CONTRACTS WITH <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-emerald-400">
              AI INTELLIGENCE.
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-400 max-w-xl leading-relaxed">
            Instantly analyze risk, extract structured document summaries , and answer any legal query using advanced AI. Accelerate your legal workflow.
          </p>

          <div className="pt-4">
            <button className="px-9 py-4 text-sm sm:text-base font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-full transition-all duration-200 shadow-[0_0_30px_rgba(52,211,153,0.45)] hover:shadow-[0_0_45px_rgba(52,211,153,0.65)]" onClick={() => navigate('/signup')}>
              START FREE TRIAL
            </button>
          </div>
        </div>

        {/* Right Column: Concept 4 Visual */}
        <div className="lg:col-span-5 relative flex justify-center items-center py-6">

          {/* Green Cloud Backlight */}
          <div className="absolute w-80 h-56 bg-emerald-900/30 rounded-[100px] blur-3xl -z-10 animate-pulse" />

          {/* 3D Glass Cloud Element */}
          <div className="absolute -right-2 top-8 w-48 h-32 bg-emerald-950/40 border border-emerald-500/20 backdrop-blur-md rounded-[40px] opacity-70 -z-10 flex items-center justify-center">
            <div className="text-[9px] font-mono text-emerald-400/50 space-y-1 p-4">
              <div>01010011 01000001 01000110</div>
              <div>01000101 01010100 01011001</div>
              <div>01010010 01000001 01000111</div>
            </div>
          </div>

          {/* Contract Card */}
          <div className="w-80 sm:w-96 bg-gradient-to-br from-slate-900/90 via-slate-900/70 to-emerald-950/40 border border-emerald-500/40 backdrop-blur-xl rounded-2xl p-6 shadow-[0_0_50px_rgba(16,185,129,0.15)] transform rotate-[3deg] hover:rotate-0 transition-transform duration-500 relative">

            {/* Header */}
            <div className="flex items-center justify-between border-b border-emerald-500/20 pb-3 mb-4">
              <span className="text-xs font-semibold text-slate-200 font-mono tracking-wide">
                Master Service Agreement
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
            </div>

            {/* 1. Safe Clause (Green) */}
            <div className="mb-3 p-3 rounded-lg bg-emerald-500/10 border border-emerald-400/50 shadow-[0_0_15px_rgba(52,211,153,0.2)]">
              <div className="text-[10px] font-bold font-mono text-emerald-300 uppercase tracking-wider mb-1">
                SAFE
              </div>
              <div className="h-1.5 w-full bg-emerald-400/40 rounded-full mb-1" />
              <div className="h-1.5 w-3/4 bg-emerald-400/30 rounded-full" />
            </div>

            {/* 2. Caution Clause (Orange) */}
            <div className="mb-3 p-3 rounded-lg bg-amber-500/10 border border-amber-400/50 shadow-[0_0_15px_rgba(251,146,60,0.2)]">
              <div className="text-[10px] font-bold font-mono text-amber-300 uppercase tracking-wider mb-1">
                CAUTION
              </div>
              <div className="h-1.5 w-full bg-amber-400/40 rounded-full mb-1" />
              <div className="h-1.5 w-2/3 bg-amber-400/30 rounded-full" />
            </div>

            {/* 3. High Risk Clause (Red) */}
            <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-400/50 shadow-[0_0_15px_rgba(244,63,94,0.2)]">
              <div className="text-[10px] font-bold font-mono text-rose-300 uppercase tracking-wider mb-1">
                HIGH RISK
              </div>
              <div className="h-1.5 w-full bg-rose-400/40 rounded-full mb-1" />
              <div className="h-1.5 w-1/2 bg-rose-400/30 rounded-full" />
            </div>

          </div>
        </div>

      </main>

      {/* Feature Section Cards */}
      <section id="features" className="relative z-10 max-w-7xl mx-auto px-6 py-12 border-t border-slate-800/60">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          {/* Card 1 */}
          <div className="bg-slate-900/50 border border-slate-800 hover:border-emerald-500/40 rounded-xl p-6 backdrop-blur-sm transition-all duration-200">
            <div className="w-12 h-12 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-2xl mb-4 text-emerald-400">
              🚩
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Automated Risk Detection</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Instantly scan and flag high-risk liability, termination, and indemnity clauses before signing.
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-slate-900/50 border border-slate-800 hover:border-emerald-500/40 rounded-xl p-6 backdrop-blur-sm transition-all duration-200">
            <div className="w-12 h-12 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-2xl mb-4 text-emerald-400">
              🛡️
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Structured Executive Summary</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Extracts key sections—parties, scope, payments, termination, and liability—with exact page references.
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-slate-900/50 border border-slate-800 hover:border-emerald-500/40 rounded-xl p-6 backdrop-blur-sm transition-all duration-200">
            <div className="w-12 h-12 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-2xl mb-4 text-emerald-400">
              💬
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Interactive Document Q&A</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Ask specific questions about your contract directly to your custom Python RAG AI service.
            </p>
          </div>

        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 max-w-7xl mx-auto px-6 py-8 border-t border-slate-800/40 flex flex-col md:flex-row justify-between items-center text-xs text-slate-400 space-y-4 md:space-y-0">
        <div>© 2026 Legal Contract AI. All rights reserved.</div>
        <div className="flex items-center space-x-6">
          <span className="flex items-center space-x-1.5 text-emerald-400">
            <span>🛡️</span>
            <span>Enterprise Security</span>
          </span>
          <span className="flex items-center space-x-1.5 text-slate-400">
            <span>⚡</span>
            <span>High Precision AI</span>
          </span>
        </div>
      </footer>

    </div>
  );
};

export default landingpage;