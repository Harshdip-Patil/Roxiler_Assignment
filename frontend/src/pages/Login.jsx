import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogIn, Mail, Lock, Eye, EyeOff, Star, ShieldCheck, Sparkles } from 'lucide-react';
import api from '../utils/api';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const response = await api.post('/auth/login', { email, password });
      const { token, user } = response.data;
      login(token, user);
      
      // Redirect based on role
      if (user.role === 'Admin') navigate('/admin');
      else if (user.role === 'Owner') navigate('/owner');
      else navigate('/stores');
    } catch (err) {
      console.error('Login error:', err);
      const errMsg = err.response?.data?.error || 'Failed to authenticate. Please check your credentials.';
      setError(errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100 overflow-hidden">
      
      {/* LEFT SIDE: Sleek Minimal Form */}
      <div className="flex w-full flex-col justify-between px-6 py-8 md:w-1/2 lg:px-16 xl:px-24">
        
        {/* Header/Logo */}
        <div className="flex items-center space-x-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-500 shadow-md shadow-indigo-500/25">
            <Star className="h-4.5 w-4.5 fill-white text-white" />
          </div>
          <span className="bg-gradient-to-r from-white to-slate-300 bg-clip-text text-lg font-bold tracking-tight text-transparent">
            StoreRate
          </span>
        </div>

        {/* Central Form Container */}
        <div className="mx-auto my-auto w-full max-w-sm">
          <div className="mb-6">
            <h2 className="text-2xl font-extrabold tracking-tight text-white">Sign In</h2>
            <p className="mt-1.5 text-xs text-slate-400">
              Welcome back! Please enter your details below.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-xl bg-rose-500/10 border border-rose-500/20 p-3.5 text-xs text-rose-400">
                {error}
              </div>
            )}

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-xl border border-slate-800 bg-slate-900/40 py-2.5 pl-9 pr-4 text-xs text-slate-200 placeholder-slate-500 outline-none transition-all focus:border-indigo-500 focus:bg-slate-900/60"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Password
                </label>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-800 bg-slate-900/40 py-2.5 pl-9 pr-9 text-xs text-slate-200 placeholder-slate-500 outline-none transition-all focus:border-indigo-500 focus:bg-slate-900/60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-200"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center space-x-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 py-3 text-xs font-bold text-white shadow-lg shadow-indigo-500/20 transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-50"
            >
              <LogIn className="h-4 w-4" />
              <span>{submitting ? 'Authenticating...' : 'Sign In'}</span>
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-400">
            Don't have an account?{' '}
            <Link to="/signup" className="font-semibold text-indigo-400 transition-colors hover:text-indigo-300">
              Create an account
            </Link>
          </p>
        </div>

        {/* Footer */}
        <div className="text-center text-[10px] text-slate-600">
          &copy; {new Date().getFullYear()} StoreRate Inc. All rights reserved.
        </div>
      </div>

      {/* RIGHT SIDE: Dynamic Graphical Star Column */}
      <div className="relative hidden w-1/2 flex-col items-center justify-center bg-gradient-to-br from-indigo-950 via-slate-950 to-purple-950 px-12 md:flex overflow-hidden border-l border-slate-900">
        
        {/* Ambient Grid Pattern overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-35"></div>

        {/* Floating blurred ambient orbs */}
        <div className="absolute top-1/3 left-1/4 h-72 w-72 rounded-full bg-indigo-500/10 blur-[90px] animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 h-80 w-80 rounded-full bg-purple-500/10 blur-[100px] animate-pulse duration-5000"></div>

        {/* Premium Graphic Rating Component */}
        <div className="relative w-full max-w-sm">
          
          {/* Main Glassmorphic Card */}
          <div className="glass-panel relative rounded-3xl p-8 shadow-2xl border border-white/10 bg-slate-900/60 backdrop-blur-xl">
            
            {/* Glowing top rim */}
            <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-indigo-500/30 to-transparent"></div>

            {/* Sparkles icon */}
            <div className="absolute -top-3.5 -right-3.5 flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/25 border border-indigo-400/20 text-indigo-300 backdrop-blur-md">
              <Sparkles className="h-4 w-4 animate-bounce" />
            </div>

            {/* Overall Rating Header */}
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-4 mb-6">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-400">Live Customer Index</span>
                <h3 className="text-sm font-semibold text-slate-300 mt-1">Pizza Palace Delhi</h3>
              </div>
              <div className="flex items-center gap-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-xs font-semibold text-emerald-400">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Verified</span>
              </div>
            </div>

            {/* Massive Star Rating KPI */}
            <div className="flex flex-col items-center justify-center my-6">
              <div className="relative flex items-center justify-center h-28 w-28 rounded-full bg-slate-950 border border-slate-800 shadow-inner">
                {/* Glowing ring */}
                <div className="absolute inset-0 rounded-full border border-indigo-500/10 animate-ping duration-1000"></div>
                <div className="flex flex-col items-center">
                  <span className="text-4xl font-extrabold text-white tracking-tight">4.9</span>
                  <span className="text-[10px] font-bold text-slate-500 uppercase">out of 5</span>
                </div>
              </div>

              {/* Animated Glowing Stars */}
              <div className="flex space-x-1.5 mt-6">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`h-5 w-5 fill-amber-400 text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.6)] ${
                      star === 5 ? 'animate-pulse opacity-90' : ''
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Detail Stats */}
            <div className="mt-8 space-y-3.5 border-t border-slate-800/80 pt-6 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-400 font-medium">Customer Satisfaction</span>
                <span className="text-slate-200 font-semibold">98.2%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-950 overflow-hidden">
                <div className="h-full w-[98.2%] rounded-full bg-gradient-to-r from-indigo-500 to-purple-500"></div>
              </div>

              <div className="flex justify-between items-center pt-2">
                <span className="text-slate-400 font-medium">Active Community Members</span>
                <span className="text-slate-200 font-semibold">1,240 reviews</span>
              </div>
            </div>
          </div>

          {/* Graphical floating element - Subcard */}
          <div className="glass-panel absolute -bottom-10 -left-12 hidden lg:flex items-center gap-3.5 rounded-2xl p-4 shadow-xl border border-white/5 bg-slate-900/50 backdrop-blur-md animate-bounce duration-5000">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/10 text-purple-400 shadow-md">
              <Star className="h-5 w-5 fill-purple-400" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Highly Rated</p>
              <p className="text-xs font-extrabold text-white mt-0.5">Top 5% Local Stores</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
