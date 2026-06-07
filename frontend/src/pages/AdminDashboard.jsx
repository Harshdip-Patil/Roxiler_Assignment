import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Users, Store, Star, Search, Plus, ArrowUpDown, Shield, User, X, Mail, MapPin, Sparkles, LayoutDashboard, ShieldCheck } from 'lucide-react';
import api from '../utils/api';

export default function AdminDashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'dashboard';

  const setActiveTab = (tabName) => {
    setSearchParams({ tab: tabName });
  };

  const [counts, setCounts] = useState({ totalUsers: 0, totalStores: 0, totalRatings: 0 });
  
  // Users list state
  const [usersList, setUsersList] = useState([]);
  const [userFilters, setUserFilters] = useState({ name: '', email: '', role: '', address: '' });
  const [userSort, setUserSort] = useState({ sortBy: 'id', sortOrder: 'asc' });

  // Stores list state
  const [storesList, setStoresList] = useState([]);
  const [storeFilters, setStoreFilters] = useState({ name: '', email: '', address: '' });
  const [storeSort, setStoreSort] = useState({ sortBy: 'id', sortOrder: 'asc' });

  // Creation Modals
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isStoreModalOpen, setIsStoreModalOpen] = useState(false);

  // New User Form State
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', address: '', role: 'Normal' });
  const [userModalError, setUserModalError] = useState('');
  const [userModalSuccess, setUserModalSuccess] = useState('');

  // New Store Form State
  const [newStore, setNewStore] = useState({ name: '', email: '', address: '', ownerId: '' });
  const [storeModalError, setStoreModalError] = useState('');
  const [storeModalSuccess, setStoreModalSuccess] = useState('');
  const [availableOwners, setAvailableOwners] = useState([]);

  // Fetch counts
  const fetchCounts = async () => {
    try {
      const response = await api.get('/admin/dashboard');
      setCounts(response.data);
    } catch (err) {
      console.error('Failed to fetch admin dashboard counts:', err);
    }
  };

  // Fetch users list
  const fetchUsers = async () => {
    try {
      const { name, email, role, address } = userFilters;
      const { sortBy, sortOrder } = userSort;
      const response = await api.get('/admin/users', {
        params: { name, email, role, address, sortBy, sortOrder }
      });
      setUsersList(response.data);
    } catch (err) {
      console.error('Failed to fetch users list:', err);
    }
  };

  // Fetch stores list
  const fetchStores = async () => {
    try {
      const { name, email, address } = storeFilters;
      const { sortBy, sortOrder } = storeSort;
      const response = await api.get('/admin/stores', {
        params: { name, email, address, sortBy, sortOrder }
      });
      setStoresList(response.data);
    } catch (err) {
      console.error('Failed to fetch stores list:', err);
    }
  };

  // Fetch owners for dropdown
  const fetchOwners = async () => {
    try {
      const response = await api.get('/admin/users', { params: { role: 'Owner' } });
      setAvailableOwners(response.data);
    } catch (err) {
      console.error('Failed to fetch owners list:', err);
    }
  };

  useEffect(() => {
    fetchCounts();
  }, []);

  useEffect(() => {
    if (activeTab === 'users' || activeTab === 'dashboard') {
      fetchUsers();
    }
  }, [userFilters, userSort, activeTab]);

  useEffect(() => {
    if (activeTab === 'stores' || activeTab === 'dashboard') {
      fetchStores();
    }
  }, [storeFilters, storeSort, activeTab]);

  useEffect(() => {
    if (isStoreModalOpen) {
      fetchOwners();
    }
  }, [isStoreModalOpen]);

  // Handle Sort changes
  const toggleUserSort = (field) => {
    setUserSort((prev) => ({
      sortBy: field,
      sortOrder: prev.sortBy === field && prev.sortOrder === 'asc' ? 'desc' : 'asc'
    }));
  };

  const toggleStoreSort = (field) => {
    setStoreSort((prev) => ({
      sortBy: field,
      sortOrder: prev.sortBy === field && prev.sortOrder === 'asc' ? 'desc' : 'asc'
    }));
  };

  // Handle User Creation
  const handleCreateUser = async (e) => {
    e.preventDefault();
    setUserModalError('');
    setUserModalSuccess('');

    // Pre-validation matching backend Joi
    if (newUser.name.length < 20 || newUser.name.length > 60) {
      setUserModalError('Name must be between 20 and 60 characters.');
      return;
    }
    if (newUser.address.length > 400) {
      setUserModalError('Address cannot exceed 400 characters.');
      return;
    }
    if (newUser.password.length < 8 || newUser.password.length > 16) {
      setUserModalError('Password must be 8-16 characters.');
      return;
    }
    const hasUppercase = /[A-Z]/.test(newUser.password);
    const hasSpecial = /[^A-Za-z0-9]/.test(newUser.password);
    if (!hasUppercase || !hasSpecial) {
      setUserModalError('Password must contain 1 uppercase letter and 1 special character.');
      return;
    }

    try {
      await api.post('/admin/users', newUser);
      setUserModalSuccess('User created successfully!');
      setNewUser({ name: '', email: '', password: '', address: '', role: 'Normal' });
      fetchCounts();
      fetchUsers();
      setTimeout(() => {
        setIsUserModalOpen(false);
        setUserModalSuccess('');
      }, 1500);
    } catch (err) {
      const errMsg = err.response?.data?.error || err.response?.data?.details?.[0] || 'Failed to create user';
      setUserModalError(errMsg);
    }
  };

  // Handle Store Creation
  const handleCreateStore = async (e) => {
    e.preventDefault();
    setStoreModalError('');
    setStoreModalSuccess('');

    if (newStore.name.length < 3 || newStore.name.length > 100) {
      setStoreModalError('Store name must be between 3 and 100 characters.');
      return;
    }
    if (newStore.address.length > 400) {
      setStoreModalError('Address cannot exceed 400 characters.');
      return;
    }

    try {
      const payload = {
        ...newStore,
        ownerId: newStore.ownerId ? parseInt(newStore.ownerId) : null
      };
      await api.post('/admin/stores', payload);
      setStoreModalSuccess('Store created successfully!');
      setNewStore({ name: '', email: '', address: '', ownerId: '' });
      fetchCounts();
      fetchStores();
      setTimeout(() => {
        setIsStoreModalOpen(false);
        setStoreModalSuccess('');
      }, 1500);
    } catch (err) {
      const errMsg = err.response?.data?.error || err.response?.data?.details?.[0] || 'Failed to create store';
      setStoreModalError(errMsg);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 pb-12">
      {/* Main Container */}
      <main className="mx-auto max-w-7xl px-6 pt-8">
        
        {/* Metric Cards Grid (Always visible on dashboard tab, or counts visible on others) */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 mb-8">
          {/* Card 1: Users */}
          <div className="glass-card flex items-center justify-between rounded-2xl p-6 shadow-xl">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-slate-400">Total Users</p>
              <h3 className="text-3xl font-extrabold text-white mt-2">{counts.totalUsers}</h3>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">
              <Users className="h-6 w-6" />
            </div>
          </div>

          {/* Card 2: Stores */}
          <div className="glass-card flex items-center justify-between rounded-2xl p-6 shadow-xl">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-slate-400">Total Stores</p>
              <h3 className="text-3xl font-extrabold text-white mt-2">{counts.totalStores}</h3>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-500/10 text-purple-400">
              <Store className="h-6 w-6" />
            </div>
          </div>

          {/* Card 3: Ratings */}
          <div className="glass-card flex items-center justify-between rounded-2xl p-6 shadow-xl">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-slate-400">Total Ratings</p>
              <h3 className="text-3xl font-extrabold text-white mt-2">{counts.totalRatings}</h3>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400">
              <Star className="h-6 w-6 fill-amber-400/20" />
            </div>
          </div>
        </div>

        {/* Tab Controls & Add Buttons */}
        <div className="mb-6 flex flex-col justify-between gap-4 border-b border-slate-800/80 pb-4 sm:flex-row sm:items-center">
          <div className="flex items-center space-x-2">
            <LayoutDashboard className="h-5 w-5 text-indigo-400 mr-1" />
            <h2 className="text-xl font-bold text-white capitalize">{activeTab} View</h2>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setIsUserModalOpen(true)}
              className="flex items-center space-x-2 rounded-xl bg-slate-900 border border-slate-850 px-4 py-2.5 text-xs font-bold text-indigo-400 transition-all hover:bg-slate-800 hover:text-white"
            >
              <Plus className="h-4 w-4" />
              <span>Create User</span>
            </button>
            <button
              onClick={() => setIsStoreModalOpen(true)}
              className="flex items-center space-x-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-500/20 transition-all hover:brightness-110 active:scale-[0.98]"
            >
              <Plus className="h-4 w-4" />
              <span>Create Store</span>
            </button>
          </div>
        </div>

        {/* Dynamic content rendering based on activeTab */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* Premium Welcome Panel */}
            <div className="glass-panel rounded-3xl p-8 border border-white/5 bg-gradient-to-r from-indigo-950/20 via-slate-900/60 to-purple-950/20 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 h-40 w-40 rounded-full bg-indigo-500/5 blur-2xl"></div>
              <div className="flex items-center gap-3 text-indigo-400 text-xs font-bold uppercase tracking-widest">
                <Sparkles className="h-4 w-4 animate-spin-slow" />
                <span>Administrative Console</span>
              </div>
              <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight mt-3">
                System Overview
              </h1>
              <p className="text-sm text-slate-400 mt-2 max-w-xl leading-relaxed">
                Welcome to the administrator panel. Use the persistent left navigation menu to explore full user logs, create new properties, allocate store owners, and review submitted ratings indexes.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8 border-t border-slate-800/80 pt-6">
                <div className="rounded-2xl bg-slate-900/40 p-4 border border-slate-850">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wide">Quick Action: Users</h4>
                  <p className="text-xs text-slate-500 mt-1">Review active member directories and role privileges.</p>
                  <button 
                    onClick={() => setActiveTab('users')}
                    className="mt-3 text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
                  >
                    Manage Users &rarr;
                  </button>
                </div>
                <div className="rounded-2xl bg-slate-900/40 p-4 border border-slate-850">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wide">Quick Action: Stores</h4>
                  <p className="text-xs text-slate-500 mt-1">Add, modify, and assign store operators and properties.</p>
                  <button 
                    onClick={() => setActiveTab('stores')}
                    className="mt-3 text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
                  >
                    Manage Stores &rarr;
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div>
            {/* Filter controls */}
            <div className="glass-card mb-6 grid grid-cols-1 gap-4 rounded-2xl p-4 sm:grid-cols-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Search Name</label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search name..."
                    value={userFilters.name}
                    onChange={(e) => setUserFilters(f => ({ ...f, name: e.target.value }))}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900/40 py-2 pl-9 pr-3 text-xs text-slate-200 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Search Email</label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search email..."
                    value={userFilters.email}
                    onChange={(e) => setUserFilters(f => ({ ...f, email: e.target.value }))}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900/40 py-2 pl-9 pr-3 text-xs text-slate-200 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Search Address</label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search address..."
                    value={userFilters.address}
                    onChange={(e) => setUserFilters(f => ({ ...f, address: e.target.value }))}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900/40 py-2 pl-9 pr-3 text-xs text-slate-200 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Role Filter</label>
                <select
                  value={userFilters.role}
                  onChange={(e) => setUserFilters(f => ({ ...f, role: e.target.value }))}
                  className="w-full rounded-xl border border-slate-800 bg-slate-900/40 py-2 px-3 text-xs text-slate-200 outline-none focus:border-indigo-500"
                >
                  <option value="">All Roles</option>
                  <option value="Admin">Admin</option>
                  <option value="Normal">Normal</option>
                  <option value="Owner">Owner</option>
                </select>
              </div>
            </div>

            {/* Users Table */}
            <div className="glass-panel overflow-hidden rounded-2xl border border-slate-800/80 shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-900/40 text-xs font-bold uppercase tracking-wider text-slate-400">
                      <th onClick={() => toggleUserSort('id')} className="cursor-pointer px-6 py-4 hover:text-white transition-colors">
                        <div className="flex items-center gap-1.5">ID <ArrowUpDown className="h-3 w-3" /></div>
                      </th>
                      <th onClick={() => toggleUserSort('name')} className="cursor-pointer px-6 py-4 hover:text-white transition-colors">
                        <div className="flex items-center gap-1.5">Name <ArrowUpDown className="h-3 w-3" /></div>
                      </th>
                      <th onClick={() => toggleUserSort('email')} className="cursor-pointer px-6 py-4 hover:text-white transition-colors">
                        <div className="flex items-center gap-1.5">Email <ArrowUpDown className="h-3 w-3" /></div>
                      </th>
                      <th onClick={() => toggleUserSort('address')} className="cursor-pointer px-6 py-4 hover:text-white transition-colors">
                        <div className="flex items-center gap-1.5">Address <ArrowUpDown className="h-3 w-3" /></div>
                      </th>
                      <th onClick={() => toggleUserSort('role')} className="cursor-pointer px-6 py-4 hover:text-white transition-colors">
                        <div className="flex items-center gap-1.5">Role <ArrowUpDown className="h-3 w-3" /></div>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80 text-sm text-slate-300">
                    {usersList.length > 0 ? (
                      usersList.map((usr) => (
                        <tr key={usr.id} className="hover:bg-slate-900/30 transition-colors">
                          <td className="px-6 py-3.5 font-mono text-xs text-indigo-400">#{usr.id}</td>
                          <td className="px-6 py-3.5 font-semibold text-slate-200">{usr.name}</td>
                          <td className="px-6 py-3.5 text-slate-300">{usr.email}</td>
                          <td className="px-6 py-3.5 text-slate-400 truncate max-w-xs">{usr.address}</td>
                          <td className="px-6 py-3.5">
                            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              usr.role === 'Admin' ? 'bg-rose-500/10 text-rose-400' :
                              usr.role === 'Owner' ? 'bg-amber-500/10 text-amber-400' :
                              'bg-emerald-500/10 text-emerald-400'
                            }`}>
                              {usr.role}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" className="px-6 py-8 text-center text-slate-500">
                          No users matching search filters.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'stores' && (
          <div>
            {/* Store Filter controls */}
            <div className="glass-card mb-6 grid grid-cols-1 gap-4 rounded-2xl p-4 sm:grid-cols-3">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Search Store Name</label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search store name..."
                    value={storeFilters.name}
                    onChange={(e) => setStoreFilters(f => ({ ...f, name: e.target.value }))}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900/40 py-2 pl-9 pr-3 text-xs text-slate-200 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Search Store Email</label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search store email..."
                    value={storeFilters.email}
                    onChange={(e) => setStoreFilters(f => ({ ...f, email: e.target.value }))}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900/40 py-2 pl-9 pr-3 text-xs text-slate-200 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Search Store Address</label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search store address..."
                    value={storeFilters.address}
                    onChange={(e) => setStoreFilters(f => ({ ...f, address: e.target.value }))}
                    className="w-full rounded-xl border border-slate-800 bg-slate-900/40 py-2 pl-9 pr-3 text-xs text-slate-200 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
            </div>

            {/* Stores Table */}
            <div className="glass-panel overflow-hidden rounded-2xl border border-slate-800/80 shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-900/40 text-xs font-bold uppercase tracking-wider text-slate-400">
                      <th onClick={() => toggleStoreSort('id')} className="cursor-pointer px-6 py-4 hover:text-white transition-colors">
                        <div className="flex items-center gap-1.5">ID <ArrowUpDown className="h-3 w-3" /></div>
                      </th>
                      <th onClick={() => toggleStoreSort('name')} className="cursor-pointer px-6 py-4 hover:text-white transition-colors">
                        <div className="flex items-center gap-1.5">Store Name <ArrowUpDown className="h-3 w-3" /></div>
                      </th>
                      <th onClick={() => toggleStoreSort('email')} className="cursor-pointer px-6 py-4 hover:text-white transition-colors">
                        <div className="flex items-center gap-1.5">Email <ArrowUpDown className="h-3 w-3" /></div>
                      </th>
                      <th onClick={() => toggleStoreSort('address')} className="cursor-pointer px-6 py-4 hover:text-white transition-colors">
                        <div className="flex items-center gap-1.5">Address <ArrowUpDown className="h-3 w-3" /></div>
                      </th>
                      <th className="px-6 py-4">Assigned Owner</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80 text-sm text-slate-300">
                    {storesList.length > 0 ? (
                      storesList.map((str) => (
                        <tr key={str.id} className="hover:bg-slate-900/30 transition-colors">
                          <td className="px-6 py-3.5 font-mono text-xs text-indigo-400">#{str.id}</td>
                          <td className="px-6 py-3.5 font-semibold text-slate-200">{str.name}</td>
                          <td className="px-6 py-3.5 text-slate-300">{str.email}</td>
                          <td className="px-6 py-3.5 text-slate-400 truncate max-w-xs">{str.address}</td>
                          <td className="px-6 py-3.5">
                            {str.owner ? (
                              <div className="flex flex-col">
                                <span className="font-medium text-slate-300 text-xs">{str.owner.name}</span>
                                <span className="text-[10px] text-slate-500">{str.owner.email}</span>
                              </div>
                            ) : (
                              <span className="text-xs text-slate-500 italic">Unassigned</span>
                            )}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" className="px-6 py-8 text-center text-slate-500">
                          No stores matching search filters.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* CREATE USER MODAL */}
      {isUserModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-md rounded-3xl p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between border-b border-slate-800/60 pb-4">
              <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                <User className="h-5 w-5 text-indigo-400" />
                Create New User
              </h3>
              <button
                onClick={() => {
                  setIsUserModalOpen(false);
                  setUserModalError('');
                  setUserModalSuccess('');
                  setNewUser({ name: '', email: '', password: '', address: '', role: 'Normal' });
                }}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="mt-4 space-y-4">
              {userModalError && (
                <div className="rounded-xl bg-rose-500/10 border border-rose-500/20 p-3 text-sm text-rose-400">
                  {userModalError}
                </div>
              )}
              {userModalSuccess && (
                <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3 text-sm text-emerald-400">
                  {userModalSuccess}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Full Name (Min 20 characters)</label>
                <input
                  type="text"
                  required
                  value={newUser.name}
                  onChange={(e) => setNewUser(u => ({ ...u, name: e.target.value }))}
                  placeholder="e.g. System Admin Officer"
                  className="w-full rounded-xl border border-slate-800 bg-slate-900/40 px-3 py-2 text-sm text-slate-200 outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={newUser.email}
                  onChange={(e) => setNewUser(u => ({ ...u, email: e.target.value }))}
                  placeholder="name@storerating.com"
                  className="w-full rounded-xl border border-slate-800 bg-slate-900/40 px-3 py-2 text-sm text-slate-200 outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Password (8-16 chars, 1 uppercase, 1 special)</label>
                <input
                  type="password"
                  required
                  value={newUser.password}
                  onChange={(e) => setNewUser(u => ({ ...u, password: e.target.value }))}
                  placeholder="Password123!"
                  className="w-full rounded-xl border border-slate-800 bg-slate-900/40 px-3 py-2 text-sm text-slate-200 outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Address (Max 400 chars)</label>
                <input
                  type="text"
                  required
                  value={newUser.address}
                  onChange={(e) => setNewUser(u => ({ ...u, address: e.target.value }))}
                  placeholder="123 admin corner"
                  className="w-full rounded-xl border border-slate-800 bg-slate-900/40 px-3 py-2 text-sm text-slate-200 outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Role</label>
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser(u => ({ ...u, role: e.target.value }))}
                  className="w-full rounded-xl border border-slate-800 bg-slate-900/40 px-3 py-2 text-sm text-slate-200 outline-none focus:border-indigo-500"
                >
                  <option value="Normal">Normal User</option>
                  <option value="Owner">Store Owner</option>
                  <option value="Admin">Administrator</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-gradient-to-r from-indigo-500 to-purple-650 py-2.5 text-sm font-bold text-white shadow-lg transition-all hover:brightness-110"
              >
                Create User
              </button>
            </form>
          </div>
        </div>
      )}

      {/* CREATE STORE MODAL */}
      {isStoreModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-md rounded-3xl p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between border-b border-slate-800/60 pb-4">
              <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                <Store className="h-5 w-5 text-indigo-400" />
                Create New Store
              </h3>
              <button
                onClick={() => {
                  setIsStoreModalOpen(false);
                  setStoreModalError('');
                  setStoreModalSuccess('');
                  setNewStore({ name: '', email: '', address: '', ownerId: '' });
                }}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateStore} className="mt-4 space-y-4">
              {storeModalError && (
                <div className="rounded-xl bg-rose-500/10 border border-rose-500/20 p-3 text-sm text-rose-450 text-rose-400">
                  {storeModalError}
                </div>
              )}
              {storeModalSuccess && (
                <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3 text-sm text-emerald-400">
                  {storeModalSuccess}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Store Name (Min 3 characters)</label>
                <input
                  type="text"
                  required
                  value={newStore.name}
                  onChange={(e) => setNewStore(s => ({ ...s, name: e.target.value }))}
                  placeholder="e.g. Royal Delights Bakery"
                  className="w-full rounded-xl border border-slate-800 bg-slate-900/40 px-3 py-2 text-sm text-slate-200 outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Store Email Address (Unique)</label>
                <input
                  type="email"
                  required
                  value={newStore.email}
                  onChange={(e) => setNewStore(s => ({ ...s, email: e.target.value }))}
                  placeholder="info@royaldelights.com"
                  className="w-full rounded-xl border border-slate-800 bg-slate-900/40 px-3 py-2 text-sm text-slate-200 outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Store Address (Max 400 chars)</label>
                <input
                  type="text"
                  required
                  value={newStore.address}
                  onChange={(e) => setNewStore(s => ({ ...s, address: e.target.value }))}
                  placeholder="45 Bakers Street, London"
                  className="w-full rounded-xl border border-slate-800 bg-slate-900/40 px-3 py-2 text-sm text-slate-200 outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Assign Store Owner (Optional)</label>
                <select
                  value={newStore.ownerId}
                  onChange={(e) => setNewStore(s => ({ ...s, ownerId: e.target.value }))}
                  className="w-full rounded-xl border border-slate-800 bg-slate-900/40 px-3 py-2 text-sm text-slate-200 outline-none focus:border-indigo-500"
                >
                  <option value="">Unassigned (Null)</option>
                  {availableOwners.map(owner => (
                    <option key={owner.id} value={owner.id}>
                      {owner.name} ({owner.email})
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-gradient-to-r from-indigo-500 to-purple-650 py-2.5 text-sm font-bold text-white shadow-lg transition-all hover:brightness-110"
              >
                Create Store
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
