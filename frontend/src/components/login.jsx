import React from 'react'
import { useState } from 'react'
import axios from 'axios'
import { ToastContainer, toast } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import { useNavigate } from 'react-router-dom'

const login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('')
    const url = "http://localhost:5000/auth";
    const navigate = useNavigate();

    const handleLogin =async (e) => {
        e.preventDefault();
        if (email.length > 0 && password.length > 0) {
            try {
                const response = await axios.post(`${url}/login`, { email, password }, { withCredentials: true });
                toast.success(response.data.message);
                window.location.href = '/dashboard';
            } catch (e) {
                toast.error("Login failed");
            }
        } else {
            toast.error("Email and Password cannot be empty")
        }
    }

    return (
        <>
            <div className="relative min-h-screen bg-[#05080E] text-slate-100 font-sans flex items-center justify-center p-6 selection:bg-emerald-500 selection:text-black overflow-hidden">

                {/* Ambient Background Glow & Gradients */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,_var(--tw-gradient-stops))] from-emerald-950/25 via-[#0A0E17]/60 to-[#05080E] pointer-events-none" />

                {/* Flowing Background Wave Lines SVG */}
                <div className="absolute inset-0 pointer-events-none opacity-30 z-0 flex items-center justify-center">
                    <svg viewBox="0 0 1440 600" fill="none" className="w-full h-auto text-emerald-500/20">
                        <path d="M-100,200 C300,100 500,450 900,300 C1200,200 1400,350 1600,250" stroke="currentColor" strokeWidth="1.5" />
                        <path d="M-100,230 C320,130 520,470 920,320 C1220,220 1420,370 1620,270" stroke="currentColor" strokeWidth="1.2" opacity="0.8" />
                    </svg>
                </div>

                {/* Central Login Card */}
                <div className="relative z-10 w-full max-w-md bg-slate-900/80 border border-slate-800 hover:border-emerald-500/30 backdrop-blur-xl rounded-2xl p-8 shadow-[0_0_50px_rgba(0,0,0,0.8)] transition-all duration-300">

                    {/* Brand Header */}
                    <div className="flex flex-col items-center space-y-3 mb-8">
                        <div className="w-12 h-12 rounded-xl bg-slate-900 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold text-2xl shadow-[0_0_15px_rgba(16,185,129,0.2)]">
                            ⚖️
                        </div>
                        <h2 className="text-2xl font-bold tracking-tight text-white">
                            Welcome Back
                        </h2>
                        <p className="text-xs text-slate-400">
                            Sign in to access your legal contract workspace
                        </p>
                    </div>

                    {/* Login Form */}
                    <form className="space-y-5" onSubmit={handleLogin}>

                        {/* Email Input */}
                        <div>
                            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                                Email Address
                            </label>
                            <input
                                type="email"
                                placeholder="name@company.com"
                                onChange={(e)=>setEmail(e.target.value)}
                                className="w-full px-4 py-3 rounded-xl bg-slate-950/60 border border-slate-800 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                            />
                        </div>

                        {/* Password Input */}
                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                                    Password
                                </label>
                                <a href="#forgot" className="text-xs text-emerald-400 hover:text-emerald-300 transition-colors">
                                    Forgot password?
                                </a>
                            </div>
                            <input
                                type="password"
                                placeholder="••••••••"
                                onChange={(e)=> setPassword(e.target.value)}
                                className="w-full px-4 py-3 rounded-xl bg-slate-950/60 border border-slate-800 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                            />
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            className="w-full py-3.5 mt-2 text-sm font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-xl transition-all duration-200 shadow-[0_0_25px_rgba(52,211,153,0.35)] hover:shadow-[0_0_35px_rgba(52,211,153,0.5)]"
                        >
                            SIGN IN
                        </button>
                    </form>

                    {/* Footer Link */}
                    <div className="mt-8 pt-6 border-t border-slate-800/80 text-center text-xs text-slate-400">
                        Don't have an account?{' '}
                        <a onClick={() => navigate('/signup')} className="text-emerald-400 font-semibold hover:text-emerald-300 transition-colors cursor-pointer">
                            Sign up
                        </a>
                    </div>
                </div>

                {/* Toast Notification Container */}
                <ToastContainer
                    position="top-right"
                    autoClose={2000}
                    newestOnTop
                    closeOnClick
                    pauseOnHover
                    draggable
                    pauseOnFocusLoss
                />

            </div>
        </>
    )
}

export default login