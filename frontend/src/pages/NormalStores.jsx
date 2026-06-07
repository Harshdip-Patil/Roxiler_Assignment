import React, { useState, useEffect } from 'react';
import { Navbar } from '../components/Navbar';
import { Search, MapPin, Star, Building2, MessageSquare, AlertCircle } from 'lucide-react';
import api from '../utils/api';

export default function NormalStores() {
  const [stores, setStores] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [ratingError, setRatingError] = useState('');

  // Fetch stores list from backend
  const fetchStores = async () => {
    try {
      const response = await api.get('/users/stores');
      setStores(response.data);
    } catch (err) {
      console.error('Failed to fetch stores:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStores();
  }, []);

  // Submit/Update rating
  const handleRate = async (storeId, score) => {
    setRatingError('');
    try {
      // Optimistic Update
      setStores(prev => prev.map(store => {
        if (store.id === storeId) {
          const oldRating = store.userRating;
          let newAvg = store.averageRating;
          // Recalculate average rating locally for immediate responsive feel
          if (oldRating === null) {
            newAvg = parseFloat(((store.averageRating + score) / 2).toFixed(2));
          } else {
            // Very basic approximation for demo, we will refresh from DB immediately after
            newAvg = parseFloat((store.averageRating - (oldRating / 2) + (score / 2)).toFixed(2));
          }
          return {
            ...store,
            userRating: score,
            averageRating: newAvg
          };
        }
        return store;
      }));

      // Call backend
      await api.post('/users/ratings', { storeId, rating: score });
      
      // Fetch latest values to ensure precision
      fetchStores();
    } catch (err) {
      console.error('Rating submission failed:', err);
      const errMsg = err.response?.data?.error || err.response?.data?.details?.[0] || 'Failed to submit rating';
      setRatingError(errMsg);
      // Revert from backend in case of error
      fetchStores();
    }
  };

  // Local filtering based on Name and Address
  const filteredStores = stores.filter(store => {
    const term = searchQuery.toLowerCase();
    return (
      store.name.toLowerCase().includes(term) ||
      store.address.toLowerCase().includes(term)
    );
  });

  // Star Rating Interactive Component
  const StarRatingSelector = ({ currentScore, onSelect }) => {
    const [hoveredScore, setHoveredScore] = useState(0);

    return (
      <div className="flex items-center space-x-1.5">
        {[1, 2, 3, 4, 5].map((star) => {
          const active = star <= (hoveredScore || currentScore);
          return (
            <button
              key={star}
              type="button"
              onClick={() => onSelect(star)}
              onMouseEnter={() => setHoveredScore(star)}
              onMouseLeave={() => setHoveredScore(0)}
              className="group relative rounded-md p-1 outline-none transition-transform active:scale-95"
            >
              <Star
                className={`h-6 w-6 transition-all duration-150 ${
                  active
                    ? 'fill-amber-400 text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]'
                    : 'text-slate-600 group-hover:text-slate-400'
                }`}
              />
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-950 pb-12">
      <Navbar />

      <main className="mx-auto max-w-7xl px-6 pt-8">
        
        {/* Header and Search */}
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-slate-800/80 pb-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-white flex items-center gap-2">
              <Building2 className="h-6 w-6 text-indigo-400" />
              Discover Registered Stores
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Select star icons to submit or update your rating for any store.
            </p>
          </div>

          {/* Search bar (local filtering by Name & Address) */}
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-3.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search by store name or address..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-2xl border border-slate-800 bg-slate-900/40 py-3 pl-10 pr-4 text-sm text-slate-200 placeholder-slate-500 outline-none transition-all focus:border-indigo-500 focus:bg-slate-900"
            />
          </div>
        </div>

        {ratingError && (
          <div className="mb-6 flex items-center gap-2 rounded-xl bg-rose-500/10 border border-rose-500/20 p-4 text-sm text-rose-400 animate-bounce">
            <AlertCircle className="h-5 w-5" />
            <span>{ratingError}</span>
          </div>
        )}

        {/* Loading Spinner */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-t-indigo-500 border-slate-700"></div>
          </div>
        ) : (
          <>
            {filteredStores.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredStores.map((store) => (
                  <div key={store.id} className="glass-card flex flex-col justify-between rounded-3xl p-6 shadow-xl relative overflow-hidden">
                    {/* Background accent */}
                    <div className="absolute -top-12 -right-12 h-24 w-24 rounded-full bg-indigo-500/5 blur-xl pointer-events-none"></div>

                    <div>
                      {/* Name & ID */}
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-lg font-bold text-slate-200 tracking-tight">{store.name}</h3>
                        <span className="text-[10px] font-mono text-indigo-400 bg-indigo-500/10 rounded-full px-2 py-0.5">#{store.id}</span>
                      </div>

                      {/* Email & Address */}
                      <p className="text-xs text-slate-500 mb-3">{store.email}</p>
                      
                      <div className="flex items-start space-x-2 text-slate-400 text-xs mb-6">
                        <MapPin className="h-4 w-4 shrink-0 text-slate-500 mt-0.5" />
                        <span className="leading-relaxed">{store.address}</span>
                      </div>
                    </div>

                    {/* Overall score and rating widget */}
                    <div className="border-t border-slate-800/80 pt-4 mt-auto">
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Overall Rating</span>
                        <div className="flex items-center gap-1">
                          <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                          <span className="text-sm font-extrabold text-white">
                            {store.averageRating > 0 ? store.averageRating : 'No ratings'}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2 bg-slate-900/40 border border-slate-850 rounded-2xl p-3">
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-semibold text-slate-400">Your Score:</span>
                          <span className="font-bold text-indigo-400">
                            {store.userRating ? `${store.userRating} / 5` : 'Not rated yet'}
                          </span>
                        </div>
                        <div className="mt-1 flex justify-center">
                          <StarRatingSelector
                            currentScore={store.userRating || 0}
                            onSelect={(score) => handleRate(store.id, score)}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="glass-card flex flex-col items-center justify-center rounded-3xl p-12 text-center border border-dashed border-slate-800">
                <Building2 className="h-12 w-12 text-slate-600 mb-3" />
                <h3 className="text-lg font-bold text-slate-400">No stores found</h3>
                <p className="text-xs text-slate-500 mt-1">Try adjusting your search query or check back later.</p>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
