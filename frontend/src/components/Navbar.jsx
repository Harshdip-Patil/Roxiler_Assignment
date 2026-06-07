import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, Key, User as UserIcon, Star, Shield, Store, Smile, X, Eye, EyeOff } from 'lucide-react';
import api from '../utils/api';

export const Navbar = () => {
  const { user, logout } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const getRoleIcon = (role) => {
    switch (role) {
      case 'Admin': return <Shield className="h-4 w-4 text-rose-400" />;
      case 'Owner': return <Store className="h-4 w-4 text-amber-400" />;
      default: return <Smile className="h-4 w-4 text-emerald-400" />;
    }
  };

  const getRoleBadgeClass = (role) => {
    switch (role) {
      case 'Admin': return 'bg-rose-500/10 text-rose-400 border border-rose-500/20';
      case 'Owner': return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
      default: return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Client-side validations matching Joi
    if (password.length < 8 || password.length > 16) {
      setError('Password must be between 8 and 16 characters long.');
      return;
    }
    const hasUppercase = /[A-Z]/.test(password);
    const hasSpecial = /[^A-Za-z0-9]/.test(password);
    if (!hasUppercase || !hasSpecial) {
      setError('Password must contain at least one uppercase letter and one special character.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await api.put('/auth/update-password', { password });
      setSuccess(response.data.message || 'Password updated successfully!');
      setPassword('');
      setConfirmPassword('');
      setTimeout(() => {
        setIsModalOpen(false);
        setSuccess('');
      }, 1500);
    } catch (err) {
      const errMsg = err.response?.data?.error || err.response?.data?.details?.[0] || 'Failed to update password';
      setError(errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <nav className="glass-panel sticky top-0 z-40 border-b border-slate-800/80 px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          {/* Logo */}
          <div className="flex items-center space-x-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-500 shadow-lg shadow-indigo-500/25">
              <Star className="h-5 w-5 fill-white text-white" />
            </div>
            <span className="bg-gradient-to-r from-white via-slate-200 to-indigo-400 bg-clip-text text-xl font-bold tracking-tight text-transparent">
              StoreRate
            </span>
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-6">
            {/* User Profile Info */}
            {user && (
              <div className="flex items-center space-x-3 rounded-xl border border-slate-800/80 bg-slate-900/40 p-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800">
                  <UserIcon className="h-4 w-4 text-slate-400" />
                </div>
                <div className="hidden flex-col md:flex">
                  <span className="text-sm font-semibold text-slate-200">{user.name}</span>
                  <span className="text-xs text-slate-400">{user.email}</span>
                </div>
                <div className={`flex items-center space-x-1 rounded-full px-2 py-0.5 text-xs font-semibold ${getRoleBadgeClass(user.role)}`}>
                  {getRoleIcon(user.role)}
                  <span>{user.role}</span>
                </div>
              </div>
            )}

            {/* Password Update Trigger */}
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center space-x-2 rounded-xl border border-slate-800/60 bg-slate-950/20 px-4 py-2.5 text-sm font-medium text-slate-300 transition-all hover:bg-slate-800/80 hover:text-white"
            >
              <Key className="h-4 w-4" />
              <span className="hidden sm:inline">Settings</span>
            </button>

            {/* Logout Button */}
            <button
              onClick={logout}
              className="flex items-center space-x-2 rounded-xl bg-gradient-to-r from-rose-500/10 to-pink-500/10 border border-rose-500/20 px-4 py-2.5 text-sm font-semibold text-rose-400 transition-all hover:from-rose-500 hover:to-pink-500 hover:text-white hover:border-transparent hover:shadow-lg hover:shadow-rose-500/15"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Update Password Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-md rounded-3xl p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between border-b border-slate-800/60 pb-4">
              <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                <Key className="h-5 w-5 text-indigo-400" />
                Change Password
              </h3>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  setError('');
                  setSuccess('');
                  setPassword('');
                  setConfirmPassword('');
                }}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleUpdatePassword} className="mt-4 space-y-4">
              {error && (
                <div className="rounded-xl bg-rose-500/10 border border-rose-500/20 p-3 text-sm text-rose-400">
                  {error}
                </div>
              )}
              {success && (
                <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3 text-sm text-emerald-400">
                  {success}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  New Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="Min 8-16 chars, 1 uppercase, 1 special"
                    className="w-full rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3 text-sm text-slate-200 placeholder-slate-500 outline-none transition-all focus:border-indigo-500 focus:bg-slate-900"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Confirm Password
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  placeholder="Repeat new password"
                  className="w-full rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3 text-sm text-slate-200 placeholder-slate-500 outline-none transition-all focus:border-indigo-500 focus:bg-slate-900"
                />
              </div>

              <div className="text-xs text-slate-400 space-y-1 bg-slate-900/40 p-3 rounded-xl border border-slate-800/60">
                <p className="font-semibold text-slate-300">Complexity Rules:</p>
                <p>• Must be between 8 and 16 characters.</p>
                <p>• Must contain at least one uppercase letter.</p>
                <p>• Must contain at least one special character (e.g. !, @, #, etc.).</p>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none"
              >
                {submitting ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
