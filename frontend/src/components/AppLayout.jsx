import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Store, 
  Users, 
  Star, 
  LogOut, 
  Menu, 
  X, 
  Shield, 
  User, 
  Smile, 
  Key, 
  ChevronLeft, 
  ChevronRight,
  Eye,
  EyeOff
} from 'lucide-react';
import api from '../utils/api';

export default function AppLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // Password modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Joi matching client checks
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
      }, 1550);
    } catch (err) {
      const errMsg = err.response?.data?.error || err.response?.data?.details?.[0] || 'Failed to update password';
      setError(errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'Admin': return <Shield className="h-4 w-4 text-rose-450 text-rose-400" />;
      case 'Owner': return <Store className="h-4 w-4 text-amber-450 text-amber-400" />;
      default: return <Smile className="h-4 w-4 text-emerald-450 text-emerald-400" />;
    }
  };

  const getRoleBadgeClass = (role) => {
    switch (role) {
      case 'Admin': return 'bg-rose-500/10 text-rose-400 border border-rose-500/20';
      case 'Owner': return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
      default: return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
    }
  };

  // Generate Navigation Links dynamically based on Role
  const getNavLinks = () => {
    if (!user) return [];
    
    switch (user.role) {
      case 'Admin':
        return [
          {
            name: 'Dashboard',
            path: '/admin?tab=dashboard',
            icon: <LayoutDashboard className="h-5 w-5" />,
            active: location.pathname === '/admin' && (new URLSearchParams(location.search).get('tab') === 'dashboard' || !new URLSearchParams(location.search).get('tab'))
          },
          {
            name: 'Manage Users',
            path: '/admin?tab=users',
            icon: <Users className="h-5 w-5" />,
            active: location.pathname === '/admin' && new URLSearchParams(location.search).get('tab') === 'users'
          },
          {
            name: 'Manage Stores',
            path: '/admin?tab=stores',
            icon: <Store className="h-5 w-5" />,
            active: location.pathname === '/admin' && new URLSearchParams(location.search).get('tab') === 'stores'
          }
        ];
      case 'Owner':
        return [
          {
            name: 'Dashboard',
            path: '/owner',
            icon: <LayoutDashboard className="h-5 w-5" />,
            active: location.pathname === '/owner'
          }
        ];
      case 'Normal':
      default:
        return [
          {
            name: 'Explore Stores',
            path: '/stores',
            icon: <Store className="h-5 w-5" />,
            active: location.pathname === '/stores'
          }
        ];
    }
  };

  const navLinks = getNavLinks();

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      
      {/* MOBILE HEADER (Always Visible on Mobile) */}
      <header className="glass-panel sticky top-0 z-30 flex items-center justify-between border-b border-slate-900 px-6 py-4 md:hidden w-full">
        <div className="flex items-center space-x-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-500">
            <Star className="h-4 w-4 fill-white text-white" />
          </div>
          <span className="font-bold text-white tracking-tight">StoreRate</span>
        </div>
        <button
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-900 hover:text-white"
        >
          {isMobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </header>

      {/* MOBILE DRAWER */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden animate-fade-in">
          {/* Backdrop overlay */}
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={() => setIsMobileOpen(false)}></div>
          
          <aside className="glass-panel relative z-50 flex w-72 flex-col justify-between border-r border-slate-900 bg-slate-950 p-6">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-slate-900 pb-4">
                <div className="flex items-center space-x-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-500">
                    <Star className="h-4 w-4 fill-white text-white" />
                  </div>
                  <span className="font-bold text-white tracking-tight">StoreRate</span>
                </div>
                <button onClick={() => setIsMobileOpen(false)} className="text-slate-400 hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Navigation list */}
              <nav className="space-y-1.5">
                {navLinks.map((link, idx) => (
                  <Link
                    key={idx}
                    to={link.path}
                    onClick={() => setIsMobileOpen(false)}
                    className={`flex items-center space-x-3 rounded-xl px-4 py-3 text-sm font-semibold transition-all ${
                      link.active
                        ? 'bg-gradient-to-r from-indigo-550 to-indigo-600 bg-indigo-650 text-white shadow-lg shadow-indigo-500/15'
                        : 'text-slate-400 hover:bg-slate-900/60 hover:text-white'
                    }`}
                  >
                    {link.icon}
                    <span>{link.name}</span>
                  </Link>
                ))}
              </nav>
            </div>

            {/* Profile actions inside mobile sidebar */}
            <div className="border-t border-slate-900 pt-4 space-y-3">
              {user && (
                <div className="flex items-center space-x-3 rounded-xl bg-slate-900/40 p-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 text-slate-450">
                    <User className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-slate-200 truncate">{user.name}</p>
                    <div className={`mt-0.5 inline-flex items-center space-x-1 rounded-full px-2 py-0.5 text-[9px] font-bold ${getRoleBadgeClass(user.role)}`}>
                      {getRoleIcon(user.role)}
                      <span>{user.role}</span>
                    </div>
                  </div>
                </div>
              )}

              <button
                onClick={() => {
                  setIsMobileOpen(false);
                  setIsModalOpen(true);
                }}
                className="flex w-full items-center space-x-3 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-400 hover:bg-slate-900 hover:text-white"
              >
                <Key className="h-5 w-5" />
                <span>Change Password</span>
              </button>

              <button
                onClick={logout}
                className="flex w-full items-center space-x-3 rounded-xl bg-rose-500/10 px-4 py-2.5 text-sm font-bold text-rose-400 hover:bg-rose-500 hover:text-white"
              >
                <LogOut className="h-5 w-5" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* DESKTOP SIDEBAR (Collapsible, Persistent) */}
      <aside className={`glass-panel hidden md:flex flex-col justify-between border-r border-slate-900/80 bg-slate-950 p-6 transition-all duration-300 relative sticky top-0 h-screen shrink-0 ${
        isSidebarCollapsed ? 'w-20' : 'w-64'
      }`}>
        
        {/* Collapse Toggle trigger */}
        <button
          onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          className="absolute -right-3 top-8 flex h-6 w-6 items-center justify-center rounded-full border border-slate-800 bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-850 shadow-md shadow-slate-950/50"
        >
          {isSidebarCollapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
        </button>

        <div className="space-y-8">
          {/* Logo Header */}
          <div className="flex items-center space-x-3 border-b border-slate-900 pb-5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-500 shadow-md shadow-indigo-500/25">
              <Star className="h-4.5 w-4.5 fill-white text-white" />
            </div>
            {!isSidebarCollapsed && (
              <span className="bg-gradient-to-r from-white to-slate-300 bg-clip-text text-lg font-bold tracking-tight text-transparent">
                StoreRate
              </span>
            )}
          </div>

          {/* Navigation Links list */}
          <nav className="space-y-1.5">
            {navLinks.map((link, idx) => (
              <Link
                key={idx}
                to={link.path}
                className={`flex items-center rounded-xl py-3 px-4 text-sm font-semibold transition-all ${
                  isSidebarCollapsed ? 'justify-center' : 'space-x-3.5'
                } ${
                  link.active
                    ? 'bg-gradient-to-r from-indigo-550 to-indigo-600 bg-indigo-650 text-white shadow-lg shadow-indigo-500/15'
                    : 'text-slate-400 hover:bg-slate-900/40 hover:text-white'
                }`}
                title={isSidebarCollapsed ? link.name : ''}
              >
                <div className="shrink-0">{link.icon}</div>
                {!isSidebarCollapsed && <span>{link.name}</span>}
              </Link>
            ))}
          </nav>
        </div>

        {/* Profile Card & Bottom Utilities */}
        <div className="border-t border-slate-900 pt-5 space-y-4">
          
          {user && (
            <div className={`flex items-center rounded-xl bg-slate-900/25 border border-slate-900/60 p-2.5 ${
              isSidebarCollapsed ? 'justify-center' : 'space-x-3'
            }`}>
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-slate-400">
                <User className="h-4 w-4" />
              </div>
              {!isSidebarCollapsed && (
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-slate-200 truncate">{user.name}</p>
                  <div className={`mt-0.5 inline-flex items-center space-x-1 rounded-full px-1.5 py-0.5 text-[8px] font-bold ${getRoleBadgeClass(user.role)}`}>
                    {getRoleIcon(user.role)}
                    <span>{user.role}</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Change Password settings trigger */}
          <button
            onClick={() => setIsModalOpen(true)}
            className={`flex w-full items-center rounded-xl py-2.5 px-4 text-xs font-medium text-slate-400 transition-all hover:bg-slate-900/50 hover:text-white ${
              isSidebarCollapsed ? 'justify-center' : 'space-x-3.5'
            }`}
            title="Update Password"
          >
            <Key className="h-4.5 w-4.5 shrink-0" />
            {!isSidebarCollapsed && <span>Password Settings</span>}
          </button>

          {/* Logout button */}
          <button
            onClick={logout}
            className={`flex w-full items-center rounded-xl bg-rose-500/10 py-2.5 px-4 text-xs font-bold text-rose-450 text-rose-400 border border-rose-500/5 transition-all hover:bg-rose-500 hover:text-white hover:border-transparent ${
              isSidebarCollapsed ? 'justify-center' : 'space-x-3.5'
            }`}
            title="Logout"
          >
            <LogOut className="h-4.5 w-4.5 shrink-0" />
            {!isSidebarCollapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* RIGHT SIDE CONTENT CONTAINER */}
      <div className="flex flex-1 flex-col overflow-x-hidden">
        <div className="flex-1">
          <Outlet />
        </div>
      </div>

      {/* Change Password Modal (Persistent inside shell Layout, easily accessible across all views) */}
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
                className="w-full rounded-xl bg-gradient-to-r from-indigo-500 to-purple-650 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none"
              >
                {submitting ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
