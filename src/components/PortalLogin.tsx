/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, User2, Lock, ArrowLeft, ArrowRight, Eye, EyeOff, AlertCircle, Sparkles } from 'lucide-react';
import { User } from '../types';

interface PortalLoginProps {
  onBackToLanding: () => void;
  onLoginSuccess: (user: User) => void;
  onEnterAdmission: () => void;
}

export default function PortalLogin({ onBackToLanding, onLoginSuccess, onEnterAdmission }: PortalLoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setErrorMsg('Please supply both your Portal Username and password.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      let data;
      const responseText = await response.text();
      try {
        data = JSON.parse(responseText);
      } catch (parseErr) {
        throw new Error(`Server returned non-JSON response (Status: ${response.status}). This usually indicates a Vercel routing error or serverless function crash.`);
      }

      if (!response.ok) {
        setErrorMsg(data.error || 'Identity verification failed. Please check your username and password.');
        setLoading(false);
        return;
      }

      if (data.success && data.user) {
        onLoginSuccess(data.user);
      } else {
        setErrorMsg('Invalid authentication payload.');
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Network anomaly. Confirm server execution and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden font-sans">
      
      {/* Structural decoration: Clean solid panels, no futuristic sparkles / blobs */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-emerald-900/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl translate-x-1/3 translate-y-1/3" />

      {/* Top navigation row */}
      <div className="max-w-md w-full mx-auto relative z-10 flex items-center justify-between">
        <button
          onClick={onBackToLanding}
          className="inline-flex items-center space-x-1 text-xs text-slate-400 hover:text-white transition-colors py-2 cursor-pointer"
        >
          <ArrowLeft size={14} />
          <span>Back to Home</span>
        </button>

        <span className="text-[10px] uppercase font-mono tracking-widest text-emerald-400 font-bold flex items-center bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">
          <ShieldCheck size={12} className="mr-1.5" /> SECURE GATEWAY
        </span>
      </div>

      {/* Main card box */}
      <div id="login_card" className="max-w-md w-full mx-auto my-auto relative z-10 transition-all">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-slate-900 border border-slate-800/80 rounded-3xl p-8 shadow-2xl relative"
        >
          {/* Trim Header banner */}
          <div className="absolute h-1 inset-x-0 top-0 bg-emerald-700/80 rounded-t-3xl" />

          {/* School Credentials Seal */}
          <div className="text-center space-y-2 mb-8">
            <h2 className="text-xl font-bold tracking-tight text-white">
              Edu Academy Portal
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed max-w-xs mx-auto">
              Please authenticate with your official school assigned login identifier.
            </p>
          </div>

          {/* Error notifications */}
          {errorMsg && (
            <motion.div
              initial={{ scale: 0.98, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="mb-5 p-3.5 bg-red-950/45 border border-red-800/50 text-red-300 text-xs rounded-xl flex items-start space-x-2.5"
            >
              <AlertCircle size={15} className="text-red-400 flex-shrink-0 mt-0.5" />
              <span className="leading-snug">{errorMsg}</span>
            </motion.div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            
            <div className="space-y-4">
              
              {/* Username Field */}
              <div className="space-y-1.5">
                <label className="text-slate-350 text-slate-300 font-semibold text-xs flex justify-between items-center">
                  <span>Portal Username / ID</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                    <User2 size={16} />
                  </div>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter Username or student ID"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl py-3 pl-10 pr-4 text-xs font-semibold placeholder-slate-600 transition-colors focus:outline-none focus:ring-1 focus:ring-emerald-500 text-white"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div className="space-y-1.5">
                <label className="text-slate-300 font-semibold text-xs flex justify-between">
                  <span>Secret Password</span>
                  <button 
                    type="button" 
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-[10px] text-emerald-400 hover:text-emerald-300 font-bold transition-colors cursor-pointer"
                  >
                    {showPassword ? <span className="flex items-center"><EyeOff size={11} className="mr-1" /> Hide</span> : <span className="flex items-center"><Eye size={11} className="mr-1" /> Show</span>}
                  </button>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                    <Lock size={16} />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl py-3 pl-10 pr-4 text-xs font-semibold placeholder-slate-600 transition-colors focus:outline-none focus:ring-1 focus:ring-emerald-500 text-white"
                  />
                </div>
              </div>
            </div>



            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-850 hover:bg-emerald-900 text-white font-bold py-3.5 rounded-xl text-xs tracking-wider transition-all shadow-md hover:shadow-emerald-900/10 flex items-center justify-center space-x-1 cursor-pointer disabled:opacity-50"
            >
              <span>{loading ? 'Authenticating Credentials...' : 'Access Portal Account'}</span>
              {!loading && <ArrowRight size={14} />}
            </button>
          </form>

          {/* New Admission Request Panel */}
          <div className="mt-8 pt-5 border-t border-slate-800 text-center space-y-2.5">
            <p className="text-[11px] text-slate-450 text-slate-400">
              Parent seeking school admission for your child?
            </p>
            <button
              type="button"
              onClick={onEnterAdmission}
              className="w-full bg-amber-400/10 hover:bg-amber-400/15 border border-amber-500/20 text-amber-400 py-3 rounded-xl text-xs font-extrabold tracking-wide transition cursor-pointer"
            >
              Apply for Online Admission (Cost: ₦5,000)
            </button>
          </div>

        </motion.div>
      </div>

      {/* Footer */}
      <footer className="text-center relative z-10 text-[10px] text-slate-600 font-mono py-2">
        <span>EDU ACADEMY PORTAL SYSTEM CODE • APV-PRV-9942</span>
      </footer>

    </div>
  );
}
