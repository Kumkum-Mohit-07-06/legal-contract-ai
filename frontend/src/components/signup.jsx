import React, { useState, useRef } from 'react';
import axios from 'axios';
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from 'react-router-dom';

const signup = () => {
    const navigate = useNavigate();
    const url = "http://localhost:5000/auth";
    const [isOtpSent, setIsOtpSent] = useState(false);
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isOtpVerified, setIsOtpVerified] = useState(false)

    // OTP state & refs
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const inputRefs = useRef([]);

    const handleOtpChange = (e, index) => {
        const value = e.target.value;
        if (isNaN(value)) return;

        const newOtp = [...otp];
        newOtp[index] = value.substring(value.length - 1);
        setOtp(newOtp);

        if (value && index < 5 && inputRefs.current[index + 1]) {
            inputRefs.current[index + 1].focus();
        }
    };

    const handleOtpKeyDown = (e, index) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0 && inputRefs.current[index - 1]) {
            inputRefs.current[index - 1].focus();
        }
    };

    const handleSentOtpLogic = async (e) => {
        e.preventDefault();
        try {
            const response = await axios.post(`${url}/sentotp`, { email })
            setIsOtpSent(true);
            toast.success(response.data.message)
        } catch (e) {
            toast.error(e.response?.data?.message || "Something went wrong")
        }
    }

    const handleVerifyOtp = async(e)=>{
        e.preventDefault();
        try{
            const response = await axios.post(`${url}/verifyotp`,{email , otp:otp.join('')})
            setIsOtpVerified(true)
            toast.success(response.data.message)
        }catch(e){
            toast.error(e.response?.data?.message || "Something went wrong")
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!fullName || !email || !password) {
            toast.error("All information required");
        }

        try {
            const response = await axios.post(`${url}/signup`, { email, fullName, password });
            toast.success(response.data.message);
            setEmail("");
            setPassword("");
            setFullName("");
            window.location.href = "/login";
        } catch (e) {
            toast.error(e.response?.data?.message || "Something went wrong");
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

                {/* Central Signup Card */}
                <div className="relative z-10 w-full max-w-md bg-slate-900/80 border border-slate-800 hover:border-emerald-500/30 backdrop-blur-xl rounded-2xl p-8 shadow-[0_0_50px_rgba(0,0,0,0.8)] transition-all duration-300">

                    {/* Brand Header */}
                    <div className="flex flex-col items-center space-y-3 mb-6">
                        <div className="w-12 h-12 rounded-xl bg-slate-900 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold text-2xl shadow-[0_0_15px_rgba(16,185,129,0.2)]">
                            ⚖️
                        </div>
                        <h2 className="text-2xl font-bold tracking-tight text-white">
                            {isOtpSent ? "Verify & Set Password" : "Create an Account"}
                        </h2>
                        <p className="text-xs text-slate-400">
                            {isOtpSent ? "Enter the 6-digit code sent to your email" : "Start your AI-powered legal contract workflow"}
                        </p>
                    </div>

                    {!isOtpSent ? (
                        /* STEP 1: Name & Email Form */
                        <form className="space-y-4" onSubmit={handleSentOtpLogic}>

                            {/* Full Name Input */}
                            <div>
                                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                                    Full Name
                                </label>
                                <input
                                    type="text"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    placeholder="John Doe"
                                    className="w-full px-4 py-3 rounded-xl bg-slate-950/60 border border-slate-800 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                                />
                            </div>

                            {/* Email Input */}
                            <div>
                                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                                    Email Address
                                </label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="name@company.com"
                                    className="w-full px-4 py-3 rounded-xl bg-slate-950/60 border border-slate-800 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                                />
                            </div>

                            {/* Submit Button */}
                            <button
                                type="submit"
                                className="w-full py-3.5 mt-2 text-sm font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-xl transition-all duration-200 shadow-[0_0_25px_rgba(52,211,153,0.35)] hover:shadow-[0_0_35px_rgba(52,211,153,0.5)] cursor-pointer"
                            >
                                SEND OTP
                            </button>
                        </form>
                    ) : (
                        /* STEP 2: OTP Verification & Password Set Form */
                        <form className="space-y-4" onSubmit={handleSubmit}>

                            {/* 6-Digit Code Inputs */}
                            <div>
                                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                                    Enter 6-Digit OTP
                                </label>
                                <div className="flex justify-between space-x-2 py-1">
                                    {otp.map((digit, index) => (
                                        <input
                                            key={index}
                                            ref={(el) => (inputRefs.current[index] = el)}
                                            type="text"
                                            maxLength="1"
                                            value={digit}
                                            onChange={(e) => handleOtpChange(e, index)}
                                            onKeyDown={(e) => handleOtpKeyDown(e, index)}
                                            className="w-11 h-12 text-center text-lg font-bold rounded-xl bg-slate-950/60 border border-slate-800 text-emerald-400 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all cursor-pointer"
                                        />
                                    ))}
                                </div>
                            </div>

                            {/* Verify OTP Button (Enabled before password entry) */}
                            {!isOtpVerified && (
                                <button
                                    type="button"
                                    onClick={handleVerifyOtp}
                                    className="w-full py-3.5 mt-2 text-sm font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-xl transition-all duration-200 shadow-[0_0_25px_rgba(52,211,153,0.35)] cursor-pointer"
                                >
                                    VERIFY OTP
                                </button>
                            )}

                            {/* Password Input & Final Submit (Only enabled/shown AFTER OTP is verified) */}
                            {isOtpVerified && (
                                <>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                                            Create Password
                                        </label>
                                        <input
                                            type="password"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            placeholder="••••••••"
                                            className="w-full px-4 py-3 rounded-xl bg-slate-950/60 border border-slate-800 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        className="w-full py-3.5 mt-2 text-sm font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-xl transition-all duration-200 shadow-[0_0_25px_rgba(52,211,153,0.35)] cursor-pointer"
                                    >
                                        CREATE ACCOUNT
                                    </button>
                                </>
                            )}

                            {/* Back & Resend Links */}
                            <div className="flex justify-between items-center text-xs text-slate-400 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setIsOtpSent(false)}
                                    className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                                >
                                    ← Back to Details
                                </button>
                                <button
                                    type="button"
                                    className="text-emerald-400 font-semibold hover:text-emerald-300 transition-colors cursor-pointer"
                                >
                                    Resend OTP
                                </button>
                            </div>
                        </form>
                    )}

                    {/* Footer Link */}
                    <div className="mt-6 pt-5 border-t border-slate-800/80 text-center text-xs text-slate-400">
                        Already have an account?{' '}
                        <span onClick={() => navigate('/login')} className="cursor-pointer text-emerald-400 font-semibold hover:text-emerald-300 transition-colors">
                            Sign in
                        </span>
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
    );
};

export default signup;