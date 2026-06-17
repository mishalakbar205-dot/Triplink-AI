import { useState, useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { MapPin, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

const CompanionProfilePage = () => {
    const { id } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    
    // Initial data from navigation state (fallback)
    const [profile, setProfile] = useState(null);
    const [preferences, setPreferences] = useState(null);
    const [stats, setStats] = useState(null);
    const [trip, setTrip] = useState(location.state?.trip || null);
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);

    useEffect(() => {
        const fetchCompanionProfile = async () => {
            try {
                const res = await api.get(`/user/profile/${id}`);
                setProfile(res.data.data.user);
                setPreferences(res.data.data.preferences);
                setStats(res.data.data.stats);
            } catch (err) {
                console.error("Failed to load profile", err);
                toast.error("Failed to load companion profile.");
                navigate('/home');
            } finally {
                setLoading(false);
            }
        };

        fetchCompanionProfile();
    }, [id, navigate]);

    if (loading) return (
        <div className="h-screen flex items-center justify-center">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
    );

    if (!profile) return null;

    const handleSendRequest = async () => {
        if (!trip) {
            toast.error("No trip context found to send request for.");
            return;
        }
        setSending(true);
        try {
            await api.post('/companions/request', {
                receiverId: profile.id || profile._id,
                tripCity: trip.city,
                tripDateFrom: trip.dateFrom,
                tripDateTo: trip.dateTo
            });
            toast.success("Travel request sent successfully!");
            navigate('/chat');
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to send request.");
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto flex flex-col gap-6 pb-20 pt-4 px-4">
            
            {/* Header / Stats Card */}
            <div className="bg-white rounded-[40px] p-10 shadow-sm flex flex-col items-center relative">
                <div className="relative mb-4">
                    <img 
                        src={profile.profilePhoto || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.name}`} 
                        className="w-28 h-28 object-cover rounded-full border-4 border-primary shadow-lg p-1" 
                        alt={profile.name} 
                    />
                    <div className="absolute bottom-2 right-2 w-5 h-5 bg-green-500 border-4 border-white rounded-full"></div>
                </div>
                
                <h1 className="text-2xl font-bold text-text-dark mb-1">
                    {profile.name}
                </h1>
                <div className="flex items-center gap-2 text-sm text-text-light font-medium mb-8">
                    <MapPin className="w-4 h-4" /> {profile.location || 'Unknown Location'}
                </div>

                {/* Stats Pills */}
                <div className="flex justify-center gap-4 w-full">
                    <div className="flex-1 bg-[#F4F7FB] py-4 rounded-3xl flex flex-col items-center justify-center">
                        <span className="text-xl font-bold text-primary">{stats?.trips || 0}</span>
                        <span className="text-[10px] font-bold text-text-light uppercase tracking-widest mt-0.5">Trips</span>
                    </div>
                    <div className="flex-1 bg-[#F4F7FB] py-4 rounded-3xl flex flex-col items-center justify-center">
                        <span className="text-xl font-bold text-primary">{stats?.diaries || 0}</span>
                        <span className="text-[10px] font-bold text-text-light uppercase tracking-widest mt-0.5">Diaries</span>
                    </div>
                    <div className="flex-1 bg-[#F4F7FB] py-4 rounded-3xl flex flex-col items-center justify-center">
                        <span className="text-xl font-bold text-primary">{stats?.companions || 0}</span>
                        <span className="text-[10px] font-bold text-text-light uppercase tracking-widest mt-0.5">Matches</span>
                    </div>
                    <div className="flex-1 bg-[#F4F7FB] py-4 rounded-3xl flex flex-col items-center justify-center">
                        <span className="text-xl font-bold text-primary">{stats?.visitedCount || 0}</span>
                        <span className="text-[10px] font-bold text-text-light uppercase tracking-widest mt-0.5">Visited</span>
                    </div>
                </div>
            </div>

            {/* About Me */}
            <div className="bg-[#F8FAFC] rounded-[40px] p-8 shadow-sm flex flex-col gap-3">
                <h3 className="font-bold text-text-dark text-lg">About Me</h3>
                <p className="text-text-medium leading-relaxed font-medium text-sm">
                    {profile.bio || "Passionate traveler exploring the world."}
                </p>
            </div>

            {/* Travel Style Grid */}
            <div className="bg-[#F8FAFC] rounded-[40px] p-8 shadow-sm flex flex-col gap-4">
                <h3 className="font-bold text-text-dark text-lg">Travel Style</h3>
                <div className="grid grid-cols-2 gap-4">
                    {[
                        { icon: '✈️', label: preferences?.travelType ? preferences.travelType.charAt(0).toUpperCase() + preferences.travelType.slice(1) : 'Standard' },
                        { icon: '🏛️', label: 'Culture Seeker' },
                        { icon: '🍴', label: 'Foodie Focused' },
                        { icon: '💰', label: preferences?.budgetType ? preferences.budgetType.charAt(0).toUpperCase() + preferences.budgetType.slice(1) : 'Mid-range' },
                    ].map((style, i) => (
                        <div key={i} className="flex items-center gap-3 p-4 bg-white rounded-2xl shadow-sm">
                            <div className="text-primary text-lg">{style.icon}</div>
                            <span className="text-xs font-bold text-text-medium">{style.label}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Interests */}
            <div className="bg-[#F8FAFC] rounded-[40px] p-8 shadow-sm flex flex-col gap-4">
                <h3 className="font-bold text-text-dark text-lg">Interests</h3>
                <div className="flex flex-wrap gap-3">
                    {(preferences?.interests?.length > 0 ? preferences.interests : ['Photography', 'Architecture', 'Wine Tasting']).map((tag, i) => (
                        <span key={i} className="bg-[#BFDBFE] text-primary px-5 py-2.5 rounded-full text-xs font-bold capitalize">
                           {tag}
                        </span>
                    ))}
                </div>
            </div>

            {/* Send Request Button */}
            <div className="mt-4 flex justify-center">
                <button 
                    onClick={handleSendRequest}
                    disabled={sending}
                    className="bg-primary hover:bg-blue-700 text-white w-full max-w-sm py-4 rounded-full font-bold text-base flex items-center justify-center gap-3 shadow-lg shadow-primary/30 transition-all active:scale-95 disabled:opacity-70 disabled:active:scale-100"
                >
                    <Send className="w-5 h-5" /> 
                    {sending ? 'Sending...' : 'Send Request'}
                </button>
            </div>

        </div>
    );
};

export default CompanionProfilePage;
