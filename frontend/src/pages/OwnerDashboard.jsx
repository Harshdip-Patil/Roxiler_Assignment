import React, { useState, useEffect } from 'react';
import { Navbar } from '../components/Navbar';
import { Star, ShieldAlert, Users, Store, MessageSquare } from 'lucide-react';
import api from '../utils/api';

export default function OwnerDashboard() {
  const [stores, setStores] = useState([]);
  const [selectedStoreIndex, setSelectedStoreIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  // Fetch dashboard info
  const fetchDashboard = async () => {
    try {
      const response = await api.get('/owner/dashboard');
      setStores(response.data.stores || []);
    } catch (err) {
      console.error('Failed to fetch owner dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const activeStore = stores[selectedStoreIndex] || null;

  return (
    <div className="min-h-screen bg-slate-950 pb-12">
      <Navbar />

      <main className="mx-auto max-w-7xl px-6 pt-8">
        
        {/* Loading Spinner */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-t-indigo-500 border-slate-700"></div>
          </div>
        ) : (
          <>
            {stores.length === 0 ? (
              // Case: No stores assigned to owner
              <div className="glass-card mx-auto max-w-lg flex flex-col items-center justify-center rounded-3xl p-12 text-center border border-dashed border-slate-800 mt-12">
                <ShieldAlert className="h-12 w-12 text-amber-500 mb-3" />
                <h3 className="text-xl font-bold text-slate-300">No stores assigned</h3>
                <p className="text-sm text-slate-400 mt-2">
                  There are no stores currently linked to your owner account. Please contact the System Administrator to associate a store with your email address.
                </p>
              </div>
            ) : (
              // Case: One or more stores assigned
              <div>
                
                {/* Store Select Dropdown (if owner owns > 1 store) */}
                <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <h2 className="text-2xl font-extrabold tracking-tight text-white flex items-center gap-2">
                      <Store className="h-6 w-6 text-indigo-400" />
                      Store Owner Control Panel
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">
                      Manage reviews and track rating metrics across your properties.
                    </p>
                  </div>

                  {stores.length > 1 && (
                    <div className="flex items-center space-x-3 bg-slate-900 border border-slate-800 rounded-2xl p-2">
                      <label className="text-xs font-semibold text-slate-400 px-2 uppercase tracking-wide">Select Property:</label>
                      <select
                        value={selectedStoreIndex}
                        onChange={(e) => setSelectedStoreIndex(parseInt(e.target.value))}
                        className="rounded-xl bg-slate-950 border border-slate-850 px-4 py-2 text-sm text-slate-200 outline-none focus:border-indigo-500"
                      >
                        {stores.map((str, idx) => (
                          <option key={str.id} value={idx}>
                            {str.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                {/* KPI Cards & Store Info Section */}
                <div className="grid grid-cols-1 gap-6 md:grid-cols-3 mb-8">
                  {/* KPI 1: Selected Store Meta details */}
                  <div className="glass-card rounded-2xl p-6 shadow-xl relative overflow-hidden md:col-span-2">
                    <div className="absolute -top-12 -right-12 h-24 w-24 rounded-full bg-indigo-500/5 blur-xl"></div>
                    <span className="text-[10px] font-mono text-indigo-400 bg-indigo-500/10 rounded-full px-2 py-0.5">#{activeStore.id}</span>
                    <h3 className="text-xl font-bold text-white mt-2">{activeStore.name}</h3>
                    <p className="text-xs text-slate-500 mt-1">{activeStore.email}</p>
                    
                    <div className="mt-4 border-t border-slate-800/80 pt-4 flex flex-col text-xs text-slate-400">
                      <span className="font-semibold text-slate-500 uppercase tracking-wide">Registered Address</span>
                      <span className="mt-1 text-sm text-slate-300 font-medium leading-relaxed">{activeStore.address}</span>
                    </div>
                  </div>

                  {/* KPI 2: Overall Score widget */}
                  <div className="glass-card flex flex-col justify-between rounded-2xl p-6 shadow-xl">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-semibold uppercase tracking-wider text-slate-400">Overall Rating</span>
                      <Star className="h-5 w-5 fill-amber-400 text-amber-400 animate-spin-slow" />
                    </div>
                    
                    <div className="mt-4 flex items-baseline gap-2">
                      <span className="text-5xl font-extrabold text-white">
                        {activeStore.averageRating > 0 ? activeStore.averageRating : '0'}
                      </span>
                      <span className="text-sm text-slate-500">/ 5.0</span>
                    </div>

                    <p className="text-xs text-slate-400 mt-3 border-t border-slate-800/60 pt-3">
                      Average computed across <strong className="text-indigo-400">{activeStore.reviews?.length || 0}</strong> user submissions.
                    </p>
                  </div>
                </div>

                {/* Reviews List Table */}
                <h3 className="text-lg font-bold text-slate-200 mb-4 flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-indigo-400" />
                  Historical Review Log
                </h3>

                <div className="glass-panel overflow-hidden rounded-2xl border border-slate-800/80 shadow-xl">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-800 bg-slate-900/40 text-xs font-bold uppercase tracking-wider text-slate-400">
                          <th className="px-6 py-4">Reviewer Name</th>
                          <th className="px-6 py-4">Reviewer Email</th>
                          <th className="px-6 py-4">Address</th>
                          <th className="px-6 py-4">Score</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/80 text-sm text-slate-300">
                        {activeStore.reviews && activeStore.reviews.length > 0 ? (
                          activeStore.reviews.map((review) => (
                            <tr key={review.id} className="hover:bg-slate-900/30 transition-colors">
                              <td className="px-6 py-4 font-semibold text-slate-200">{review.user.name}</td>
                              <td className="px-6 py-4 text-slate-400">{review.user.email}</td>
                              <td className="px-6 py-4 text-slate-500 truncate max-w-xs">{review.user.address}</td>
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-1.5">
                                  <div className="flex text-amber-400">
                                    {Array.from({ length: review.rating }).map((_, i) => (
                                      <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                                    ))}
                                    {Array.from({ length: 5 - review.rating }).map((_, i) => (
                                      <Star key={i} className="h-4 w-4 text-slate-700" />
                                    ))}
                                  </div>
                                  <span className="font-extrabold text-white text-xs">{review.rating}</span>
                                </div>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="4" className="px-6 py-8 text-center text-slate-500 italic">
                              No customer ratings submitted for this store yet.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
