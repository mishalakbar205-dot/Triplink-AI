import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Search, Bell, MapPin, X, ArrowRight } from 'lucide-react';
import api from '../../services/api';
import NotificationPanel from '../home/NotificationPanel';
import toast from 'react-hot-toast';

const TopNavigation = () => {
  const { user } = useAuth();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const searchRef = useRef(null);
  const notificationsRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (query.trim().length > 1) {
        setLoading(true);
        try {
          const res = await api.get(`/recommendations/search?q=${query}`);
          setSuggestions(res.data.data.cities || []);
        } catch (err) {
          console.error('Search failed:', err);
        } finally {
          setLoading(false);
        }
      } else {
        setSuggestions([]);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [query]);

  // Click outside search & notifications listener
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setIsSearchOpen(false);
        setSuggestions([]);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(event.target)) {
        setIsNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      if (res.data.success) {
        setNotifications(res.data.data.notifications);
        setUnreadCount(res.data.data.unreadCount);
      }
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    }
  };

  useEffect(() => {
    if (user) {
      fetchNotifications();
    }
  }, [user]);

  const handleMarkRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setUnreadCount(prev => Math.max(0, prev - 1));
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
    } catch (err) {
      console.error('Failed to mark read:', err);
    }
  };



  const handleSelect = (item) => {
    setQuery('');
    setSuggestions([]);
    setIsSearchOpen(false);
    navigate(`/planner?city=${item.name}`);
  };

  return (
    <div className="h-20 bg-white border-b border-border-light fixed top-0 right-0 left-[240px] z-[40] flex items-center justify-between px-10 shadow-sm">
      
      {/* 🔍 Search Module */}
      <div className="flex-1 max-w-2xl relative" ref={searchRef}>
        <div className="relative flex items-center">
            <div className={`flex items-center w-full transition-all duration-500 ${isSearchOpen ? 'translate-x-0' : 'translate-x-0'}`}>
                <Search className={`absolute left-5 w-5 h-5 transition-colors ${isSearchOpen ? 'text-primary' : 'text-text-light'}`} />
                <input 
                  type="text"
                  value={query}
                  onFocus={() => setIsSearchOpen(true)}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Where to next? Search city..."
                  className={`w-full h-12 bg-brand-bg/50 border-2 border-transparent rounded-2xl pl-14 pr-12 outline-none font-bold text-sm transition-all placeholder:text-text-light/50 ${isSearchOpen ? 'bg-white border-primary/20 shadow-xl w-full' : 'hover:bg-brand-bg w-72'}`}
                />
                {(isSearchOpen || query) && (
                   <button 
                    onClick={() => { setQuery(''); setIsSearchOpen(false); }}
                    className="absolute right-4 p-1 hover:bg-gray-100 rounded-lg transition-colors"
                   >
                      <X className="w-4 h-4 text-text-light" />
                   </button>
                )}
            </div>
        </div>

        {/* Suggestions Dropdown */}
        {isSearchOpen && (suggestions.length > 0 || loading) && (
          <div className="absolute top-16 left-0 w-full bg-white rounded-[32px] border border-border-light shadow-2xl py-4 z-50 overflow-hidden animate-in fade-in slide-in-from-top-4 duration-300">
             {loading ? (
                <div className="px-8 py-4 flex items-center gap-3">
                   <div className="w-4 h-4 border-2 border-primary border-t-transparent animate-spin rounded-full"></div>
                   <span className="text-xs font-bold text-text-light uppercase tracking-widest">Searching Datasets...</span>
                </div>
             ) : (
               suggestions.map((item, i) => (
                 <button 
                  key={i} 
                  onClick={() => handleSelect(item)}
                  className="w-full flex items-center gap-4 px-8 py-5 hover:bg-brand-bg text-left transition-all border-b border-gray-50 last:border-0 group"
                 >
                   <div className="p-3 bg-blue-50 text-primary rounded-xl group-hover:bg-primary group-hover:text-white transition-colors shadow-sm">
                      <MapPin className="w-5 h-5" />
                   </div>
                   <div className="flex-1">
                     <span className="block font-bold text-text-dark text-base tracking-tight">{item.name}</span>
                     <span className="block text-[10px] text-text-light uppercase font-bold tracking-[0.2em] mt-0.5">{item.city || 'GLOBAL DESTINATION'}</span>
                   </div>
                   <ArrowRight className="w-4 h-4 text-text-light opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0" />
                 </button>
               ))
             )}
          </div>
        )}
      </div>

      {/* 🔔 Actions & Profile */}
      <div className="flex items-center gap-8">
        
        {/* Only show notification bell for logged-in users */}
        {user && (
          <div className="flex items-center gap-4">
              <div className="relative" ref={notificationsRef}>
                  <button 
                    onClick={() => {
                      setIsNotificationsOpen(!isNotificationsOpen);
                      if (!isNotificationsOpen) fetchNotifications();
                    }}
                    className={`w-11 h-11 rounded-2xl bg-white border border-border-light flex items-center justify-center transition-all shadow-sm group relative ${isNotificationsOpen ? 'text-primary border-primary ring-4 ring-primary/5' : 'text-text-light hover:text-primary hover:border-primary'}`}
                  >
                    <Bell className={`w-5 h-5 transition-transform ${isNotificationsOpen ? 'scale-110' : 'group-hover:scale-110'}`} />
                    {unreadCount > 0 && (
                      <span className="absolute top-2.5 right-2.5 w-4 h-4 bg-primary text-white text-[9px] font-bold flex items-center justify-center rounded-full border-2 border-white animate-in zoom-in duration-300">
                        {unreadCount}
                      </span>
                    )}
                  </button>

                  {isNotificationsOpen && (
                    <NotificationPanel 
                      notifications={notifications}
                      onMarkRead={handleMarkRead}
                      onClose={() => setIsNotificationsOpen(false)}
                    />
                  )}
              </div>
          </div>
        )}

        <div className="h-10 w-[2px] bg-border-light/50"></div>
        
        {/* Logged-in: show user profile card | Guest: show Sign In button */}
        {user ? (
          <div 
            className="flex items-center gap-4 cursor-pointer group p-2 hover:bg-brand-bg rounded-2xl transition-all" 
            onClick={() => navigate('/profile')}
          >
            <div className="relative">
                <img 
                  src={user?.profilePhoto || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.name || 'Felix'}`} 
                  alt="Profile" 
                  className="w-12 h-12 rounded-2xl shadow-md border-2 border-white object-cover transition-transform group-hover:scale-105" 
                />
            </div>
            <div className="hidden xl:block">
              <span className="block text-base font-bold text-text-dark tracking-tight leading-none mb-1">{user?.name?.split(' ')[0]}</span>
              <span className="block text-[10px] text-primary font-bold tracking-[0.2em] uppercase">Premium Member</span>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/login')}
              className="px-5 py-2.5 text-sm font-bold text-primary border-2 border-primary/20 rounded-2xl hover:bg-primary/5 transition-all"
            >
              Sign In
            </button>
            <button
              onClick={() => navigate('/register')}
              className="px-5 py-2.5 text-sm font-bold text-white bg-primary rounded-2xl hover:bg-primary/90 transition-all shadow-md"
            >
              Get Started
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default TopNavigation;
