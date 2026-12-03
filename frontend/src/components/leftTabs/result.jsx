import React, { useState, useEffect } from 'react'
import { ShieldAlert, AlertTriangle, CheckCircle2, FileText, Bot, Download, MessageSquare, X, Send, ChevronDown, ChevronUp } from 'lucide-react';
import { useParams } from 'react-router-dom';
import axios from 'axios'
const PILLAR_LABELS = {
    overview_and_parties: "Overview & Parties",
    scope_and_duties: "Scope & Duties",
    payment_and_penalties: "Payment & Penalties",
    termination_and_exit: "Termination & Exit",
    liability_and_risks: "Liability & Risks",
};

const result = () => {
    const { contractId } = useParams();
    const [contract, setContract] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const url = "http://localhost:5000/auth";
    const [chatWindow, setChatWindow] = useState(false);
    const [minimized, setMinimized] = useState(false);
    const [prompt, setPrompt] = useState("");
    const [chats, setChats] = useState([]);
    const [sending, setSending] = useState(false);

    useEffect(() => {
        let active = true;
        const fetchResult = async () => {
            try {
                setLoading(true);
                setError("");
                const res = await axios.get(`${url}/contract-result/${contractId}`, { withCredentials: true, });
                if (active && res.data?.success) {
                    setContract(res.data.contract);
                }
            } catch (err) {
                if (active) {
                    setError(err?.response?.data?.message || "Failed to load contract analysis.");
                }
            } finally {
                if (active) setLoading(false);
            }
        };

        if (contractId) fetchResult();
        return () => {
            active = false;
        };
    }, [contractId]);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-[calc(100vh-140px)] text-xs text-slate-400">
                Loading contract audit results...
            </div>
        );
    }

    if (error || !contract) {
        return (
            <div className="flex items-center justify-center h-[calc(100vh-140px)] text-xs text-red-400">
                {error || "No contract data found."}
            </div>
        );
    }

    const flaggedClauses = Array.isArray(contract.flagged_clauses) ? contract.flagged_clauses : [];
    const summaryEntries = Object.entries(contract.executive_summary || {});
    const isHighRisk = contract.risk_level === "High";
    const isMediumRisk = contract.risk_level === "Medium";

    const handlerun = async () => {
        if (!prompt.trim() && !contractId) return;
        try {
            setSending(true);
            const res = await axios.post(`${url}/runchat`, { prompt, contractId }, { withCredentials: true });
            if (res.data?.row) {
                setChats((prev) => [...prev, res.data.row]);
                setPrompt("");
            }
        } catch (err) {
            console.error("Chat error:", err);
        } finally {
            setSending(false);
        }
    }


    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-140px)]">
            {/* LEFT SIDE: Document Viewer */}
            <div className="lg:col-span-5 flex flex-col rounded-2xl bg-slate-900/60 border border-slate-800/80 overflow-hidden backdrop-blur-xl">
                <div className="px-4 py-3 border-b border-slate-800/80 bg-slate-950/40 flex items-center justify-between">
                    <div className="flex items-center space-x-2 truncate">
                        <FileText className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span className="text-xs font-semibold text-white truncate">
                            {contract.filename || `Contract #${contractId}`}
                        </span>
                    </div>
                    <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20 capitalize">
                        {contract.status || "analyzed"}
                    </span>
                </div>

                <div className="flex-1 p-5 overflow-y-auto space-y-4 text-xs text-slate-300 font-mono leading-relaxed">
                    <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 whitespace-pre-wrap">
                        {contract.extracted_text || "No extracted text available."}
                    </div>
                </div>
            </div>

            {/* RIGHT SIDE: AI Intelligence Panel */}
            <div className="lg:col-span-7 flex flex-col space-y-4 overflow-y-auto">
                {/* Top Metric Cards */}
                <div className="grid grid-cols-3 gap-3">
                    <div
                        className={`p-4 rounded-xl bg-slate-900/70 border flex flex-col justify-between ${isHighRisk
                            ? "border-red-500/30"
                            : isMediumRisk
                                ? "border-amber-500/30"
                                : "border-emerald-500/30"
                            }`}
                    >
                        <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold text-slate-400 uppercase">Risk Score</span>
                            <ShieldAlert
                                className={`w-4 h-4 ${isHighRisk ? "text-red-400" : isMediumRisk ? "text-amber-400" : "text-emerald-400"
                                    }`}
                            />
                        </div>
                        <div>
                            <p
                                className={`text-xl font-extrabold ${isHighRisk ? "text-red-400" : isMediumRisk ? "text-amber-400" : "text-emerald-400"
                                    }`}
                            >
                                {Number(contract.risk_score ?? 0).toFixed(1)}
                                <span className="text-xs text-slate-500">/10</span>
                            </p>
                            <p className="text-[10px] text-slate-300">{contract.risk_level || "Low"} Severity</p>
                        </div>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 flex flex-col justify-between">
                        <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold text-slate-400 uppercase">Document Text</span>
                            <FileText className="w-4 h-4 text-emerald-400" />
                        </div>
                        <div>
                            <p className="text-sm font-bold text-white">Extracted contract text</p>
                            <p className="text-[10px] text-emerald-400">Check exact wording from your file</p>
                        </div>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 flex flex-col justify-between">
                        <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold text-slate-400 uppercase">Total Flags</span>
                            <AlertTriangle className="w-4 h-4 text-amber-400" />
                        </div>
                        <div>
                            <p className="text-xl font-extrabold text-white">{contract.flags_count ?? flaggedClauses.length}</p>
                            <p className="text-[10px] text-amber-400">
                                {flaggedClauses.length > 0 ? "Requires Attention" : "No High-Risk Flags"}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Flagged Clauses Section */}
                <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse"></span>
                        Flagged Clauses ({flaggedClauses.length})
                    </h3>

                    {flaggedClauses.length === 0 ? (
                        <p className="text-xs text-slate-400">No high-similarity risk clauses were flagged in this agreement.</p>
                    ) : (
                        flaggedClauses.map((clause, idx) => (
                            <div
                                key={clause.chunk_id ?? idx}
                                className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 space-y-1.5"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <p className="text-xs font-bold text-red-300">
                                        Clause #{clause.chunk_id ?? idx} — {clause.matched_risk_concept || "Risk Match"}
                                    </p>
                                    {typeof clause.cosine_similarity === "number" && (
                                        <span className="text-[10px] bg-red-500/20 text-red-300 px-2 py-0.5 rounded font-medium shrink-0">
                                            Sim: {clause.cosine_similarity.toFixed(4)}
                                        </span>
                                    )}
                                </div>
                                <p className="text-[11px] text-slate-300">{clause.snippet}</p>
                            </div>
                        ))
                    )}
                </div>

                {/* Executive Summary Pillars */}
                <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl space-y-3 flex-1">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Executive Summary
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                        {summaryEntries.map(([key, val]) => (
                            <div key={key} className="p-3 rounded-xl bg-slate-950/50 border border-slate-800">
                                <p className="text-slate-500 text-[10px] uppercase font-bold">
                                    {PILLAR_LABELS[key] || key.replaceAll("_", " ")}
                                </p>
                                <p className="text-slate-200 mt-1 leading-relaxed">{val}</p>
                            </div>
                        ))}
                    </div>

                    <div className="flex items-center gap-3 pt-2">
                        <button
                            type="button"
                            onClick={() => setChatWindow(true)}
                            className="flex-1 py-2.5 px-4 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
                        >
                            <MessageSquare className="w-4 h-4" />
                            Chat with Contract
                        </button>
                        <button
                            type="button"
                            onClick={() => window.print()}
                            className="flex-1 py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer border border-slate-700"
                        >
                            <Download className="w-4 h-4" />
                            Export Audit View
                        </button>
                    </div>
                </div>
            </div>
            {chatWindow && (
                <div
                    className={`fixed bottom-5 right-5 z-40 w-[360px] sm:w-[400px] rounded-2xl bg-slate-900/95 border border-slate-700/90 flex flex-col overflow-hidden shadow-2xl transition-all duration-200 ${minimized ? "max-h-14" : "max-h-[70vh]"
                        }`}
                >
                    {/* Header with slide-down toggle and close cross */}
                    <div className="px-4 py-3 bg-slate-950/80 flex items-center justify-between shrink-0">
                        <div className="flex items-center gap-2 truncate">
                            <MessageSquare className="w-4 h-4 text-emerald-400 shrink-0" />
                            <div className="truncate">
                                <p className="text-xs font-bold text-white truncate">
                                    {contract.filename || `Contract #${contractId}`}
                                </p>
                                {!minimized && (
                                    <p className="text-[10px] text-slate-400">Contract chat</p>
                                )}
                            </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                            <button
                                type="button"
                                onClick={() => setMinimized((prev) => !prev)}
                                title={minimized ? "Expand chat" : "Slide down"}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                            >
                                {minimized ? (
                                    <ChevronUp className="w-4 h-4" />
                                ) : (
                                    <ChevronDown className="w-4 h-4" />
                                )}
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setMinimized(false);
                                    setChatWindow(false);
                                }}
                                title="Close chat"
                                className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800 transition-colors cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    </div>

                    {/* Body stays mounted so typed text in the input is not lost when slid down */}
                    {/* Body stays mounted with `hidden` so typed text in the input is preserved */}
                    <div className={minimized ? "hidden" : "flex flex-col flex-1 overflow-hidden"}>
                        {/* Middle message area (user prompt aligned right) */}
                        <div className="flex-1 min-h-[200px] p-4 overflow-y-auto space-y-3 border-t border-slate-800 bg-slate-950/40">
                            {chats.length === 0 ? (
                                <p className="text-xs text-slate-500 text-center py-6">
                                    Ask a question about this contract to get started.
                                </p>
                            ) : (
                                chats.map((chat, index) => (
                                    <div key={index} className="space-y-2">
                                        {/* User prompt aligned right */}
                                        <div className="flex justify-end">
                                            <div className="max-w-[82%] px-3.5 py-2.5 rounded-2xl rounded-br-sm bg-emerald-500/15 border border-emerald-500/30 text-xs text-emerald-200 whitespace-pre-wrap">
                                                {chat.prompt}
                                            </div>
                                        </div>

                                        {/* Formatted response + page numbers aligned left */}
                                        <div className="flex justify-start">
                                            <div className="max-w-[85%] px-3.5 py-2.5 rounded-2xl rounded-bl-sm bg-slate-900 border border-slate-800 text-xs text-slate-200 space-y-1.5 whitespace-pre-line">
                                                <div>{chat.matched_clauses || chat.answer}</div>
                                                {chat.page_numbers && (
                                                    <div className="text-[11px] text-emerald-400/90 pt-1 border-t border-slate-800/80">
                                                        Page {chat.page_numbers}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        {/* Bottom input + Run button */}
                        <div className="p-3 border-t border-slate-800 bg-slate-950/80 flex items-center gap-2">
                            <input
                                type="text"
                                value={prompt}
                                disabled={sending}
                                onChange={(e) => setPrompt(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") handlerun();
                                }}
                                placeholder="Write your prompt about this contract..."
                                className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/60"
                            />
                            <button
                                type="button"
                                onClick={handlerun}
                                disabled={sending || !prompt.trim()}
                                className="px-3.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                            >
                                <Send className={`w-3.5 h-3.5 ${sending ? "animate-pulse" : ""}`} />
                                {sending ? "Running..." : "Run"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default result